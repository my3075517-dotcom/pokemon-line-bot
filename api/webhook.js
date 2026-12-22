// LINE 機器人 webhook：貼報怪 → 回解析好的文字（每隻一則）
// 環境變數（在 Vercel 設定，勿寫進程式碼）：
//   LINE_CHANNEL_SECRET        Messaging API channel secret（驗證簽名）
//   LINE_CHANNEL_ACCESS_TOKEN  Messaging API channel access token（回覆訊息）
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
//     每位使用者自訂署名儲存（Upstash Redis REST）；
//     也接受 Vercel KV 的 KV_REST_API_URL / KV_REST_API_TOKEN。
//     未設定時署名登記不可用，解析一律用預設署名。
// Vercel Node runtime（Edge 出口 IP 被 LINE API 擋，reply 會 400
// Invalid proxied address，故不用 Edge）。
// Node functions 會預解析 req.body 成 object，原始 bytes 遺失，
// emoji/中文訊息重新序列化後 HMAC 可能對不上 → 先用多種序列化候選驗證；
// 候選全不中但 payload 有 destination 時，仍處理但只用 reply 回覆
// （reply token 本身即真實性證明），絕不 push，狀態變更也等 reply 成功才寫。
import crypto from "node:crypto";
import parser from "../lib/parser.cjs";

const SIGNATURE_WORD = "फ़्रॉम";
const SIGNATURE_PREFIX = SIGNATURE_WORD + "："; // 全形冒號
const DEFAULT_SIGNATURE =
  "🌈彩虹巨星阿仁的經紀人🌈\n🐬鄭阿仁男神粉絲後援會🐬";
const USAGE =
  "把報怪文字貼給我，我會解析成可複製的格式回你。\n" +
  "支援 Discord 報怪、:flag_xx: 格式、暴力攻格式，可一次貼多隻。\n\n" +
  "署名指令：\n" +
  "・打「署名」登記自己的署名（下一則訊息就是署名，可多行）\n" +
  "・打「我的署名」查看目前署名\n" +
  "・打「清除署名」改回預設署名\n" +
  "・打「說明」看這個說明";
const STORAGE_UNAVAILABLE =
  "署名登記暫時無法使用，先用預設署名解析。\n預設署名：\n" +
  formatSignature(DEFAULT_SIGNATURE);
const PENDING_TTL_SECONDS = 600; // 等待輸入署名 10 分鐘
const MAX_SIGNATURE_LENGTH = 500;
const LINE_REPLY_URL = "https://api.line.me/v2/bot/message/reply";
const LINE_PUSH_URL = "https://api.line.me/v2/bot/message/push";
// 反查時間預算：reply token 約 60 秒失效，
// 貼很多隻時逐筆反查會拖爆 → 平行反查＋快取＋總預算，逾時就先回覆
const GEO_BUDGET_MS = 20000; // 反查總預算，超過就用已拿到的結果回覆
const GEO_PER_REQUEST_MS = 3000; // 單筆反查逾時
const GEO_CONCURRENCY = 4; // 平行反查數（快取命中不打 Nominatim）
const GEO_CACHE_TTL_SECONDS = 30 * 24 * 3600;
const geoMemoryCache = new Map(); // warm lambda 內快取，key=lat,lon(5dp)

// Nominatim 使用政策要求可識別的 User-Agent；解析核心的 fetch 沒帶，這裡補上
if (typeof fetch !== "undefined" && !globalThis.__lineBotFetchWrapped) {
  const originalFetch = globalThis.fetch;
  globalThis.__lineBotFetchWrapped = true;
  globalThis.fetch = function (url, opts) {
    if (String(url).startsWith("https://nominatim.openstreetmap.org/")) {
      opts = Object.assign({}, opts, {
        headers: Object.assign({}, opts && opts.headers, {
          "User-Agent": "pokemon-spawn-parser-line-bot/1.0",
        }),
      });
    }
    return originalFetch(url, opts);
  };
}
const MAX_MESSAGES_PER_REPLY = 5; // LINE reply API 上限

// HMAC-SHA256 簽名驗證（Node crypto）
function verifySignature(rawBody, signature, secret) {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret)
    .update(rawBody).digest("base64");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Vercel Node 預解析 req.body 後原始 bytes 遺失：LINE 原始 JSON 的跳脫方式
