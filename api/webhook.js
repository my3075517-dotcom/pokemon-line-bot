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
  "支援 Discord 報怪、:flag_xx: 格式、暴力攻格式，可一次貼多隻。\n" +
  "也可以傳捕捉截圖相片，我讀出來轉報怪，再貼座標補完整版。\n\n" +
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

// ---- 相片報怪（截圖 OCR／視覺辨識）----
// LINE 圖片訊息只帶 message.id，內容要另外下載：
//   GET https://api-data.line.me/v2/bot/message/{id}/content
//   Authorization: Bearer LINE_CHANNEL_ACCESS_TOKEN（與回覆同一把）
// 辨識優先序（環境變數，有設才用，勿把 key 寫進程式碼）：
//   GEMINI_API_KEY / OPENAI_API_KEY：視覺模型，看得到形態／裝扮／
//     天氣圖示／性別，準確度最高（需使用者在 Vercel 自行設定）
//   都沒設：tesseract.js（chi_tra+eng）本機 OCR，只讀得到文字欄位
//     （名稱/CP/IV/等級/PvP），形態與天氣看不出來 → 回覆加提醒確認
// 截圖通常沒有座標：先回解析文並記住這筆（10 分鐘），
// 使用者下一則只貼座標就自動補上完整版。
const LINE_CONTENT_URL = "https://api-data.line.me/v2/bot/message/";
const PHOTO_PENDING_TTL_SECONDS = 600;
const photoMemory = new Map(); // userId -> {report, expiry}
const photoCoordConsumed = new Map(); // userId -> {coord, expiry} 已補過的座標，防重送重複輸出
const photoKey = (userId) => "photo:" + userId;
const PHOTO_OCR_NOTE =
  "⚠️ 相片文字辨識：形態／裝扮／天氣圖示看不出來，請確認後再分享。" +
  "把座標貼給我，我幫你補上完整版。";
const PHOTO_OCR_NOTE_WITH_COORD =
  "⚠️ 相片文字辨識：形態／裝扮／天氣圖示看不出來，請確認後再分享。";
const PHOTO_VISION_NOTE =
  "把座標貼給我，我幫你補上完整版。";
const PHOTO_FAIL =
  "這張相片讀不出寶可夢資料，請改貼報怪文字，或換一張清楚一點的截圖。";

async function downloadLineImage(message) {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!token) throw new Error("LINE_CHANNEL_ACCESS_TOKEN not set");
  const provider = message.contentProvider || {};
  const url = provider.type === "external" && provider.originalContentUrl
    ? provider.originalContentUrl
    : LINE_CONTENT_URL + encodeURIComponent(message.id) + "/content";
  const res = await fetchWithTimeout(url, {
    headers: { Authorization: "Bearer " + token },
  }, 10000);
  if (!res.ok) throw new Error("LINE content " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  const mime = (res.headers.get("content-type") || "image/jpeg")
    .split(";")[0].trim();
  return { buf, mime: mime.startsWith("image/") ? mime : "image/jpeg" };
}

const COSTUME_CATALOG =
  "裝扮目錄（照實際物品選最貼切的英文，不要用節日猜）："+
  "帽類 Santa Hat聖誕帽(紅尖頂白毛邊)、Party Hat派對帽(彩色尖錐)、"+
  "Witch Hat巫師帽(黑寬簷尖頂)、Detective Hat偵探帽、Straw Hat草帽、"+
  "Flower Crown花冠(小花繞頭頂一圈)、Top Hat高禮帽、Cowboy Hat牛仔帽、"+
  "Explorer Hat探險帽、Chef Hat廚師帽、Sailor Hat水手帽、Beanie毛帽、"+
  "Baseball Cap棒球帽(前帽簷)、Ash/Original/Hoenn/Sinnoh/Unova/Kalos/"+
  "Alola/Galar/Paldea/World Cap小智各世代帽子、Rayquaza/Umbreon/Charizard/"+
  "Mimikyu/Slowpoke/Magikarp/Ditto/Eevee/Pikachu Hat寶可夢造型帽；"+
  "頭飾 Holiday Wreath聖誕花圈(白蓬鬆環+星星/彩球/拐杖糖)、Flower Wreath花圈、"+
  "Flower Lei夏威夷花環(花串掛頸)、Crown皇冠、Tiara頭冠、Bow蝴蝶結(頭上/側邊小小兩片結+中間結)、"+
  "Hair Bow蝴蝶結髮飾、Ribbon緞帶(長條垂落)、Bow Tie領結(頸前小結)、"+
  "Earmuffs耳罩、Headphones耳機、Reindeer Antlers馴鹿角、Bunny/Cat/Fox Ears動物耳；"+
  "臉部 Sunglasses墨鏡(深色鏡片)、Glasses眼鏡(透明鏡片)、Round/Star/Heart Glasses、"+
  "Goggles護目鏡(貼臉寬帶)、Mask面具、Diving Mask潛水面鏡；"+
  "頸身 Scarf圍巾(繞頸垂下)、Necklace項鍊、Bell鈴鐺、Cape披風、Cloak斗篷、"+
  "Sweater毛衣、Hoodie連帽衫、Jacket夾克、Coat外套、Dress洋裝、Kimono和服、"+
  "Yukata浴衣、Hanbok韓服、Apron圍裙、Uniform制服、T-Shirt T恤、Jersey球衣、"+
  "Santa Costume聖誕裝、Elf Costume精靈裝、Halloween Costume萬聖節裝扮、"+
  "Mimikyu Costume謎擬Q裝扮、Cosplay角色扮演、Rock Star搖滾明星、Pop Star流行巨星、"+
  "Belle貴婦、PhD博士、Libre摔角手、Detective偵探、Flying飛行、Surfing衝浪；"+
  "配件 Swim Ring/Floatie游泳圈、Surfboard衝浪板、Balloon氣球、"+
  "Anniversary Balloons週年氣球、Backpack背包、Umbrella雨傘、Parasol陽傘、"+
  "Bouquet花束、Candy Cane拐杖糖、Ornament裝飾球、Lantern燈籠、Medal獎牌。"+
  "區分：花冠是頭頂小花圈、花圈只有蓬鬆大環圍住頭/身體才算、夏威夷花環掛脖子；"+
  "蝴蝶結是頭上或側邊小小兩片結加中間結、沒有環繞的環（如信使鳥頭側小蝴蝶結），絕對不要寫 Holiday Wreath；"+
  "緞帶是長條、領結在頸前；墨鏡深色、眼鏡透明、護目鏡貼臉；"+
  "圍巾繞頸、披風在背後、斗篷包住身體；帽子看形狀不要只寫Hat，"+
  "看不出種類才寫Hat/Cap。顏色重要時加顏色如 Red Bow、Blue Scarf。"+
  "多件裝扮用 and 連接，如 Santa Hat and Red Scarf。";