// （unicode \uXXXX 大小寫、<>& html 跳脫、\/ 斜線跳脫、空白、結尾換行）
// 任一不同，重新序列化 bytes 就不同 → 組合式產生候選逐一驗 HMAC，
// 任一相符即為真（仍須知道 channel secret 才能偽造）。
function jsonCandidates(obj) {
  const base = JSON.stringify(obj);
  const unicodeEsc = (str, upper) => str.replace(/[\u0080-\uffff]/g, (ch) => {
    const hex = ch.charCodeAt(0).toString(16).padStart(4, "0");
    return "\\u" + (upper ? hex.toUpperCase() : hex);
  });
  const htmlEsc = (str, upper, gson) => {
    const map = { "<": "003c", ">": "003e", "&": "0026" };
    if (gson) { map["="] = "003d"; map["'"] = "0027"; }
    return str.replace(gson ? /[<>&=']/g : /[<>&]/g, (ch) =>
      "\\u" + (upper ? map[ch].toUpperCase() : map[ch]));
  };
  const seen = new Set();
  const out = [];
  const push = (name, body) => {
    if (!seen.has(body)) { seen.add(body); out.push({ name, body }); }
  };
  for (const uni of [null, false, true]) {
    for (const html of [null, [false, false], [true, false],
                        [false, true], [true, true]]) {
      for (const slash of [false, true]) {
        for (const spaced of [false, true]) {
          for (const newline of [false, true]) {
            let body = base;
            if (uni !== null) body = unicodeEsc(body, uni);
            if (html) body = htmlEsc(body, html[0], html[1]);
            if (slash) body = body.replace(/\//g, "\\/");
            if (spaced) body = body.replace(/":/g, '": ').replace(/,"/g, ', "');
            if (newline) body += "\n";
            const name = [
              uni === null ? "stringify" : "unicode" + (uni ? "-upper" : ""),
              html ? "html" + (html[0] ? "-upper" : "") + (html[1] ? "-gson" : "") : "",
              slash ? "slash" : "", spaced ? "spaced" : "",
              newline ? "newline" : "",
            ].filter(Boolean).join("+") || "stringify";
            push(name, body);
          }
        }
      }
    }
  }
  return out;
}

// 讀 body 並產生驗證候選：Buffer/string/stream 有原始 bytes 直接驗；
// 已解析 object 則用序列化候選。回傳 { payload, candidates, path, bytes }
async function readBodyCandidates(req) {
  const parse = (text) => {
    try { return JSON.parse(text); } catch (e) { return null; }
  };
  if (Buffer.isBuffer(req.body)) {
    const text = req.body.toString("utf8");
    return { payload: parse(text), path: "buffer", bytes: req.body.length,
             candidates: [{ name: "raw", body: req.body }] };
  }
  if (typeof req.body === "string" && req.body.length) {
    return { payload: parse(req.body), path: "string",
             bytes: Buffer.byteLength(req.body),
             candidates: [{ name: "raw", body: req.body }] };
  }
  if (req.body && typeof req.body === "object") {
    const candidates = jsonCandidates(req.body);
    return { payload: req.body, path: "parsed-object",
             bytes: Buffer.byteLength(candidates[0].body), candidates };
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks);
  return { payload: parse(raw.toString("utf8")), path: "stream",
           bytes: raw.length, candidates: [{ name: "raw", body: raw }] };
}

// ---- 署名儲存（Upstash Redis REST）----
function redisConfig() {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: String(url).replace(/\/+$/, ""), token };
}

async function fetchWithTimeout(url, opts, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, Object.assign({}, opts, { signal: ctrl.signal }));
  } finally {
    clearTimeout(timer);
  }
}

async function redisCmd(args) {
  const cfg = redisConfig();
  if (!cfg) throw new Error("redis storage not configured");
  const res = await fetchWithTimeout(cfg.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + cfg.token,
    },
    body: JSON.stringify(args),
  }, 3000);
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error("redis REST " + res.status + ": " + detail);
  }
  const data = await res.json();
  return data ? data.result : null;
}

const sigKey = (userId) => "sig:" + userId;
const pendingKey = (userId) => "pending:" + userId;

// warm lambda 內備援：Redis 讀寫失敗（或不同請求剛好打到不同實例前）
// 仍能完成登記流程；正式儲存仍以 Redis 為準
const pendingMemory = new Map(); // userId -> 到期 timestamp(ms)
const signatureMemory = new Map(); // userId -> signature

function maskUserId(userId) {
  const s = String(userId || "");
  if (s.length <= 6) return s ? "***" : "(none)";
  return s.slice(0, 3) + "***" + s.slice(-3);
}
function logSig(stage, userId, extra) {
  console.log(
    "[sig]", stage, "user=" + maskUserId(userId),
    extra ? JSON.stringify(extra) : ""
  );
}

// 解析紀錄（使用者要求都存，方便判斷地理寫法）：怪訊原文＋解析結果，
// console log 可在 Vercel logs 查，Redis list 'parse-log' 存最近 100 筆。
// 只記報怪解析，不記署名登記內容。非阻塞、失敗忽略，不擋回覆。
function logParse(userId, input, output) {
  try {
    const entry = {
      t: Date.now(),
      user: maskUserId(userId),
      input: String(input || "").slice(0, 4000),
      output,
    };
    const line = JSON.stringify(entry);
    console.log("[parse-log] " + line);
    if (redisConfig()) {
      redisCmd(["LPUSH", "parse-log", line])
        .then(() => redisCmd(["LTRIM", "parse-log", "0", "99"]))
        .catch(() => {});
    }
  } catch (e) { /* 紀錄失敗不影響解析回覆 */ }
}

async function setPending(userId) {
  pendingMemory.set(userId, Date.now() + PENDING_TTL_SECONDS * 1000);
  try {
    await redisCmd([
      "SET", pendingKey(userId), "1", "EX", String(PENDING_TTL_SECONDS),
    ]);
    logSig("pending-set", userId, { redis: true });
  } catch (e) {
    console.error("[sig] pending redis set failed, memory fallback:",
      maskUserId(userId), e && e.message);
  }
}
async function clearPending(userId) {
  pendingMemory.delete(userId);
  try {
    await redisCmd(["DEL", pendingKey(userId)]);
  } catch (e) {
    console.error("[sig] pending redis del failed:",
      maskUserId(userId), e && e.message);
  }
}
async function isPending(userId) {
  const expiry = pendingMemory.get(userId);
  if (expiry && expiry > Date.now()) return true;
  if (expiry) pendingMemory.delete(userId);
  try {
    const value = await redisCmd(["GET", pendingKey(userId)]);
    if (value) {
      pendingMemory.set(userId, Date.now() + PENDING_TTL_SECONDS * 1000);
      return true;
    }
    return false;
  } catch (e) {
    console.error("[sig] pending redis get failed, memory fallback:",
      maskUserId(userId), e && e.message);
    return Boolean(expiry && expiry > Date.now());
  }
}

async function getSavedSignature(userId) {
  if (!userId) return null;
  if (!redisConfig()) return signatureMemory.get(userId) || null;
  try {
    const value = await redisCmd(["GET", sigKey(userId)]);
    if (value) {
      signatureMemory.set(userId, String(value));
      return String(value);
    }
    return signatureMemory.get(userId) || null;
  } catch (e) {
    console.error("[sig] get signature failed, memory fallback:",
      maskUserId(userId), e && e.message);
    return signatureMemory.get(userId) || null;
  }
}

// pending 署名時誤貼怪訊的防呆：怪訊絕不能存成署名。
// 強標記任一命中即視為怪訊；一般多行署名（emoji＋文字）不會命中。
function looksLikeSpawnReport(text) {
  const s = String(text || "");
  const strong = [
    /:flag_[a-z]{2}:/i, // :flag_fr: 格式
    /^\s*#{1,3}\s+\S/m, // ### Name Discord 標題格式
    /\bDSP\s+in\b/i, // (DSP in 27m42s)
    /\bDespawns?\b/i,
    /^\s*Pokemon\s*:/im, // 暴力攻格式
    /暴力攻/,
    /\bIV\s?\d{1,3}\b/i, // IV100 / IV 100 / IV62
    /\(A\d+\/D\d+\/S\d+\)/i, // (A15/D15/S15)
    /-?\d{1,2}\.\d{4,}\s*,\s*-?\d{1,3}\.\d{4,}/, // 座標 lat,lon
    /<a?:[a-z0-9_]+:\d+>/i, // Discord 自訂表情代碼
    /\b(?:Great|Ultra|Master)\s+League\s+Rank\b/i,
  ];
  if (strong.some((re) => re.test(s))) return true;
  // CP＋等級同時出現（如 **CP814** **L31**、CP 814 LV 31）
  if (/\bCP\s?\d+\b/i.test(s) && /\b(?:LV|L)\s?\d+(?:\.\d+)?\b/i.test(s)) {
    return true;
  }
  // 長文又帶弱標記（招式/等級/消失等）也視為怪訊；短署名不受影響
  if (s.length > 200) {
    const weak = [
      /\bCP\s?\d+\b/i, /\b(?:LV|L)\s?\d+(?:\.\d+)?\b/i,
      /moveset/i, /level\s*:/i, /location\s*:/i, /timestamp\s*:/i,
      /\bIV\b/i, /💯/, /⏰/,
    ];
    if (weak.some((re) => re.test(s))) return true;
  }
  return false;
}