// 全部已知扮裝＋造型描述（逐隻對照遊戲 sprite：PokeMiners pogo_assets、
// Pokémon GO Wiki、Pokémon Database、GogoRaid、Leek Duck、官方 Winter Holiday 圖；
// PokéXciting Yellow 無 sprite 為名稱推測）。約317種組合。
const KNOWN_COSTUMES =
  "Known costumed forms by species (Costume=visual look, checked vs game sprites): Nidorino/Grimer/Muk/Gengar:Party Hat=red cone white dots;Nidoqueen/Nidoking:Crown=gold;Vulpix/Nineta"+
  "les:Spooky Festival=black bat-wing;Jigglypuff/Wigglytuff:Ribbon=light-blue gingham bow;Zubat:Top Hat=black tophat+purple;Golbat/Crobat:Top Hat=black tophat+purple bow;Diglett:Fashi"+
  "onable Hat=black bowler;Dugtrio:Fashionable Hat=black bowler only on;Psyduck:Swim Ring=blue-and-white inflatable,Holiday Attire=red Santahat+red-green;Golduck:Holiday=red Santahat+"+
  "red-green;Machamp:Modern Jacket=brown-white open draped;Ponyta/Rapidash:Candela motif=red bandana neck;Galarian Ponyta/Galarian Zigzagoon/Gardevoir:GO Fest=white Meloetta;Slowpoke:"+
  "Hat=brown cowboy,2020 glasses=red novelty shaped 2020;Slowbro:2021 glasses=red-white novelty shaped;Slowking:2022 glasses=red novelty shaped;Gengar:Fall=white mini tophat+orange,Ha"+
  "lloween=black-gold witchhat and,Spooky Festival=black;Cubone/Marowak:Cempasúchil Crown=orange-red marigolds atop;Chansey/Blissey/Happiny/Togepi/Togetic/Togekiss:Flower Crown=pink-w"+
  "hite-yellow;Tangela:Holiday Wreath=white garland ring+yellow star+candy cane,NO red hat;Tangrowth:Holiday Wreath=two white garlands+star+candy cane,NO red hat;Electabuzz/Elekid:Spa"+
  "rk motif=yellow-black;Electivire:Spark motif=yellow-black armband+one;Lapras:Blanche motif=pink star hairpin beside,Scarf=blue striped bow neck;Ditto:Cap=white blue circular logo,H"+
  "at=white-yellow bucket grey;Snorlax:Studded Jacket=black leather silver,Night Cap=blue nightcap+white,Cowboy Hat=brown;Dragonite:Fashionable=black shades+black bowtie;Aerodactyl:Sa"+
  "tchel=brown strap neck;Hoothoot:New Year=gold tophat+gold bowtie;Noctowl:New Year=gold tophat;Sudowoodo:Holiday=teal light garland;Wooper/Quagsire:Fashionable=dark grey knit beanie"+
  ";Paldean Wooper:Santa Hat=red pointed+white fur trim;Clodsire:Holiday=red Santahat+white fur;Wobbuffet/Wurmple:Party Hat=teal-green striped cone;Sneasel:Fashion=black knit beanie+b"+
  "lack;Teddiursa/Ursaring:Witch Hat=floppy purple-pink;Ursaluna:Witch Hat=purple witchhat;Galarian Corsola:Pink Sunglasses=round shades over eyes;Delibird:Bow=tiny red-green bow on c"+
  "rest only;Stantler:Holiday=red collar with gold bells;Smoochum:Bow=black atop blonde hair;Kirlia:Top Hat=black bowler black bowtie;Flygon:GO Fest=white Meloetta hat;Slakoth/Vigorot"+
  "h/Slaking:Visor=light-blue white cap;Sableye:Halloween=purple pointed;Duskull:Cempasúchil Crown=orange marigold atop skull;Dusclops/Dusknoir:Cempasúchil Crown=orange marigolds;Abso"+
  "l:Fashionable=black shades over eyes;Minccino/Cinccino:Fashionable=black round glasses+black;Spheal:Holiday=red-green-white striped;Shinx:Top Hat=black bowler bowtie+black;Buneary:"+
  "Flower Crown=pink on ear;Lopunny:Flower Crown=pink-white on ear;Croagunk/Toxicroak:Backwards Cap=black;Blitzle:Fashionable=gold-blue necklace with;Cottonee:Flower Crown=orange-pink"+
  " flowers atop;Whimsicott:Flower Crown=orange-pink-yellow;Cubchoo/Beartic:Holiday=light-blue neck;Dedenne:Holiday Attire=red-white scarf cape+red;Eevee/Vaporeon/Jolteon/Flareon/Espe"+
  "on/Umbreon/Leafeon/Glaceon/Sylveon:Explorer Hat=cream pith-helmet safari,Cherry Blossoms=two big pink sakura,Holiday=green cap+red holly,NOT Santa,Flower Crown=many tiny pastel flo"+
  "wers;Eevee:Sun Crown=gold tiara+round,Moon Crown=blue-silver tiara+bright,Party Hat=tall red cone pale;Espeon:Day Scarf=orange-yellow neck brown;Umbreon:Night Scarf=dark-blue neck "+
  "tail+white;Noibat:Headband=dark grey across;Noivern:Headband=same dark between;Charjabug:Holiday=red ribbon bow +gift-wrap;Vikavolt:Holiday=red ribbon bow on back;Bewear:Wilderness"+
  " Cape=tan scarf-cape flowing;Wooloo:Holiday Attire=red Santa;Dubwool:Holiday Attire=red cap between;Sinistea:Bow (Phony)=dark purple beneath,Bow (Antique)=same dark purple beneath;"+
  "Polteageist:Bow (Phony)=dark purple front center,Bow (Antique)=same dark purple front;Falinks:Train=black locomotive and;Gimmighoul:9th Anniversary Coin=yellow behind back+number,1"+
  "0th Anniversary Coin=yellow behind back+number;Mewtwo:Armored=full dark grey-black;Pumpkaboo:Spooky Festival (all sizes)=black tophat+pink bowtie;Gourgeist:Spooky Festival (all siz"+
  "es)=black tophat+pink bow at;Pikachu:Selene hat=yellow wide-brim teal,Elio hat=red bucket black side,Selene beanie=red knit white,Elio cap=black white C logo+teal,PokéXciting Yello"+
  "w=curly afro wig+black,PokéXciting Blue=curly afro wig+black,PokéXciting Red=red-orange curly afro,PokéXciting Pink=pale curly afro wig+black,PokéXciting Turquoise=curly afro wig+b"+
  "lack,Hat and Capelet=black-pink frilly,Astronaut=white spacesuit+clear,Orange Hanbok=long skirt+peach,World Championships 2026=tall crown+ball,Cosmog Spacesuit=purple-blue hood+blu"+
  "e,Professor Willow Assistant=white lab,Marathon Visor=black-white-red athletic,Fossil=tan explorer hat+red,Team Valor Hat=dark gray cap+red Moltres,Team Instinct Hat=dark gray cap+"+
  "yellow,Team Mystic Hat=dark gray cap+blue,Baseball Shirt=black jersey+white,Lyra hat=white cap+red band+red,Ethan hat=black-yellow backwards,Leaf hat=white red band+red ball,Red ha"+
  "t=red-white cap+white ball,Serena hat=pink black band+shades,Calem hat=pink-red cap+black shades,Varsity Jacket=red white sleeves+blue,Indonesia 2025=red football jersey+white,Form"+
  "al Yellow Accents=black suit+tall,Formal Red Accents=black suit+tall,Formal Blue Accents=black suit+tall,Dapper Yellow Accents=black,Dapper Red Accents=black,Dapper Blue Accents=bl"+
  "ack,Kurta=blue long tunic+gold vest,Saree=pink drape+gold,Rosa Visor=white-pink headband+pink,Nate Visor=red headband+white ball,Hilda hat=white-pink cap+pink,Hilbert hat=red-black"+
  " cap+black,WCS 2022=blue tophat+red band+blue,WCS 2023=pale short shirt+Pikachu,WCS 2024=blue snorkel,Sun Crown=gold orange medallion,Moon Crown=blue crescent forehead,Horizons=whi"+
  "te captain cap+black,Batik Shirt=brown-black-cream diagonal,Flying balloons=below multicolored pastel,Akari Kerchief=white headscarf+tied,Rei Cap=red flat rounded top+no,Dawn Hat=w"+
  "hite beanie cap+pink,Lucas Hat=red flat cap+blue-white,Fall 2023=orange pumpkin-pattern,Amethyst Crown=tiara purple-pink gem,Aquamarine Crown=tiara cyan-blue gem,Malachite Crown=ti"+
  "ara green gem forehead,Pyrite Crown=tiara gold-yellow gem,Quartz Crown=tiara pink gem forehead,Berry Shirt=green T-shirt+yellow-pink,May Bow=red-white bandana bowtied,Brendan Hat=b"+
  "lack-white bandana,Party Top Hat=black tophat+gold,Shaymin Scarf=red-pink neck+brown,Cake Costume=white layered,TCG Hat=blue cap+white card-game,Gracidea=single pink flower beside,"+
  "Flying Okinawa=below red-orange-yellow,Halloween Mischief=purple tophat+ghost,GO Fest 2021=white Meloetta,Winter Carnival=black tophat+white,Explorer=gray pith helmet+brown,Lucario"+
  " Hat=blue-black hood+tall blue,Rayquaza Hat=green hood+yellow,Umbreon Hat=black hood+yellow-ringed,Charizard Hat=orange hood+horns+blue,Flower Hat=flat colorful,Safari=dark olive f"+
  "lat cap,Party Hat 2020=red cone cone+white stars,Clone=no clothing; jagged black,Straw Hat=tan wide brim+red band,Mimikyu Costume=cream rag scribbled;Pikachu/Raichu:Holiday 2023=Sa"+
  "ntahat+holly+wreath,World Cap=red-black black,Detective=brown deerstalker cap+ear,Fragment Hat=black cap+white circled;Pichu/Pikachu/Raichu:Cherry Blossoms=pink clustered beside he"+
  "ad,New Year Hat=purple tophat+pink,Beanie=maroon-white snowflake,Flower Crown=pastel pink-purple,Summer=wide brown sun hat+black,Original Cap=red-white green stylized,Party Hat=pur"+
  "ple-pink striped cone,Witch Hat=purple pointed,Santa Hat=red Santahat+white;Bulbasaur/Ivysaur/Venusaur:Pikachu Visor=yellow Pikachu-face left;Charmander/Charizard/Squirtle/Wartortl"+
  "e/Blastoise:Pikachu Visor=yellow Pikachu-face;Charmeleon:Pikachu Visor=yellow Pikachu-face crest,Party Hat=red white-dot cone crest;Bulbasaur/Charmander/Charizard/Squirtle/Wartortl"+
  "e/Blastoise:Party Hat=red white-dot cone;Ivysaur:Party Hat=red dot cone right under;Venusaur:Party Hat=red dot cone right atop,Clone=no costume; white diamond;Raticate:Party Hat=ta"+
  "ll teal striped;Squirtle/Wartortle/Blastoise:Sunglasses=black round shades on eyes;Charmander/Charmeleon:Friede's Goggles=blue-lens yellow-black;Charizard:Friede's Goggles=blue-len"+
  "s on eyes forehead,Clone=no costume; dark-orange;Blastoise:Clone=no costume; dark-blue;Bulbasaur:Shedinja costume=tan hood hood+pointed;Charmander:Cubone costume=white skull helmet"+
  ";Squirtle:Halloween=tall dark-grey tophat+red;Caterpie:Poké Ball Hat=black cap+red-white;Butterfree:Fashionable=black-white striped bow;Turtwig:Dawn Hat=white cap pink logo+under,L"+
  "ucas Hat=red flat cap tilted+under;Chimchar/Piplup:Dawn Hat=white cap pink logo,Lucas Hat=red flat cap tilted;Piplup:Halloween Mischief=orange pumpkin hat white;Drifblim:Halloween "+
  "Mischief=purple flat hat striped;Froakie:Witch Hat=black pointed witchhat;Frogadier:Witch Hat=black witchhat orange band;Greninja:Witch Hat=black witchhat orange;Rowlet/Dartrix:Hal"+
  "loween=black tophat purple band;;Decidueye:Halloween=black tophat; orange;Floragato:Hat with Liko Pin=cream straw blue band;. If costume worn, costume_en must match one known form for "+
  "that species by visual look; if none match, describe plainly. ";