// 保留每行開頭空格（對齊用）；去掉頭尾空行與行尾空白
function normalizeSignature(text) {
  const lines = String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""));
  while (lines.length && lines[0].trim() === "") lines.shift();
  while (lines.length && lines[lines.length - 1].trim() === "") lines.pop();
  return lines.join("\n");
}

// 輸出時署名第一行加天城文 फ़्रॉम：全形冒號（如 फ़्रॉम：彩虹🌈鄭阿仁）；
// 預設與自訂署名都套用，但不改儲存的原文。保留第一行開頭空格，
// 前綴放在空格之後；已以 फ़्रॉम：開頭不重複加；
// 已以 फ़्रॉम（無冒號或半形冒號）開頭只補／換成全形冒號；空署名維持空。
function formatSignature(signature) {
  const s = String(signature || "");
  if (!s) return s;
  const m = s.match(/^([ \t]*)([^\n]*)([\s\S]*)$/);
  if (!m) return s;
  if (m[2].startsWith(SIGNATURE_PREFIX)) return s;
  if (m[2].startsWith(SIGNATURE_WORD)) {
    const rest = m[2].slice(SIGNATURE_WORD.length).replace(/^:/, "");
    return m[1] + SIGNATURE_PREFIX + rest + m[3];
  }
  return m[1] + SIGNATURE_PREFIX + m[2] + m[3];
}

// 座標驗證：有座標一律反查核對（結構配對也不跳過），
// 同國遠地座標（如原文 Nice、座標在 Gers）不可硬配。
// assignCoordsVerified 平行反查＋必要時正查原文地點算距離，
// 總預算 20 秒、單筆 3 秒、平行 4，reply token 60 秒內回得完；
// 查不到/逾時沒證據就照舊配，不擋回覆。
function needsGeocode(spawns, coords) {
  return Boolean(coords && coords.length);
}

const geoKey = (co) => parser.formatCoord(co);
const forwardMemoryCache = new Map(); // key=country|query

function raceTimeout(promise, timeoutMs) {
  if (!(timeoutMs > 0)) return Promise.resolve(null);
  let timer = null;
  return Promise.race([
    Promise.resolve(promise).catch(() => null),
    new Promise((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); }),
  ]).then((v) => { if (timer) clearTimeout(timer); return v; });
}

async function cachedJson(redisKey) {
  if (!redisConfig()) return null;
  try {
    const cached = await redisCmd(["GET", redisKey]);
    return cached ? JSON.parse(cached) : null;
  } catch (e) {
    return null; // 快取讀不到就照常查
  }
}
function storeJson(redisKey, value) {
  if (!redisConfig() || !value) return;
  // 寫快取不擋回覆
  redisCmd(["SET", redisKey, JSON.stringify(value),
            "EX", String(GEO_CACHE_TTL_SECONDS)]).catch(() => {});
}

// 反查 fetcher（注入 assignCoordsVerified）：記憶體 → Redis geo:lat,lon
// → Nominatim；命中快取不打 Nominatim
async function cachedReverseGeocode(co, timeoutMs) {
  const key = geoKey(co);
  if (geoMemoryCache.has(key)) {
    return JSON.parse(JSON.stringify(geoMemoryCache.get(key)));
  }
  const cached = await cachedJson("geo:" + key);
  if (cached) {
    geoMemoryCache.set(key, cached);
    return cached;
  }
  const geo = await raceTimeout(parser.reverseGeocode(co),
    timeoutMs != null ? timeoutMs : GEO_PER_REQUEST_MS);
  if (geo) {
    geoMemoryCache.set(key, geo);
    storeJson("geo:" + key, geo);
  }
  return geo || null;
}

// 正查 fetcher（原文地點距離驗證）：記憶體 → Redis fwd:CC|query
// → Nominatim search
async function cachedForwardGeocode(query, countryCode, timeoutMs) {
  const key = (countryCode || "") + "|" + query;
  if (forwardMemoryCache.has(key)) return forwardMemoryCache.get(key);
  const cached = await cachedJson("fwd:" + key);
  if (cached) {
    forwardMemoryCache.set(key, cached);
    return cached;
  }
  const point = await raceTimeout(parser.forwardGeocode(query, countryCode),
    timeoutMs != null ? timeoutMs : GEO_PER_REQUEST_MS);
  if (point) {
    forwardMemoryCache.set(key, point);
    storeJson("fwd:" + key, point);
  }
  return point || null;
}