const VISION_PROMPT =
  "這是 Pokémon GO 捕捉畫面截圖。仔細看主怪名稱旁的性別符號、" +
  "LVL 等級、右上天氣加成圖示、地區形態外觀與裝扮。" +
  "畫面中央若有體型橫幅文字要讀：超巨大！/It's huge! 是 XXL，超迷你！/It's tiny! 是 XXS；" +
  "覆蓋層若顯示 HXXL/WXXL 等身高體重標記照抄。沒有就不要猜體型。" +
  "裝扮照實際穿戴物品判斷，不要看到節慶裝扮就一律寫聖誕帽：" +
  "只有頭上戴紅色尖頂、白色毛邊／毛球的帽子才是 Santa Hat" +
  "（不要寫 Holiday Hat）；白色蓬鬆花圈／花環圍在頭或身體周圍，" +
  "上面有星星、彩球、拐杖糖或燈飾、沒有紅色帽子，是 Holiday Wreath" +
  "（如蔓藤怪、巨蔓藤的聖誕花圈），絕對不要寫 Santa Hat。" +
  "花圈只有大環圍住頭或身體才算；頭上／側邊小小兩片結加中間結是 Bow 蝴蝶結" +
  "（如信使鳥），不是花圈，絕對不要寫 Holiday Wreath。" +
  COSTUME_CATALOG + KNOWN_COSTUMES +
  "只回 JSON，不要其他文字：" +
  '{"species_en":"主怪英文名（不含地區前綴）",' +
  '"form_en":"地區形態英文 Paldean/Alolan/Galarian/Hisuian，無則空字串",' +
  '"costume_en":"裝扮英文照目錄選最貼切；紅色聖誕帽寫 Santa Hat，大環白花圈加星星／拐杖糖寫 Holiday Wreath，頭側小蝴蝶結寫 Bow，無則空字串","gender":"♂或♀或⚲",' +
  '"weather":"sunny/rainy/partly/cloudy/windy/snow/fog 或空字串（只看天氣加成圖示）",' +
  "\"size\":\"XXL（超巨大！/It's huge!）/XXS（超迷你！/It's tiny!）/HXXL/WXXL 等標記照抄，無則空字串\"," +
  '"cp":數字,"level":數字,"iv_percent":數字,"iv":[攻,防,體],' +
  '"pvp":[{"species_en":"該列標籤的寶可夢英文名（主怪或進化型，照畫面逐列填）",' +
  '"league":"GL/UL/ML/LL","rank":數字}]}';

function parseVisionJson(text) {
  const m = String(text || "").match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
}

const envMs = (name, fallback) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 免費層專用（使用者不付費）：不放付費模型，
// 免得每張相片先吃一次 403 浪費時間。
const GEMINI_LOW_THINKING = new Set([
  "gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash",
]);
// Gemma／Robotics 可能不支援 responseMimeType／thinkingConfig，
// 帶了會吃 400；這幾台只給基本 generationConfig，靠 prompt 要 JSON
// （parseVisionJson 本來就能從文字裡抽 JSON）。
const GEMINI_PLAIN_CONFIG = new Set([
  "gemini-robotics-er-2-preview", "gemma-4-31b-it", "gemma-4-26b-a4b-it",
]);

async function visionExtract(buf, mime) {
  const b64 = buf.toString("base64");
  if (process.env.GEMINI_API_KEY) {
    // 免費模型 12 台全部同時開跑：強台 10 台先回有效 JSON 者勝；
    // 備援台 2 台（Flash-Latest／3.5 Lite）弱又快、會搶贏亂判
    // （13:48 Lite 1.7 秒先回、把聖誕帽寫成聖誕帽＋聖誕花圈），
    // 所以先回先扣住，只在強台全失敗、或強台期限到仍無強台
    // 成功時才接受。2.5 Pro（404）、Robotics Streaming（400）
    // 已實測是死模型，移除不再打。3.7 Flash 路由到 3.8 Flash、
    // 3.5 Flash 路由到 3.6 Flash，都是強台等效。
    // 第一波 12 台全失敗（14:12 烏波：503／429／no-species／
    // 8 秒逾時全滅、掉 OCR）→ 自動再打第二波強台一次，
    // 還失敗才掉 OCR。GEMINI_MODEL 若與這 12 台不同，
    // 只當兩波全失敗後的額外備援。
    const strongModels = [
      "gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash",
      "gemini-3.6-flash", "gemini-3-flash-preview",
      "gemini-robotics-er-2-preview", "gemma-4-31b-it",
      "gemma-4-26b-a4b-it", "gemini-3.7-flash", "gemini-3.5-flash",
    ];
    const backupModels = [
      "gemini-flash-latest", "gemini-3.5-flash-lite",
    ];
    const allModels = [...strongModels, ...backupModels];
    const fallbackModels = [...new Set([
      process.env.GEMINI_MODEL,
    ].filter(Boolean))].filter((m) => !allModels.includes(m));
    const deadline = Date.now() + envMs("GEMINI_TOTAL_TIMEOUT_MS", 25000);
    let lastStatus = null;
    let lastError = null;
    let winner = false;
    const controllers = new Set();

    const attempt = async (model) => {
      const remain = deadline - Date.now();
      if (remain < 500) throw new Error("Gemini deadline");
      const attemptMs = Math.min(envMs("GEMINI_TIMEOUT_MS", 8000), remain);
      const ctrl = new AbortController();
      controllers.add(ctrl);
      const timer = setTimeout(() => ctrl.abort(), attemptMs);
      const t0 = Date.now();
      try {
        const res = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/" +
            encodeURIComponent(model) + ":generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": process.env.GEMINI_API_KEY,
            },
            signal: ctrl.signal,
            body: JSON.stringify({
              contents: [{ parts: [
                { text: VISION_PROMPT },
                { inline_data: { mime_type: mime, data: b64 } },
              ] }],
              // 只要短 JSON：低溫、限長、強制 JSON，少生成廢話＝快。
              // Helium/Hydrogen/3.8 預設思考較深（Helium 預設 high），
              // 截圖抽欄位用 low 就夠準又快很多（minimal 只有 Helium
              // 支援、且裝扮判斷怕太淺，不用）。
              // maxOutputTokens 維持 1024 不降 512：thinking tokens
              // 與可見 JSON 共用此上限，512 可能思考吃光、JSON 被截斷。
              generationConfig: {
                temperature: 0,
                maxOutputTokens: 1024,
                ...(GEMINI_PLAIN_CONFIG.has(model)
                  ? {}
                  : { responseMimeType: "application/json" }),
                ...(GEMINI_LOW_THINKING.has(model)
                  ? { thinkingConfig: { thinkingLevel: "low" } }
                  : {}),
              },
            }),
          });
        if (!res.ok) {
          lastStatus = res.status;
          throw new Error("Gemini " + model + " " + res.status);
        }
        const data = await res.json();
        const text = data && data.candidates && data.candidates[0] &&
          data.candidates[0].content && data.candidates[0].content.parts &&
          data.candidates[0].content.parts
            .map((part) => part.text || "").join("");
        const fields = parseVisionJson(text);
        if (!fields || !fields.species_en) {
          throw new Error("Gemini " + model + " returned no species");
        }
        console.log("[photo] Gemini " + model + " ok in " +
          (Date.now() - t0) + "ms");
        return fields;
      } catch (e) {
        if (!winner) {
          lastError = e;
          console.error("[photo] Gemini " + model + " failed in " +
            (Date.now() - t0) + "ms:", e && e.message);
        }
        throw e;
      } finally {
        clearTimeout(timer);
        controllers.delete(ctrl);
      }
    };

    // 一波搶答：強台先回有效 JSON 者勝、其餘取消；備援台先回
    // 先扣住，強台全失敗或強台期限（預設 6 秒）到才接受扣住的
    // 備援結果。任一台 400/403/404/429/5xx／no-species／逾時
    // 只是該台失敗、繼續等其他台，不直接掉 OCR。
    const raceWave = (strong, backup) => new Promise((resolve, reject) => {
      let strongFailures = 0;
      let backupFailures = 0;
      let held = null;
      let settled = false;
      let strongDeadlinePassed = false;
      const accept = (fields) => {
        if (settled) return;
        settled = true;
        clearTimeout(deadlineTimer);
        winner = true;
        for (const c of controllers) c.abort();
        resolve(fields);
      };
      const failIfAllDead = () => {
        if (settled || held) return;
        if (strongFailures >= strong.length &&
            backupFailures >= backup.length) {
          settled = true;
          clearTimeout(deadlineTimer);
          reject(lastError || new Error("Gemini models failed"));
        }
      };
      const deadlineTimer = setTimeout(() => {
        strongDeadlinePassed = true;
        if (held) accept(held);
      }, envMs("GEMINI_STRONG_DEADLINE_MS", 6000));
      for (const model of strong) {
        attempt(model).then(accept, () => {
          strongFailures++;
          if (held && strongFailures >= strong.length) accept(held);
          else failIfAllDead();
        });
      }
      for (const model of backup) {
        attempt(model).then((fields) => {
          if (settled) return;
          held = fields;
          if (strongDeadlinePassed ||
              strongFailures >= strong.length) accept(held);
        }, () => {
          backupFailures++;
          failIfAllDead();
        });
      }
      if (!strong.length && !backup.length) failIfAllDead();
    });

    try {
      return await raceWave(strongModels, backupModels);
    } catch (e) {
      // 第一波全滅：強台再打第二波一次（503 多半是暫時壅塞，
      // 使用者重貼就成功過），還失敗才往下掉 OCR。
      winner = false;
      if (deadline - Date.now() >= 500) {
        console.error("[photo] Gemini first wave all failed, " +
          "second wave strong models");
        try {
          return await raceWave(strongModels, []);
        } catch (e2) {
          winner = false; // 兩波全失敗，換 GEMINI_MODEL 備援
        }
      }
    }
    for (const model of fallbackModels) {
      if (deadline - Date.now() < 500) break;
      try {
        const fields = await attempt(model);
        winner = true;
        return fields;
      } catch (e) { /* 下一台備援 */ }
    }
    throw new Error(lastStatus ? "Gemini " + lastStatus
      : "Gemini request failed: " + (lastError && lastError.message));
  }
  if (process.env.OPENAI_API_KEY) {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    const res = await fetchWithTimeout(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + process.env.OPENAI_API_KEY,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: [
            { type: "text", text: VISION_PROMPT },
            { type: "image_url",
              image_url: { url: "data:" + mime + ";base64," + b64 } },
          ] }],
        }),
      }, 15000);
    if (!res.ok) throw new Error("OpenAI " + res.status);
    const data = await res.json();
    const text = data && data.choices && data.choices[0] &&
      data.choices[0].message && data.choices[0].message.content;
    return parseVisionJson(text);
  }
  return null;
}

// tesseract worker 單例（warm lambda 重用）；語言資料下載到 /tmp 快取，
// 冷啟動第一次會慢，reply token 過期就走 push 補送（sendSpawnMessages）
let ocrWorkerPromise = null;
async function ocrImage(buf) {
  if (!ocrWorkerPromise) {
    ocrWorkerPromise = (async () => {
      const Tesseract = (await import("tesseract.js")).default;
      return Tesseract.createWorker(["chi_tra", "eng"], 1, {
        cachePath: "/tmp",
      });
    })();
    ocrWorkerPromise.catch(() => { ocrWorkerPromise = null; });
  }
  const worker = await ocrWorkerPromise;
  // OCR 冷啟動/辨識太慢就放棄（worker 背景繼續，下次 warm 就快），
  // 不要讓使用者等一分鐘才收到失敗訊息
  const result = await raceTimeout(worker.recognize(buf),
    envMs("PHOTO_OCR_TIMEOUT_MS", 12000));
  const data = result && result.data;
  return data && data.text ? data.text : "";
}

const WEATHER_WORD = {
  sunny: "☀️", rainy: "☔️", partly: "⛅", cloudy: "☁️",
  windy: "🪁", snow: "⛄️", fog: "🌫️",
};

// 從 OCR 文字抽欄位：名稱（中文或英文）、CP、IV、等級、性別、PvP
function extractPhotoFields(ocrText) {
  const raw = String(ocrText || "");
  // 中文字間常被 OCR 塞空格（烏 波），先黏回去再比對名稱
  const squashed = raw
    .replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, "$1")
    .replace(/士王/g, "土王"); // OCR 常把土王讀成士王
  const cpM = squashed.match(/\bCP\s*(\d{2,5})\b/i);
  const cp = cpM ? Number(cpM[1]) : null;
  const cpIndex = cpM ? cpM.index : squashed.length;
  // 主怪名稱：取 CP 之前最靠近 CP 的物種名（PvP 覆蓋層的進化名在更前面）
  let species = null;
  let bestDist = Infinity;
  for (const sp of parser.species || []) {
    for (const name of [sp.zh, sp.en]) {
      if (!name || name.length < 2) continue;
      let idx = squashed.indexOf(name);
      while (idx !== -1) {
        const dist = cpIndex - idx;
        if (dist >= 0 && dist < bestDist) {
          bestDist = dist;
          species = sp;
        }
        idx = squashed.indexOf(name, idx + 1);
      }
    }
  }
  const ivM = squashed.match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})/);
  const pctM = squashed.match(/(\d{1,3})\s*%/);
  const lvM = squashed.match(/\bLVL?\s*(\d+(?:\.\d+)?)/i);
  const gender = squashed.includes("♂") ? "♂"
    : squashed.includes("♀") ? "♀" : "";
  const hwM = squashed.match(/\bH(?:XXL|XXS|XL|XS)?\s*\/\s*W(?:XXL|XXS|XL|XS)?\b/i);
  const size = hwM ? hwM[0].replace(/\s+/g, "").toUpperCase()
    : /超巨大|It'?s huge/i.test(squashed) ? "XXL"
    : /超迷你|It'?s tiny/i.test(squashed) ? "XXS" : "";
  const pvp = [];
  const pvpRe = /(LL|GL|UL|ML)\s*#\s*(\d+)/g;
  let pm;
  while ((pm = pvpRe.exec(squashed)) !== null) {
    // 排名前面的中文名是進化型（如 土王: GL#3357）
    const before = squashed.slice(Math.max(0, pm.index - 12), pm.index);
    let evo = null;
    for (const sp of parser.species || []) {
      if (sp.zh && before.includes(sp.zh) &&
          (!species || sp.dex !== species.dex)) {
        if (!evo || sp.zh.length > evo.zh.length) evo = sp;
      }
    }
    pvp.push({ league: pm[1], rank: Number(pm[2]),
               species_en: evo ? evo.en : (species ? species.en : ""),
               evolution_en: evo ? evo.en : "" });
  }
  return {
    species_en: species ? species.en : "",
    form_en: "", costume_zh: "", gender, weather: "", size,
    cp, level: lvM ? Number(lvM[1]) : null,
    iv_percent: pctM ? Number(pctM[1]) : null,
    iv: ivM ? [Number(ivM[1]), Number(ivM[2]), Number(ivM[3])] : null,
    pvp,
  };
}