async function geocodeCoords(uniq, opts) {
  opts = opts || {};
  const budgetMs = opts.budgetMs != null ? opts.budgetMs : GEO_BUDGET_MS;
  const perRequestMs =
    opts.perRequestMs != null ? opts.perRequestMs : GEO_PER_REQUEST_MS;
  const concurrency = opts.concurrency || GEO_CONCURRENCY;
  const deadline = Date.now() + budgetMs;
  let next = 0;
  async function worker() {
    while (next < uniq.length) {
      const co = uniq[next++];
      const remain = deadline - Date.now();
      co.geo = remain <= 0 ? null
        : await cachedReverseGeocode(co, Math.min(perRequestMs, remain));
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, uniq.length) }, worker)
  );
}

// 與網頁解析器相同流程：解析 → 座標驗證配對（反查段比對＋正查距離，
// 對不上不硬配）→ reconcileSpawnGeo → formatSpawn
async function parseSpawnText(raw, now, signature, opts) {
  opts = opts || {};
  const parsed = parser.parseAll(raw, now || Date.now());
  // 讀不到寶可夢名稱的段落（sp 為 null）不算報怪，避免閒聊也回一筆假解析
  const spawns = parsed.spawns.filter((s) => s.sp);
  const coords = parsed.coords;
  if (!spawns.length) return { texts: [], mismatched: [], borderRescueNote: null };

  let mismatched;
  if (typeof fetch !== "undefined" && needsGeocode(spawns, coords)) {
    try {
      mismatched = await parser.assignCoordsVerified(spawns, coords, {
        budgetMs: opts.budgetMs != null ? opts.budgetMs : GEO_BUDGET_MS,
        perRequestMs:
          opts.perRequestMs != null ? opts.perRequestMs : GEO_PER_REQUEST_MS,
        concurrency: opts.concurrency || GEO_CONCURRENCY,
        reverseGeocode: cachedReverseGeocode,
        forwardGeocode: cachedForwardGeocode,
      }) || [];
    } catch (e) {
      console.error("coord verification failed, pairing without geo:", e);
      mismatched = parser.assignCoords(spawns, coords) || [];
    }
  } else {
    mismatched = parser.assignCoords(spawns, coords) || [];
  }

  spawns.forEach((s) => parser.reconcileSpawnGeo(s));
  const texts = spawns.map((s) =>
    parser.formatSpawn(s, formatSignature(signature || DEFAULT_SIGNATURE))
  );
  // Pokedex100 單隻邊境救回（地名段對不上、10 公里內給配）：
  // 額外一則提醒飛過去查看確認，避免直接當同一隻怪分享出去
  const borderRescueNote = spawns.some((s) => s.pokedexBorderRescued)
    ? BORDER_RESCUE_NOTE : null;
  return { texts, mismatched, borderRescueNote };
}

const BORDER_RESCUE_NOTE =
  "⚠️ 提醒：這隻是 Pokedex100 單隻邊境配對——地名跟座標對不起來，" +
  "但在交界 10 公里內先給配。飛過去前請先查看確認是不是同一隻怪。";

function mismatchNote(mismatched) {
  if (!mismatched || !mismatched.length) return null;
  return (
    "有 " + mismatched.length +
    " 組座標跟地名／國家對不起來，沒有硬配：" +
    mismatched.map((co) => parser.formatCoord(co)).join("；")
  );
}

// 每批最多 5 則（LINE reply/push 上限）：第一批用 reply，之後用 push 補送，
// 貼再多隻都全部送出，不再只回前 5 隻
function buildMessageBatches(texts, mismatched, prefixNote, extraNote) {
  if (!texts.length) {
    const msgs = prefixNote
      ? [{ type: "text", text: prefixNote }, { type: "text", text: USAGE }]
      : [{ type: "text", text: USAGE }];
    return [msgs];
  }
  // extraNote（邊境救回提醒）是額外一則，先提醒再轉怪：
  // 排在解析結果之前（prefixNote 若有仍在最前）；
  // 一樣受每批 5 則上限，超過就分批 push，不跟解析文擠同一則
  const all = (prefixNote ? [prefixNote] : [])
    .concat(extraNote ? [extraNote] : [], texts);
  const batches = [];
  for (let i = 0; i < all.length; i += MAX_MESSAGES_PER_REPLY) {
    batches.push(
      all.slice(i, i + MAX_MESSAGES_PER_REPLY).map((text) => ({ type: "text", text }))
    );
  }
  const note = mismatchNote(mismatched);
  if (note) {
    const last = batches[batches.length - 1];
    if (last.length < MAX_MESSAGES_PER_REPLY) last.push({ type: "text", text: note });
    else last[last.length - 1].text += "\n\n" + note;
  }
  return batches;
}