const COSTUME_EN = {
  "聖誕帽": "Santa Hat", "假日帽": "Santa Hat", "耶誕帽": "Santa Hat",
  "聖誕花圈": "Holiday Wreath", "假日花圈": "Holiday Wreath",
  "耶誕花圈": "Holiday Wreath", "花圈": "Holiday Wreath",
  "聖誕裝": "Holiday", "派對帽": "Party Hat",
  "花飾": "Flower Crown", "太陽眼鏡": "Sunglasses", "帽子": "Hat",
  "蝴蝶結": "Bow", "緞帶": "Ribbon", "領結": "Bow Tie", "圍巾": "Scarf",
  "眼鏡": "Glasses", "墨鏡": "Sunglasses", "護目鏡": "Goggles",
  "花冠": "Flower Crown", "皇冠": "Crown", "頭冠": "Tiara",
  "草帽": "Straw Hat", "偵探帽": "Detective Hat", "巫師帽": "Witch Hat",
  "派對帽": "Party Hat", "毛帽": "Beanie", "棒球帽": "Baseball Cap",
  "耳罩": "Earmuffs", "耳機": "Headphones", "面具": "Mask",
  "披風": "Cape", "斗篷": "Cloak", "毛衣": "Sweater", "和服": "Kimono",
  "浴衣": "Yukata", "韓服": "Hanbok", "游泳圈": "Swim Ring",
  "衝浪板": "Surfboard", "氣球": "Balloon", "背包": "Backpack",
  "雨傘": "Umbrella", "花束": "Bouquet", "項鍊": "Necklace",
  "鈴鐺": "Bell", "馴鹿角": "Reindeer Antlers", "兔耳": "Bunny Ears",
  "夏威夷花環": "Flower Lei", "聖誕裝": "Santa Costume",
  "萬聖節裝扮": "Halloween Costume", "摔角手": "Libre",
};
// 視覺模型常把紅色聖誕帽寫成 Holiday Hat：解析器會翻成「假日帽」，
// 這裡先收斂成 Santa Hat，輸出才是「聖誕帽」。但白花圈＋星星／
// 拐杖糖（如蔓藤怪）是 Holiday Wreath（聖誕花圈），不是帽子，
// 花圈寫法必須優先於帽子收斂，不能被一律改成 Santa Hat。
const COSTUME_ALIASES = {
  "holiday wreath": "Holiday Wreath",
  "christmas wreath": "Holiday Wreath",
  "festive wreath": "Holiday Wreath",
  "wreath": "Holiday Wreath",
  "holiday garland": "Holiday Wreath",
  "christmas garland": "Holiday Wreath",
  "garland": "Holiday Wreath",
  "holiday hat": "Santa Hat",
  "christmas hat": "Santa Hat",
  "santa hat": "Santa Hat",
  "santas hat": "Santa Hat",
  "festive hat": "Santa Hat",
  "party hat": "Party Hat",
  "flower wreath": "Flower Wreath", "flower lei": "Flower Lei", "lei": "Flower Lei",
  "hair bow": "Hair Bow", "bow": "Bow", "ribbon": "Ribbon", "bow tie": "Bow Tie",
  "bowtie": "Bow Tie", "scarf": "Scarf", "glasses": "Glasses",
  "sunglasses": "Sunglasses", "shades": "Sunglasses", "goggles": "Goggles",
  "flower crown": "Flower Crown", "crown": "Crown", "tiara": "Tiara",
  "straw hat": "Straw Hat", "detective hat": "Detective Hat",
  "witch hat": "Witch Hat", "beanie": "Beanie", "knit hat": "Beanie",
  "baseball cap": "Baseball Cap", "earmuffs": "Earmuffs",
  "headphones": "Headphones", "mask": "Mask", "cape": "Cape", "cloak": "Cloak",
  "sweater": "Sweater", "hoodie": "Hoodie", "kimono": "Kimono",
  "yukata": "Yukata", "hanbok": "Hanbok", "swim ring": "Swim Ring",
  "floatie": "Swim Ring", "float ring": "Swim Ring", "surfboard": "Surfboard",
  "balloon": "Balloon", "backpack": "Backpack", "umbrella": "Umbrella",
  "bouquet": "Bouquet", "necklace": "Necklace", "bell": "Bell",
  "reindeer antlers": "Reindeer Antlers", "bunny ears": "Bunny Ears",
};
function normalizeCostumeName(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  // 多件裝扮逐件正規化再用 and 連接（Santa Hat and Red Scarf）
  const parts = raw.split(/\s+(?:and|with)\s+|\s*[+＋、]\s*/i)
    .map((part) => part.trim()).filter(Boolean);
  if (parts.length > 1) {
    let normalized = [...new Set(
      parts.map((part) => normalizeCostumeName(part)))];
    // 頭部裝扮互斥：聖誕帽＋聖誕花圈同時出現是模型誤判，
    // 只留聖誕帽（花圈單獨出現照舊，如蔓藤怪）
    if (normalized.includes("Santa Hat") &&
        normalized.includes("Holiday Wreath")) {
      normalized = normalized.filter((c) => c !== "Holiday Wreath");
    }
    return normalized.join(" and ");
  }
  if (COSTUME_EN[raw]) return COSTUME_EN[raw];
  const key = raw.toLowerCase().replace(/['’]/g, "")
    .replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (COSTUME_ALIASES[key]) return COSTUME_ALIASES[key];
  if (key.includes("holiday wreath") || key.includes("christmas wreath") ||
      key.includes("garland")) return "Holiday Wreath";
  if (key.includes("flower wreath")) return "Flower Wreath";
  if (key.includes("wreath")) return "Holiday Wreath";
  if (key.includes("bow tie") || key.includes("bowtie")) return "Bow Tie";
  if (key.includes("hair bow")) return "Hair Bow";
  if (key.includes("sunglasses") || key.includes("shades")) return "Sunglasses";
  if (key.includes("goggles")) return "Goggles";
  if (key.includes("flower crown")) return "Flower Crown";
  if (key.includes("flower lei") || key === "lei") return "Flower Lei";
  if (key.includes("holiday hat") || key.includes("christmas hat") ||
      key.includes("santa hat")) return "Santa Hat";
  return raw;
}
const FORM_PREFIXES = ["Paldean", "Alolan", "Galarian", "Hisuian"];
const FORM_ALIASES = {
  paldean: "Paldean", paldea: "Paldean",
  alolan: "Alolan", alola: "Alolan",
  galarian: "Galarian", galar: "Galarian",
  hisuian: "Hisuian", hisui: "Hisuian",
};
function normalizeFormName(value) {
  const key = String(value || "").trim().toLowerCase()
    .replace(/\s+form$/, "").trim();
  return FORM_ALIASES[key] || "";
}


// 體型：截圖橫幅「超巨大！」=XXL、「超迷你！」=XXS（英文 It's huge!/tiny!），
// 覆蓋層 HXXL/WXXL 等標記照原樣保留；模型寫法不一都收斂
function normalizeSize(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const hw = raw.match(/\bH(?:XXL|XXS|XL|XS)?\s*\/\s*W(?:XXL|XXS|XL|XS)?\b/i);
  if (hw) return hw[0].replace(/\s+/g, "").toUpperCase();
  if (/超巨大|huge/i.test(raw)) return "XXL";
  if (/超迷你|tiny/i.test(raw)) return "XXS";
  const m = raw.match(/\b(XXL|XXS|XL|XS)\b/i);
  return m ? m[1].toUpperCase() : "";
}

// 視覺模型回傳欄位正規化：型別/寫法不一（male、Sunny、"28"、
// species 帶地區前綴、裝扮中文）都收斂成合成報怪需要的形狀
function normalizePhotoFields(f) {
  if (!f || typeof f !== "object") return null;
  const num = (v) => {
    if (v == null || String(v).trim() === "") return null;
    const n = Number(String(v).replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? n : null;
  };
  let species = String(f.species_en || f.species || "").trim();
  let form = normalizeFormName(f.form_en || f.form);
  let costume = normalizeCostumeName(f.costume_en || f.costume);
  const costumeZh = String(f.costume_zh || "").trim();
  if (!costume && costumeZh) costume = normalizeCostumeName(costumeZh);
  // form 欄位被模型塞裝扮（如 form_en: "Holiday Hat"）→ 挪到裝扮
  if (!form && !costume) {
    const asCostume = normalizeCostumeName(f.form_en || f.form);
    if (asCostume && asCostume !== String(f.form_en || f.form || "").trim()) {
      costume = asCostume;
    }
  }
  // species 帶括號裝扮/形態（如 Wooper (Holiday Hat)）→ 拆出來
  const paren = species.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (paren) {
    const innerForm = normalizeFormName(paren[2]);
    const innerCostume = normalizeCostumeName(paren[2]);
    if (innerForm && !form) { form = innerForm; species = paren[1].trim(); }
    else if (innerCostume && innerCostume !== paren[2].trim() && !costume) {
      costume = innerCostume;
      species = paren[1].trim();
    }
  }
  for (const prefix of FORM_PREFIXES) {
    if (species.toLowerCase().startsWith(prefix.toLowerCase() + " ")) {
      if (!form) form = prefix;
      species = species.slice(prefix.length).trim();
    }
  }
  // species 以地區名開頭（Paldea Wooper）也要認，形態漏了屬性圖示會錯
  // （帕底亞烏波毒/地面 ☠️🌍，被當一般烏波變水/地面 💧🌍）
  const regionHead = species.match(/^(Paldea|Alola|Galar|Hisui)\s+(.+)$/i);
  if (regionHead) {
    if (!form) form = normalizeFormName(regionHead[1]);
    species = regionHead[2].trim();
  }
  // 信使鳥節慶裝扮是頭側小蝴蝶結；模型若誤寫 Holiday Wreath 要收斂回 Bow
  if (species.toLowerCase() === "delibird" && costume === "Holiday Wreath") {
    costume = "Bow";
  }
  const g = String(f.gender || "").trim().toLowerCase();
  const gender = g.includes("♂") || g === "male" || g === "m" ? "♂"
    : g.includes("♀") || g === "female" || g === "f" ? "♀"
    : g.includes("⚲") || g.includes("genderless") ? "⚲" : "";
  const w = String(f.weather || "").trim().toLowerCase();
  const weather = WEATHER_WORD[w] ? w
    : Object.keys(WEATHER_WORD).find((k) => WEATHER_WORD[k] === f.weather) || "";
  let iv = null;
  if (Array.isArray(f.iv) && f.iv.length === 3) {
    iv = f.iv.map(num);
    if (iv.some((v) => v == null)) iv = null;
  } else if (f.iv && typeof f.iv === "object") {
    iv = [num(f.iv.atk ?? f.iv.attack ?? f.iv.a),
          num(f.iv.def ?? f.iv.defense ?? f.iv.d),
          num(f.iv.sta ?? f.iv.stamina ?? f.iv.hp ?? f.iv.s)];
    if (iv.some((v) => v == null)) iv = null;
  }
  const pvp = (Array.isArray(f.pvp) ? f.pvp : []).map((p) => ({
    league: String(p.league || "").trim().toUpperCase(),
    rank: num(p.rank),
    species_en: String(p.species_en || p.evolution_en || "").trim(),
    evolution_en: String(p.evolution_en || "").trim(),
  })).filter((p) => p.league && p.rank != null);
  const size = normalizeSize(f.size || f.size_en || f.size_banner ||
    f.banner || f.size_text);
  return {
    species_en: species, form_en: form, costume_en: costume,
    gender, weather, size,
    cp: num(f.cp), level: num(f.level),
    iv_percent: num(f.iv_percent ?? f.ivPercent),
    iv, pvp,
  };
}

// 欄位 → 多行報怪文字，餵回既有 parseSpawnText（格式/署名/座標全沿用）
function synthesizePhotoReport(rawFields) {
  const f = normalizePhotoFields(rawFields);
  if (!f || !f.species_en) return null;
  const lines = [];
  let head = (f.form_en ? f.form_en + " " : "") + f.species_en;
  // 裝扮要用英文＋半形括號解析器才認得（Santa Hat → 聖誕帽）；
  // 中文裝扮全形括號會被當地名吃掉
  if (f.costume_en) head += " (" + f.costume_en + ")";
  lines.push(head);
  if (f.iv) {
    const pct = f.iv_percent != null ? f.iv_percent
      : Math.round((f.iv[0] + f.iv[1] + f.iv[2]) / 45 * 100);
    lines.push("IV" + pct + " (A" + f.iv[0] + "/D" + f.iv[1] +
               "/S" + f.iv[2] + ")");
  } else if (f.iv_percent != null) {
    lines.push("IV" + f.iv_percent);
  }
  if (f.cp != null) lines.push("CP " + f.cp);
  if (f.level != null) lines.push("Level " + f.level);
  const marks = [f.gender, WEATHER_WORD[f.weather] || ""]
    .filter(Boolean).join(" ");
  if (marks) lines.push(marks);
  // 體型餵回解析器既有格式：H/W 標記照原樣，XXL/XXS 用 Size: 行
  // （輸出 XXL/XXS；原圖沒尺 📏 不加）
  if (f.size) {
    lines.push(f.size.includes("/") ? f.size : "Size: " + f.size);
  }
  // PvP：覆蓋層逐列標籤不能跨聯盟摺疊。例：烏波 GL#1／土王 UL#1
  // 必須寫成「GL#1」＋「UL#1 as 土王」，不能寫成「GL#1 as 土王」
  // （土王 GL#1 不是這隻 IV100 體質）。每個聯盟只取排名最好的那列，
  // 同名次優先進化型（烏波 UL#1 與土王 UL#1 並存時寫 UL#1 as 土王）。
  const isEvo = (p) => {
    const name = p.evolution_en || p.species_en;
    return name && name.toLowerCase() !== f.species_en.toLowerCase()
      ? name : "";
  };
  const bestByLeague = new Map();
  for (const p of f.pvp) {
    const cur = bestByLeague.get(p.league);
    if (!cur || p.rank < cur.rank ||
        (p.rank === cur.rank && isEvo(p) && !isEvo(cur))) {
      bestByLeague.set(p.league, p);
    }
  }
  for (const p of bestByLeague.values()) {
    if (p.rank === 1 || (isEvo(p) && p.rank <= 100)) {
      lines.push(p.league + "#" + p.rank +
        (isEvo(p) ? " as " + isEvo(p) : ""));
    }
  }
  return lines.join("\n");
}

async function setPhotoPending(userId, report) {
  if (!userId) return;
  photoMemory.set(userId,
    { report, expiry: Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000 });
  if (redisConfig()) {
    try {
      await redisCmd(["SET", photoKey(userId), report,
                      "EX", String(PHOTO_PENDING_TTL_SECONDS)]);
    } catch (e) { /* 記憶體備援即可 */ }
  }
}
async function getPhotoPending(userId) {
  if (!userId) return null;
  const mem = photoMemory.get(userId);
  if (mem && mem.expiry > Date.now()) return mem.report;
  if (mem) photoMemory.delete(userId);
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GET", photoKey(userId)]);
      if (value) return String(value);
    } catch (e) { /* 查不到就當沒有 */ }
  }
  return null;
}
// 原子取走 pending report：兩個座標 webhook 同時到也只有一個能合併輸出
async function takePhotoPending(userId) {
  if (!userId) return null;
  const mem = photoMemory.get(userId);
  photoMemory.delete(userId);
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GETDEL", photoKey(userId)]);
      if (value) return String(value);
      if (mem && mem.expiry > Date.now()) return mem.report;
      return null;
    } catch (e) { /* GETDEL 不可用就退回記憶體/GET+DEL */ }
    try {
      const value = await redisCmd(["GET", photoKey(userId)]);
      if (value) {
        await redisCmd(["DEL", photoKey(userId)]).catch(() => {});
        return String(value);
      }
    } catch (e) {}
  }
  return mem && mem.expiry > Date.now() ? mem.report : null;
}
const normalizeCoord = (coord) => String(coord || "").replace(/\s+/g, "");
const photoConsumedKey = (userId) => "photo-consumed:" + userId;
async function markPhotoCoordConsumed(userId, coord) {
  if (!userId || !coord) return;
  photoCoordConsumed.set(userId, {
    coord: normalizeCoord(coord),
    expiry: Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000,
  });
  if (redisConfig()) {
    try {
      await redisCmd(["SET", photoConsumedKey(userId), normalizeCoord(coord),
                      "EX", String(PHOTO_PENDING_TTL_SECONDS)]);
    } catch (e) {}
  }
}
async function isPhotoCoordConsumed(userId, coord) {
  if (!userId || !coord) return false;
  const hit = photoCoordConsumed.get(userId);
  if (hit && hit.expiry > Date.now() &&
      hit.coord === normalizeCoord(coord)) return true;
  if (hit && hit.expiry <= Date.now()) photoCoordConsumed.delete(userId);
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GET", photoConsumedKey(userId)]);
      if (value && normalizeCoord(value) === normalizeCoord(coord)) {
        photoCoordConsumed.set(userId, {
          coord: normalizeCoord(coord),
          expiry: Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000,
        });
        return true;
      }
    } catch (e) {}
  }
  return false;
}
async function clearPhotoPending(userId) {
  if (!userId) return;
  photoMemory.delete(userId);
  if (redisConfig()) {
    try { await redisCmd(["DEL", photoKey(userId)]); } catch (e) {}
  }
}