function buildReplyMessages(texts, mismatched) {
  return buildMessageBatches(texts, mismatched)[0];
}

async function lineApi(url, body) {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!token) throw new Error("LINE_CHANNEL_ACCESS_TOKEN not set");
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  }, 10000);
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error("LINE API " + res.status + ": " + detail);
  }
}

async function replyToLine(replyToken, messages) {
  await lineApi(LINE_REPLY_URL, { replyToken, messages });
}

async function pushToLine(userId, messages) {
  await lineApi(LINE_PUSH_URL, { to: userId, messages });
}

// reply token 失效（處理太久）就改 push，確保一定有回覆，不再靜默沒回。
// replyOnly（簽名候選全不中、靠 reply token 證明真實性）時，單批訊息
// 不以 push 代替 reply：偽造 payload 沒有有效 reply token，reply 會失敗，
// 也就送不出任何訊息。多批報怪則在第一批 reply 成功後才 push 其餘批次
// （見 sendSpawnMessages），同樣以 reply 成功證明事件真實性。
async function replyOrPush(event, messages, opts) {
  try {
    await replyToLine(event.replyToken, messages);
  } catch (e) {
    const userId = event.source && event.source.userId;
    if (!userId || (opts && opts.replyOnly)) throw e;
    console.error("reply failed, falling back to push:", e);
    await pushToLine(userId, messages);
  }
}

async function sendSpawnMessages(event, texts, mismatched, prefixNote, opts, extraNote) {
  const batches = buildMessageBatches(texts, mismatched, prefixNote, extraNote);
  const userId = event.source && event.source.userId;
  if (!userId && batches.length > 1) {
    // 拿不到 userId 就無法 push 補送，至少回前 5 則並註明
    const first = batches[0];
    const rest = texts.length + (prefixNote ? 1 : 0) +
      (extraNote ? 1 : 0) - MAX_MESSAGES_PER_REPLY;
    first[first.length - 1].text +=
      "\n\n還有 " + rest + " 筆未顯示，請分批貼上。";
    await replyOrPush(event, first, opts);
    return;
  }
  if (opts && opts.replyOnly) {
    // 簽名候選全不中：先用 reply 送第一批，reply 成功證明 reply token
    // 有效（事件真實），才 push 其餘批次，超過 5 隻也全部送出。
    // reply 失敗（偽造／token 無效）直接拋出，絕不 push。
    await replyToLine(event.replyToken, batches[0]);
    for (let i = 1; i < batches.length; i++) {
      try {
        await pushToLine(userId, batches[i]);
      } catch (e) {
        // reply token 已用掉、無法再回覆註明，只能記錄未送出筆數
        const undisplayed = batches.slice(i)
          .reduce((sum, batch) => sum + batch.length, 0);
        console.error(
          "reply-only push batch " + i + " failed, " +
          undisplayed + " message(s) undisplayed:", e
        );
        break;
      }
    }
    return;
  }
  let startBatch = 0;
  try {
    await replyOrPush(event, batches[0], opts);
    startBatch = 1;
  } catch (e) {
    console.error("reply failed (token expired?), pushing all:", e);
  }
  for (let i = startBatch; i < batches.length; i++) {
    try {
      await pushToLine(userId, batches[i]);
    } catch (e) {
      console.error("push batch " + i + " failed:", e);
    }
  }
}

function textReply(text) {
  return [{ type: "text", text }];
}

async function handleEvent(event, opts) {
  opts = opts || {};
  if (!event || !event.replyToken) return;
  if (event.type === "follow") {
    await replyOrPush(event, textReply(USAGE), opts);
    return;
  }
  if (event.type !== "message" || !event.message || event.message.type !== "text") {
    return;
  }
  const rawText = String(event.message.text || "");
  const raw = rawText.trim();
  if (!raw) return;
  const userId = event.source && event.source.userId;
  const storageReady = Boolean(userId && redisConfig());

  // 署名指令（引導式登記：打「署名」→ 下一則訊息存為署名）
  // 全部走 replyOrPush：reply token 失效也改 push，絕不靜默沒回
  if (raw === "署名") {
    logSig("prompt-request", userId, { storageReady });
    if (!userId) {
      await replyOrPush(event, textReply(STORAGE_UNAVAILABLE), opts);
      return;
    }
    const prompt = textReply(
      "請輸入你的署名（可多行，開頭空格會保留）：\n" +
        "下一則訊息就會存成你的署名，之後解析自動套用。\n" +
        "10 分鐘內有效；不想登記打「取消」。"
    );
    if (opts.replyOnly) {
      // reply 成功（token 有效）才寫 pending，偽造 payload 改不了狀態
      await replyOrPush(event, prompt, opts);
      await setPending(userId);
    } else {
      // 就算 Redis 未設定/寫失敗，記憶體 pending 也能接下一則
      await setPending(userId);
      await replyOrPush(event, prompt, opts);
    }
    return;
  }
  if (raw === "我的署名") {
    try {
      const saved = await getSavedSignature(userId);
      logSig("show", userId, { saved: Boolean(saved) });
      await replyOrPush(
        event,
        textReply(
          saved
            ? "你目前的署名：\n" + formatSignature(saved)
            : "你還沒登記署名，目前用預設署名：\n" +
              formatSignature(DEFAULT_SIGNATURE)
        ), opts
      );
    } catch (e) {
      console.error("[sig] show failed:", maskUserId(userId), e && e.message);
      await replyOrPush(event, textReply(STORAGE_UNAVAILABLE), opts);
    }
    return;
  }
  if (raw === "清除署名") {
    try {
      const doClear = async () => {
        signatureMemory.delete(userId);
        pendingMemory.delete(userId);
        if (redisConfig()) {
          await redisCmd(["DEL", sigKey(userId), pendingKey(userId)]);
        }
        logSig("cleared", userId);
      };
      const clearedMsg = textReply(
        "已清除你的署名，改回預設署名：\n" + formatSignature(DEFAULT_SIGNATURE));
      if (opts.replyOnly) {
        await replyOrPush(event, clearedMsg, opts);
        await doClear();
      } else {
        await doClear();
        await replyOrPush(event, clearedMsg, opts);
      }
    } catch (e) {
      console.error("[sig] clear failed:", maskUserId(userId), e && e.message);
      await replyOrPush(
        event,
        textReply("清除署名失敗，請再試一次，或打「我的署名」查看。"), opts
      );
    }
    return;
  }
  if (raw === "說明" || raw.toLowerCase() === "help") {
    await replyOrPush(event, textReply(USAGE), opts);
    return;
  }

  // 等待輸入署名中：這一則存為署名（「取消」除外；怪訊除外，見下）
  let prefixNote = null;
  let clearPendingAfterSend = false;
  if (userId) {
    let pending = false;
    try {
      pending = await isPending(userId);
    } catch (e) {
      console.error("[sig] isPending failed:", maskUserId(userId), e && e.message);
    }
    logSig("pending-check", userId, { pending, len: raw.length });
    if (pending) {
      try {
        if (raw === "取消") {
          if (opts.replyOnly) {
            await replyOrPush(event, textReply("已取消登記署名。"), opts);
            await clearPending(userId);
          } else {
            await clearPending(userId);
            await replyOrPush(event, textReply("已取消登記署名。"), opts);
          }
          return;
        }
        if (looksLikeSpawnReport(rawText)) {
          // 誤貼怪訊：不存署名、取消 pending，往下照常解析這筆怪
          // replyOnly 時等解析回覆成功才清 pending（偽造 payload 改不了狀態）
          if (opts.replyOnly) clearPendingAfterSend = true;
          else await clearPending(userId);
          logSig("pending-spawn-guard", userId, { len: raw.length });
          prefixNote = "署名登記已取消（偵測到怪訊）";
        } else {
        const signature = normalizeSignature(rawText);
        if (!signature) {
          await replyOrPush(
            event,
            textReply("署名是空的，請再輸入一次，或打「取消」。"), opts
          );
          return;
        }
        if (signature.length > MAX_SIGNATURE_LENGTH) {
          await replyOrPush(
            event,
            textReply("署名太長了，請縮短後再輸入一次，或打「取消」。"), opts
          );
          return;
        }
        const persist = async () => {
          // 先存記憶體再寫 Redis：Redis 寫失敗也不丟署名（warm lambda 內有效）
          signatureMemory.set(userId, signature);
          let redisSaved = false;
          if (redisConfig()) {
            try {
              await redisCmd(["SET", sigKey(userId), signature]);
              redisSaved = true;
            } catch (e) {
              console.error("[sig] redis save failed, memory kept:",
                maskUserId(userId), e && e.message);
            }
          }
          await clearPending(userId);
          logSig("saved", userId, { redisSaved, len: signature.length });
        };
        const successMsg = textReply(
          "署名登記成功\n" + formatSignature(signature));
        if (opts.replyOnly) {
          // 簽名未驗證：reply 成功（token 有效、確實來自 LINE）才存署名，
          // 偽造 payload 的 reply 會失敗，署名不會被寫入
          await replyOrPush(event, successMsg, opts);
          await persist();
        } else {
          await persist();
          await replyOrPush(event, successMsg, opts);
        }
        return;
        }
      } catch (e) {
        if (!prefixNote) {
          console.error("[sig] pending-save failed:",
            maskUserId(userId), e && e.message);
          try {
            await replyOrPush(
              event,
              textReply("署名登記失敗，請再打一次「署名」重新登記。"), opts
            );
          } catch (e2) {
            console.error("[sig] fallback reply also failed:",
              maskUserId(userId), e2 && e2.message);
          }
          return;
        }
        // 怪訊防呆已成立（prefixNote 有值）：不回登記失敗，往下照常解析
        console.error("[sig] spawn-guard error, parsing anyway:",
          maskUserId(userId), e && e.message);
      }
    }
  }

  try {
    const signature = userId
      ? await getSavedSignature(userId)
      : null;
    const { texts, mismatched, borderRescueNote } = await parseSpawnText(
      raw,
      event.timestamp || Date.now(),
      signature || DEFAULT_SIGNATURE
    );
    await sendSpawnMessages(
      event, texts, mismatched, prefixNote, opts, borderRescueNote);
    if (texts.length) {
      logParse(userId, rawText,
        borderRescueNote ? [borderRescueNote].concat(texts) : texts);
    }
    if (clearPendingAfterSend) await clearPending(userId);
  } catch (e) {
    console.error("parse/send failed:", e);
    await replyOrPush(
      event,
      prefixNote
        ? [{ type: "text", text: prefixNote }, { type: "text", text: USAGE }]
        : textReply(USAGE), opts
    );
  }
}