// ---- 相片 claim 鎖（跨 webhook 合併相片＋座標，只輸出一次）----
// 相片 webhook 慢（下載/視覺/OCR），座標常是另一個 webhook 先處理完：
// 相片一進來、辨識前先在 Redis SET NX claim；座標 webhook 看到 claim
// 就先登記座標等待，不自己輸出；相片辨識完取走等待中的座標合併，
// 只轉一筆完整版。座標先到（相片還沒 claim）也先登記等待，
// 相片隨後 claim 並在辨識完合併，先後順序沒差。
const PHOTO_CLAIM_TTL_SECONDS = 180;
const photoClaimMemory = new Map(); // userId -> {token, expiry}
const photoCoordMemory = new Map(); // userId -> {coord, expiry} 等待合併的座標
const photoDoneMemory = new Map(); // userId -> {coord, status, expiry}
const photoClaimKey = (userId) => "photo-claim:" + userId;
const photoCoordKey = (userId) => "photo-coord:" + userId;
const photoDoneKey = (userId) => "photo-done:" + userId;

async function getPhotoClaim(userId) {
  if (!userId) return null;
  // Redis 為準：座標 webhook 在別台 instance 快取到舊 claim 時，
  // 相片那台釋放後這裡要看得到，不能拿記憶體舊值一直等
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GET", photoClaimKey(userId)]);
      if (!value) {
        photoClaimMemory.delete(userId);
        return null;
      }
      const claim = { token: String(value),
        expiry: Date.now() + PHOTO_CLAIM_TTL_SECONDS * 1000 };
      photoClaimMemory.set(userId, claim);
      return claim;
    } catch (e) { /* Redis 掛了退回記憶體 */ }
  }
  const mem = photoClaimMemory.get(userId);
  if (mem && mem.expiry > Date.now()) return mem;
  if (mem) photoClaimMemory.delete(userId);
  return null;
}
async function tryClaimPhoto(userId, token) {
  if (redisConfig()) {
    try {
      const result = await redisCmd(
        ["SET", photoClaimKey(userId), token, "NX",
         "EX", String(PHOTO_CLAIM_TTL_SECONDS)]);
      if (!result) return false; // 別的 webhook 已 claim
      photoClaimMemory.set(userId, {
        token, expiry: Date.now() + PHOTO_CLAIM_TTL_SECONDS * 1000 });
      return true;
    } catch (e) { /* Redis 掛了退回記憶體 claim */ }
  }
  const mem = photoClaimMemory.get(userId);
  if (mem && mem.expiry > Date.now() && mem.token !== token) return false;
  photoClaimMemory.set(userId, {
    token, expiry: Date.now() + PHOTO_CLAIM_TTL_SECONDS * 1000 });
  return true;
}
// 同一使用者同時兩張相片：等前一張處理完再 claim，逐張合併不串
async function acquirePhotoClaim(userId) {
  const token = crypto.randomUUID();
  const deadline = Date.now() + envMs("PHOTO_CLAIM_WAIT_MS", 55000);
  for (;;) {
    if (await tryClaimPhoto(userId, token)) return token;
    if (Date.now() >= deadline) return null; // 等太久照常處理，不卡死
    await sleep(envMs("PHOTO_COORD_POLL_MS", 250));
  }
}
async function releasePhotoClaim(userId, token) {
  if (!userId || !token) return;
  const mem = photoClaimMemory.get(userId);
  if (mem && mem.token === token) photoClaimMemory.delete(userId);
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GET", photoClaimKey(userId)]);
      if (value && String(value) === token) {
        await redisCmd(["DEL", photoClaimKey(userId)]);
      }
    } catch (e) {}
  }
}
async function setWaitingCoord(userId, coord) {
  if (!userId || !coord) return;
  photoCoordMemory.set(userId, {
    coord: String(coord).trim(),
    expiry: Date.now() + PHOTO_CLAIM_TTL_SECONDS * 1000,
  });
  if (redisConfig()) {
    try {
      await redisCmd(["SET", photoCoordKey(userId), String(coord).trim(),
                      "EX", String(PHOTO_CLAIM_TTL_SECONDS)]);
    } catch (e) {}
  }
}
async function takeWaitingCoord(userId) {
  if (!userId) return null;
  const mem = photoCoordMemory.get(userId);
  photoCoordMemory.delete(userId);
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GETDEL", photoCoordKey(userId)]);
      if (value) return String(value);
      if (mem && mem.expiry > Date.now()) return mem.coord;
      return null;
    } catch (e) {}
    try {
      const value = await redisCmd(["GET", photoCoordKey(userId)]);
      if (value) {
        await redisCmd(["DEL", photoCoordKey(userId)]).catch(() => {});
        return String(value);
      }
    } catch (e) {}
  }
  return mem && mem.expiry > Date.now() ? mem.coord : null;
}
async function clearWaitingCoord(userId, coord) {
  if (!userId) return;
  const mem = photoCoordMemory.get(userId);
  if (mem && (!coord || normalizeCoord(mem.coord) === normalizeCoord(coord))) {
    photoCoordMemory.delete(userId);
  }
  if (redisConfig()) {
    try {
      if (!coord) {
        await redisCmd(["DEL", photoCoordKey(userId)]);
      } else {
        const value = await redisCmd(["GET", photoCoordKey(userId)]);
        if (value && normalizeCoord(value) === normalizeCoord(coord)) {
          await redisCmd(["DEL", photoCoordKey(userId)]);
        }
      }
    } catch (e) {}
  }
}
async function setPhotoDone(userId, coord, status) {
  if (!userId) return;
  const done = { coord: normalizeCoord(coord), status: status || "merged" };
  photoDoneMemory.set(userId, {
    ...done, expiry: Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000 });
  if (redisConfig()) {
    try {
      await redisCmd(["SET", photoDoneKey(userId), JSON.stringify(done),
                      "EX", String(PHOTO_PENDING_TTL_SECONDS)]);
    } catch (e) {}
  }
}
async function getPhotoDone(userId) {
  if (!userId) return null;
  const mem = photoDoneMemory.get(userId);
  if (mem && mem.expiry > Date.now()) return mem;
  if (mem) photoDoneMemory.delete(userId);
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GET", photoDoneKey(userId)]);
      if (value) {
        const done = JSON.parse(value);
        photoDoneMemory.set(userId, {
          ...done,
          expiry: Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000 });
        return done;
      }
    } catch (e) {}
  }
  return null;
}
// 相片辨識完、輸出前等一下座標：座標 webhook 可能還在路上，
// 等到就合併只出一筆；等不到才出無座標版並記 pending 等後補
async function waitForWaitingCoord(userId) {
  const deadline = Date.now() + envMs("PHOTO_COORD_GRACE_MS", 1500);
  for (;;) {
    const coord = await takeWaitingCoord(userId);
    if (coord) return coord;
    if (Date.now() >= deadline) return null;
    await sleep(Math.min(envMs("PHOTO_COORD_POLL_MS", 250),
                         Math.max(0, deadline - Date.now())));
  }
}

// 新相片開始：清掉上一筆的 done/consumed 標記。使用者重貼同一張
// 相片＋同一組座標實測時，舊 consumed 會把座標 webhook 擋掉、
// 相片只能出無座標版（座標合併失敗主因）
async function clearPhotoDoneConsumed(userId) {
  if (!userId) return;
  photoDoneMemory.delete(userId);
  photoCoordConsumed.delete(userId);
  if (redisConfig()) {
    try {
      await redisCmd(["DEL", photoDoneKey(userId), photoConsumedKey(userId)]);
    } catch (e) {}
  }
}

async function handleImageEvent(event, opts) {
  const userId = event.source && event.source.userId;
  // 署名先平行抓，不要等辨識完才多打一趟 Redis
  const signaturePromise = userId
    ? getSavedSignature(userId).catch(() => null) : Promise.resolve(null);
  // 辨識前先 claim：座標 webhook 在辨識期間到達時會登記等待合併，
  // 不會自己先轉一筆、相片再轉一筆重複兩次
  const claimToken = userId ? await acquirePhotoClaim(userId) : null;
  if (claimToken) await clearPhotoDoneConsumed(userId);
  try {
    let fields = null;
    let usedVision = false;
    try {
      const { buf, mime } = opts && opts.image
        ? opts.image : await downloadLineImage(event.message);
      if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
        try {
          fields = await visionExtract(buf, mime);
          usedVision = Boolean(fields && fields.species_en);
        } catch (e) {
          console.error("vision extract failed, OCR fallback:", e && e.message);
        }
      }
      if (!usedVision) {
        const text = opts && opts.ocrText != null
          ? opts.ocrText : await ocrImage(buf);
        fields = extractPhotoFields(text);
      }
    } catch (e) {
      console.error("photo download/OCR failed:", e && e.message);
    }
    const report = synthesizePhotoReport(fields);
    if (!report) {
      // 等待中的座標一起結案，座標 webhook 不再另外輸出
      const waiting = userId ? await takeWaitingCoord(userId) : null;
      await replyOrPush(event, textReply(PHOTO_FAIL), opts);
      if (waiting) await setPhotoDone(userId, waiting, "failed");
      return;
    }
    const signature = await signaturePromise;
    // 座標來源：同批事件 opts.coord，或座標 webhook 先登記等待的座標
    // （相片慢、座標先到／座標先貼、相片後到都合併，只轉一次完整版）
    let coord = opts && opts.coord ? String(opts.coord).trim() : "";
    if (coord && userId) await clearWaitingCoord(userId, coord);
    if (!coord && userId) coord = (await waitForWaitingCoord(userId)) || "";
    const { texts, mismatched, borderRescueNote } = await parseSpawnText(
      coord ? report + "\n" + coord : report,
      event.timestamp || Date.now(), signature || DEFAULT_SIGNATURE);
    if (!texts.length) {
      await replyOrPush(event, textReply(PHOTO_FAIL), opts);
      if (coord) await setPhotoDone(userId, coord, "failed");
      return;
    }
    const note = coord
      ? (usedVision ? null : PHOTO_OCR_NOTE_WITH_COORD)
      : (usedVision ? PHOTO_VISION_NOTE : PHOTO_OCR_NOTE);
    await sendSpawnMessages(event, texts, mismatched, note, opts,
                            borderRescueNote);
    if (coord) {
      await clearPhotoPending(userId);
      await markPhotoCoordConsumed(userId, coord);
      // done 標記在釋放 claim 前寫好，等待中的座標 webhook 看到就收工
      await setPhotoDone(userId, coord, "merged");
    } else {
      // 回覆成功才記 pending（replyOnly 偽造 payload 改不了狀態）；
      // claim 釋放前先寫 pending，座標 webhook 才接得到後補流程
      await setPhotoPending(userId, report);
    }
    logParse(userId, (coord ? "[photo+coord] " : "[photo] ") + report, texts);
  } finally {
    await releasePhotoClaim(userId, claimToken);
  }
}