async function handler(req, res) {
  const send = (status, body, type) => {
    res.statusCode = status;
    res.setHeader("Content-Type", type || "text/plain; charset=utf-8");
    res.end(body);
  };
  if (req.method === "GET") {
    send(200, "ok");
    return;
  }
  if (req.method !== "POST") {
    send(405, "method not allowed");
    return;
  }

  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret) {
    console.error("LINE_CHANNEL_SECRET not set");
    send(500, "server not configured");
    return;
  }

  const { payload, candidates, path, bytes } = await readBodyCandidates(req);
  const signature = req.headers &&
    (req.headers["x-line-signature"] || req.headers["X-Line-Signature"]);
  const matched = candidates.find((c) =>
    verifySignature(c.body, signature, secret));
  // 候選全不中但 payload 有 destination：仍處理、只用 reply 回覆
  // （reply token 證明真實性；偽造 payload 送不出訊息、也改不了署名狀態）
  const replyOnly = !matched &&
    Boolean(payload && typeof payload.destination === "string" &&
            payload.destination.length);
  console.log("[webhook] node body path=" + path +
    " candidates=" + candidates.length +
    " matched=" + (matched ? matched.name : "none") +
    " mode=" + (matched ? "trusted" : replyOnly ? "reply-only" : "reject") +
    " bytes=" + bytes);
  if (!matched && !replyOnly) {
    send(401, "invalid signature");
    return;
  }
  if (!payload) {
    send(400, "invalid json");
    return;
  }

  // 先處理完再回 200，確保 reply/push 都送出
  const events = Array.isArray(payload.events) ? payload.events : [];
  for (const event of events) {
    try {
      await handleEvent(event, { replyOnly });
    } catch (e) {
      console.error("handleEvent failed:", e);
    }
  }

  send(200, JSON.stringify({ ok: true }), "application/json");
}

export default handler;
// 供本機測試
export const _test = {
  verifySignature,
  jsonCandidates,
  readBodyCandidates,
  parseSpawnText,
  buildReplyMessages,
  buildMessageBatches,
  BORDER_RESCUE_NOTE,
  needsGeocode,
  geocodeCoords,
  sendSpawnMessages,
  geoMemoryCache,
  forwardMemoryCache,
  cachedReverseGeocode,
  cachedForwardGeocode,
  pendingMemory,
  signatureMemory,
  handleEvent,
  logParse,
  maskUserId,
  normalizeSignature,
  formatSignature,
  looksLikeSpawnReport,
  redisConfig,
  DEFAULT_SIGNATURE,
  USAGE,
  STORAGE_UNAVAILABLE,
};