// 只貼一組座標：
// - 相片處理中（claim 存在）：登記座標等待相片合併，自己不輸出
// - 相片已出無座標版（pending report）：取走 pending 合併輸出完整版
// - 座標先到、相片還沒 claim：先登記等待，相片隨後合併；
//   等不到相片 claim 才回 false 走一般流程（使用說明），
//   登記的座標保留一陣子，慢到的相片仍可合併
// 回傳 true=已處理（已輸出或已登記等待），false=交回一般流程
async function handleCoordOnlyEvent(event, opts, coord) {
  const userId = event.source && event.source.userId;
  if (!userId) return false;
  // 不可因舊 consumed/done 直接 return：重貼同一組座標配新相片時，
  // 座標要先登記等待，新相片 claim 後合併；真的只是重送舊座標、
  // 等不到新相片/pending，才在 orphan 窗口後靜默收工不重複輸出
  await setWaitingCoord(userId, coord);
  const started = Date.now();
  const orphanWaitMs = envMs("PHOTO_COORD_ORPHAN_WAIT_MS", 15000);
  const totalWaitMs = envMs("PHOTO_COORD_WAIT_MS", 55000);
  const pollMs = envMs("PHOTO_COORD_POLL_MS", 250);
  let sawClaim = false;
  let claimGoneSince = null;
  for (;;) {
    const claim = await getPhotoClaim(userId);
    if (claim) {
      // 相片處理中：座標已登記等待合併，這裡不輸出、只等 claim 結束
      sawClaim = true;
      claimGoneSince = null;
    } else {
      const pendingReport = await getPhotoPending(userId);
      if (pendingReport) {
        const taken = await takePhotoPending(userId);
        if (taken) {
          const signature = await getSavedSignature(userId);
          const { texts, mismatched, borderRescueNote } =
            await parseSpawnText(
              taken + "\n" + coord,
              event.timestamp || Date.now(),
              signature || DEFAULT_SIGNATURE);
          await sendSpawnMessages(event, texts, mismatched, null, opts,
                                  borderRescueNote);
          await clearWaitingCoord(userId, coord);
          await markPhotoCoordConsumed(userId, coord);
          await setPhotoDone(userId, coord, "merged");
          if (texts.length) logParse(userId, "[photo+coord] " + coord, texts);
          return true;
        }
        // pending 被別的座標 webhook 取走：等它寫 done/consumed
      }
      const alreadyDone =
        (await isPhotoCoordConsumed(userId, coord)) ||
        await (async () => {
          const done = await getPhotoDone(userId);
          return Boolean(done && done.coord === normalizeCoord(coord));
        })();
      if (sawClaim) {
        // 相片已結束：合併成功會有 done/consumed；給一點時間寫入，
        // 逾時就收工不另外輸出（相片那筆就是唯一輸出）
        if (claimGoneSince == null) claimGoneSince = Date.now();
        if (Date.now() - claimGoneSince >=
            envMs("PHOTO_COORD_SETTLE_MS", 1500)) {
          await clearWaitingCoord(userId, coord);
          return true;
        }
      } else if (Date.now() - started >= orphanWaitMs) {
        if (alreadyDone) {
          // 只是重送已補過的座標、沒有新相片：靜默不重複輸出
          await clearWaitingCoord(userId, coord);
          return true;
        }
        return false; // 等不到相片：交回一般流程，座標登記保留
      }
    }
    if (Date.now() - started >= totalWaitMs) {
      // 相片還在處理：座標已登記，相片辨識完會合併，這裡不另外輸出
      return true;
    }
    await sleep(pollMs);
  }
}

async function handleEvent(event, opts) {
  opts = opts || {};
  if (!event || !event.replyToken) return;
  if (event.type === "follow") {
    await replyOrPush(event, textReply(USAGE), opts);
    return;
  }
  if (event.type !== "message" || !event.message) return;
  if (event.message.type === "image") {
    await handleImageEvent(event, opts);
    return;
  }
  // 座標已跟相片合併處理時，單獨座標事件不再重複輸出
  if (opts.coord && event.message.type === "text" &&
      COORD_ONLY_RE.test(String(event.message.text || "").trim())) {
    return;
  }
  if (event.message.type !== "text") return;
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

  // 相片＋座標：只貼一組座標 → 相片處理中就登記等待合併（只出一筆），
  // 相片已出無座標版就補完整版，座標先到就等相片 claim 後合併
  if (userId && COORD_ONLY_RE.test(raw)) {
    if (await handleCoordOnlyEvent(event, opts, raw)) return;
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

// 事件去重：LINE 重送（redelivery）同一 webhookEventId／message id
// 不可重複輸出。記憶體＋Redis SET NX（trusted 才寫 Redis，
// replyOnly 偽造 payload 不改狀態）；處理失敗釋放讓重送能補。
const processedEvents = new Map(); // key -> expiry
function eventDedupeKey(event) {
  if (!event) return null;
  if (event.webhookEventId) return "evt:" + event.webhookEventId;
  const id = event.message && event.message.id;
  if (id && event.replyToken) return "msg:" + id + ":" + event.replyToken;
  return null;
}
async function claimEvent(event, replyOnly) {
  const key = eventDedupeKey(event);
  if (!key) return { key: null, duplicate: false };
  const expiry = processedEvents.get(key);
  if (expiry && expiry > Date.now()) return { key, duplicate: true };
  processedEvents.set(key, Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000);
  if (!replyOnly && redisConfig()) {
    try {
      const result = await redisCmd(
        ["SET", key, "1", "NX", "EX", String(PHOTO_PENDING_TTL_SECONDS)]);
      if (!result) return { key, duplicate: true };
    } catch (e) { /* Redis 掛了靠記憶體去重 */ }
  }
  return { key, duplicate: false };
}
async function releaseEvent(key) {
  if (!key) return;
  processedEvents.delete(key);
  if (redisConfig()) {
    try { await redisCmd(["DEL", key]); } catch (e) {}
  }
}
const COORD_ONLY_RE = /^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/;
function isCoordTextEvent(event) {
  return Boolean(event && event.type === "message" && event.message &&
    event.message.type === "text" &&
    COORD_ONLY_RE.test(String(event.message.text || "").trim()));
}
function isImageEvent(event) {
  return Boolean(event && event.type === "message" && event.message &&
    event.message.type === "image");
}
function sameUser(a, b) {
  const ua = a && a.source && a.source.userId;
  const ub = b && b.source && b.source.userId;
  return Boolean(ua && ub && ua === ub);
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
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    // 相片＋座標同批到達（先後皆可）：合併成一次完整版輸出，
    // 不要相片轉一次、座標補一次重複兩筆
    let pairedCoord = null;
    let pairedEvent = null;
    const next = events[i + 1];
    if (next && sameUser(event, next) &&
        ((isImageEvent(event) && isCoordTextEvent(next)) ||
         (isCoordTextEvent(event) && isImageEvent(next)))) {
      pairedEvent = next;
      pairedCoord = isCoordTextEvent(event)
        ? String(event.message.text).trim()
        : String(next.message.text).trim();
    }
    const claim = await claimEvent(event, replyOnly);
    const pairedClaim = pairedEvent
      ? await claimEvent(pairedEvent, replyOnly) : null;
    if (claim.duplicate || (pairedClaim && pairedClaim.duplicate)) {
      console.log("[webhook] duplicate event skipped");
      if (pairedEvent) i++;
      continue;
    }
    try {
      if (pairedEvent) {
        const imageEvent = isImageEvent(event) ? event : pairedEvent;
        await handleEvent(imageEvent, { replyOnly, coord: pairedCoord });
        i++;
      } else {
        await handleEvent(event, { replyOnly });
      }
    } catch (e) {
      console.error("handleEvent failed:", e);
      await releaseEvent(claim.key);
      if (pairedClaim) await releaseEvent(pairedClaim.key);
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
  extractPhotoFields,
  normalizePhotoFields,
  synthesizePhotoReport,
  visionExtract,
  claimEvent,
  processedEvents,
  photoCoordConsumed,
  handleImageEvent,
  handleCoordOnlyEvent,
  acquirePhotoClaim,
  releasePhotoClaim,
  getPhotoClaim,
  setWaitingCoord,
  takeWaitingCoord,
  photoClaimMemory,
  photoCoordMemory,
  photoDoneMemory,
  downloadLineImage,
  normalizeCostumeName,
  normalizeSize,
  normalizeFormName,
  VISION_PROMPT,
  KNOWN_COSTUMES,
  COSTUME_CATALOG,
  clearPhotoDoneConsumed,
  photoMemory,
  PHOTO_OCR_NOTE,
  PHOTO_FAIL,
};
