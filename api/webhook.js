// LINE 機器人 webhook：貼報怪 → 回解析好的文字（每隻一則）
// 環境變數（在 Vercel 設定，勿寫進程式碼）：
//   LINE_CHANNEL_SECRET        Messaging API channel secret（驗證簽名）
//   LINE_CHANNEL_ACCESS_TOKEN  Messaging API channel access token（回覆訊息）
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
//     每位使用者自訂署名儲存（Upstash Redis REST）；
//     也接受 Vercel KV 的 KV_REST_API_URL / KV_REST_API_TOKEN。
//     未設定時署名登記不可用，解析一律用預設署名。
"use strict";

const crypto = require("crypto");
const parser = require("../lib/parser.js");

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
  "署名登記暫時無法使用，先用預設署名解析。\n預設署名：\n" + DEFAULT_SIGNATURE;
const PENDING_TTL_SECONDS = 600; // 等待輸入署名 10 分鐘
const MAX_SIGNATURE_LENGTH = 500;
const LINE_REPLY_URL = "https://api.line.me/v2/bot/message/reply";
const LINE_PUSH_URL = "https://api.line.me/v2/bot/message/push";
// 反查時間預算：reply token 約 60 秒失效、Vercel maxDuration 60 秒，
// 貼很多隻時逐筆反查會拖爆兩者 → 平行反查＋快取＋總預算，逾時就先回覆
const GEO_BUDGET_MS = 20000; // 反查總預算，超過就用已拿到的結果回覆
const GEO_PER_REQUEST_MS = 3000; // 單筆反查逾時
const GEO_CONCURRENCY = 4; // 平行反查數（快取命中不打 Nominatim）
const GEO_CACHE_TTL_SECONDS = 30 * 24 * 3600;
const geoMemoryCache = new Map(); // warm lambda 內快取，key=lat,lon(5dp)

// Nominatim 使用政策要求可識別的 User-Agent；解析核心的 fetch 沒帶，這裡補上
if (typeof fetch !== "undefined" && !global.__lineBotFetchWrapped) {
  const originalFetch = global.fetch;
  global.__lineBotFetchWrapped = true;
  global.fetch = function (url, opts) {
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

// Vercel：關閉自動 body 解析，簽名驗證需要原始 body
module.exports.config = { api: { bodyParser: false } };

function verifySignature(rawBody, signature, secret) {
  if (!secret || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("base64");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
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

// Vercel Node functions 不吃 Next.js 的 bodyParser:false，req.body 常已被
// 解析成 object；重新 JSON.stringify 與 LINE 原始 bytes 可能不同
// （emoji/中文被 \uXXXX 跳脫、<>& 跳脫、空白、斜線跳脫），簽名就對不上 → 401。
// 對策：能讀原始 stream 就讀；body 已解析時，逐一試多種序列化候選，
// 任一 HMAC 相符即通過（仍需知道 channel secret 才能偽造，安全性不變）。
function escapeNonAsciiJson(s, upper) {
  return s.replace(/[\u0080-\uffff]/g, (ch) => {
    const hex = ch.charCodeAt(0).toString(16).padStart(4, "0");
    return "\\u" + (upper ? hex.toUpperCase() : hex);
  });
}
function escapeHtmlJson(s, upper, gsonSafe) {
  const esc = (hex) => "\\u" + (upper ? hex.toUpperCase() : hex);
  let out = s.replace(/</g, esc("003c")).replace(/>/g, esc("003e"))
    .replace(/&/g, esc("0026"));
  // Gson html-safe 另跳脫 = 與 '
  if (gsonSafe) {
    out = out.replace(/=/g, esc("003d")).replace(/'/g, esc("0027"));
  }
  return out;
}
function jsonCandidates(obj) {
  const base = JSON.stringify(obj);
  // 各序列化器跳脫方式是組合的（unicode 大/小寫 hex、<>&[=']、斜線、
  // 空白、結尾換行），逐一組合試；如 Avalugg 怪訊同時有國旗 emoji、
  // <:IV:…> 的 <> 與招式 /，只試單一跳脫會漏掉組合 → 401 沒解析。
  // 候選去重後通常遠少於組合上限，HMAC 成本可忽略。
  const unicodeModes = [
    ["", (s) => s],
    ["unicode", (s) => escapeNonAsciiJson(s, false)],
    ["unicodeUpper", (s) => escapeNonAsciiJson(s, true)],
  ];
  const htmlModes = [
    ["", (s) => s],
    ["html", (s) => escapeHtmlJson(s, false, false)],
    ["htmlUpper", (s) => escapeHtmlJson(s, true, false)],
    ["gson", (s) => escapeHtmlJson(s, false, true)],
    ["gsonUpper", (s) => escapeHtmlJson(s, true, true)],
  ];
  const seen = new Set();
  const out = [];
  for (const [uName, uFn] of unicodeModes) {
    for (const [hName, hFn] of htmlModes) {
      for (const slash of [false, true]) {
        for (const spaced of [false, true]) {
          let s = hFn(uFn(base));
          if (slash) s = s.replace(/\//g, "\\/");
          // 部分序列化器在 : 與 , 後加空白
          if (spaced) s = s.replace(/":/g, '": ').replace(/,"/g, ', "');
          const name = [uName, hName, slash ? "slash" : "",
            spaced ? "spaced" : ""].filter(Boolean).join("+") || "stringify";
          for (const [suffix, str] of [["", s], ["+newline", s + "\n"]]) {
            if (seen.has(str)) continue;
            seen.add(str);
            out.push({ name: name + suffix, buf: Buffer.from(str, "utf8") });
          }
        }
      }
    }
  }
  return out;
}

async function readBodyCandidates(req) {
  if (Buffer.isBuffer(req.body)) {
    return { path: "buffer", candidates: [{ name: "buffer", buf: req.body }] };
  }
  if (typeof req.body === "string" && req.body) {
    return {
      path: "string",
      candidates: [{ name: "string", buf: Buffer.from(req.body, "utf8") }],
    };
  }
  if (req.body && typeof req.body === "object") {
    return {
      path: "parsed-object",
      payload: req.body,
      candidates: jsonCandidates(req.body),
    };
  }
  // 無預解析 body：讀原始 stream（真正的 raw bytes）
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return { path: "stream", candidates: [{ name: "stream", buf: Buffer.concat(chunks) }] };
}

async function readRawBody(req) {
  const { candidates } = await readBodyCandidates(req);
  return candidates[0].buf;
}

// 是否需要座標反查：反查只用於多筆配對驗證與無地名時補地名。
// 每隻怪自己區塊裡剛好一組座標、且原文都有地名時，配對是結構性的、
// 顯示地名照原文、時區用座標本地 tz-lookup 算 → 完全不用反查（貼很多隻最常見）。
const US_STATE_NAMES = new Set(
  ("Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|" +
   "Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|" +
   "Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|" +
   "Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|" +
   "North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|" +
   "South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|" +
   "Wisconsin|Wyoming|District of Columbia").split("|")
);
function hasDisplayPlace(spawn) {
  const city = String(spawn.city || "").trim();
  if (!city) return false; // 暴力攻無地名，要反查補
  if (/[\u4e00-\u9fff]/.test(city)) return false; // 中文地名靠反查補英文
  const segs = city.split(",").map((x) => x.trim()).filter(Boolean);
  if (segs.length === 1 && US_STATE_NAMES.has(segs[0])) return false; // 只寫州名
  return true;
}
function needsGeocode(spawns, coords) {
  if (!coords.length) return false;
  const structural =
    coords.length === spawns.length &&
    coords.every((co, i) => co.block === i);
  if (structural && spawns.every(hasDisplayPlace)) {
    // 結構配對免反查（多隻快速回覆），但座標明顯不在原文國家附近時
    // 仍要反查核對，避免國家矛盾的座標被硬配（與網頁版一致不硬配）；
    // 大國/海外領地距離較遠，門檻放寬，超過只是多打一次反查、不影響正確性
    const suspicious = spawns.some((sp, i) => {
      const c =
        sp.countryCode && parser.countryCentroid[sp.countryCode];
      return c && parser.distKm(coords[i].lat, coords[i].lon, c[0], c[1]) > 3000;
    });
    if (!suspicious) return false;
  }
  return true;
}

const geoKey = (co) => co.lat.toFixed(5) + "," + co.lon.toFixed(5);

async function geocodeCoords(uniq, opts) {
  const budgetMs = opts.budgetMs != null ? opts.budgetMs : GEO_BUDGET_MS;
  const perRequestMs =
    opts.perRequestMs != null ? opts.perRequestMs : GEO_PER_REQUEST_MS;
  const concurrency = opts.concurrency || GEO_CONCURRENCY;
  const deadline = Date.now() + budgetMs;

  // 快取：先記憶體，再 Redis（geo:lat,lon）；命中就不用打 Nominatim
  const pending = [];
  await Promise.all(
    uniq.map(async (co) => {
      const key = geoKey(co);
      if (geoMemoryCache.has(key)) {
        co.geo = JSON.parse(JSON.stringify(geoMemoryCache.get(key)));
        return;
      }
      if (redisConfig()) {
        try {
          const cached = await redisCmd(["GET", "geo:" + key]);
          if (cached) {
            co.geo = JSON.parse(cached);
            geoMemoryCache.set(key, co.geo);
            return;
          }
        } catch (e) {
          /* 快取讀不到就照常反查 */
        }
      }
      pending.push(co);
    })
  );

  // 平行反查（取代逐筆＋1.1 秒間隔）；總預算到就停，沒查到的 geo=null，
  // assignCoords 對無 geo 座標照結構/順序配對，不會擋住回覆
  let next = 0;
  async function worker() {
    while (next < pending.length) {
      const co = pending[next++];
      const remain = deadline - Date.now();
      if (remain <= 0) {
        co.geo = null;
        continue;
      }
      const timeoutMs = Math.min(perRequestMs, remain);
      try {
        co.geo = await Promise.race([
          parser.reverseGeocode(co),
          new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs)),
        ]);
      } catch (e) {
        co.geo = null;
      }
      if (co.geo) {
        geoMemoryCache.set(geoKey(co), co.geo);
        if (redisConfig()) {
          // 寫快取不擋回覆
          redisCmd([
            "SET", "geo:" + geoKey(co), JSON.stringify(co.geo),
            "EX", String(GEO_CACHE_TTL_SECONDS),
          ]).catch(() => {});
        }
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, pending.length) }, worker)
  );
}

// 與網頁解析器 doParse 相同流程：解析 → 座標反查（只配對/驗證國旗時區）
// → assignCoords（對不上不硬配）→ reconcileSpawnGeo → formatSpawn
async function parseSpawnText(raw, now, signature, opts) {
  opts = opts || {};
  const parsed = parser.parseAll(raw, now || Date.now());
  // 讀不到寶可夢名稱的段落（sp 為 null）不算報怪，避免閒聊也回一筆假解析
  const spawns = parsed.spawns.filter((s) => s.sp);
  const coords = parsed.coords;
  if (!spawns.length) return { texts: [], mismatched: [] };

  if (typeof fetch !== "undefined" && needsGeocode(spawns, coords)) {
    const uniq = [];
    const seen = {};
    coords.forEach((co) => {
      const key = geoKey(co);
      if (!seen[key]) {
        seen[key] = co;
        uniq.push(co);
      }
    });
    try {
      await geocodeCoords(uniq, opts);
    } catch (e) {
      console.error("geocode failed, reply without geo:", e);
      uniq.forEach((co) => { if (co.geo === undefined) co.geo = null; });
    }
    coords.forEach((co) => {
      co.geo = seen[geoKey(co)].geo || null;
    });
  }

  const mismatched = parser.assignCoords(spawns, coords) || [];
  spawns.forEach((s) => parser.reconcileSpawnGeo(s));
  const texts = spawns.map((s) =>
    parser.formatSpawn(s, signature || DEFAULT_SIGNATURE)
  );
  return { texts, mismatched };
}

function mismatchNote(mismatched) {
  if (!mismatched || !mismatched.length) return null;
  return (
    "有 " + mismatched.length +
    " 組座標跟地名／國家對不起來，沒有硬配：" +
    mismatched.map((co) => co.lat.toFixed(5) + "," + co.lon.toFixed(5)).join("；")
  );
}

// 每批最多 5 則（LINE reply/push 上限）：第一批用 reply，之後用 push 補送，
// 貼再多隻都全部送出，不再只回前 5 隻
function buildMessageBatches(texts, mismatched, prefixNote) {
  if (!texts.length) {
    const msgs = prefixNote
      ? [{ type: "text", text: prefixNote }, { type: "text", text: USAGE }]
      : [{ type: "text", text: USAGE }];
    return [msgs];
  }
  const all = prefixNote ? [prefixNote].concat(texts) : texts;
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

// reply token 失效（處理太久）就改 push，確保一定有回覆，不再靜默沒回
async function replyOrPush(event, messages) {
  try {
    await replyToLine(event.replyToken, messages);
  } catch (e) {
    const userId = event.source && event.source.userId;
    if (!userId) throw e;
    console.error("reply failed, falling back to push:", e);
    await pushToLine(userId, messages);
  }
}

async function sendSpawnMessages(event, texts, mismatched, prefixNote) {
  const batches = buildMessageBatches(texts, mismatched, prefixNote);
  const userId = event.source && event.source.userId;
  if (!userId && batches.length > 1) {
    // 拿不到 userId 就無法 push 補送，至少回前 5 則並註明
    const first = batches[0];
    const rest = texts.length + (prefixNote ? 1 : 0) - MAX_MESSAGES_PER_REPLY;
    first[first.length - 1].text +=
      "\n\n還有 " + rest + " 筆未顯示，請分批貼上。";
    await replyOrPush(event, first);
    return;
  }
  let startBatch = 0;
  try {
    await replyOrPush(event, batches[0]);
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

async function handleEvent(event) {
  if (!event || !event.replyToken) return;
  if (event.type === "follow") {
    await replyOrPush(event, textReply(USAGE));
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
      await replyOrPush(event, textReply(STORAGE_UNAVAILABLE));
      return;
    }
    // 就算 Redis 未設定/寫失敗，記憶體 pending 也能接下一則
    await setPending(userId);
    await replyOrPush(
      event,
      textReply(
        "請輸入你的署名（可多行，開頭空格會保留）：\n" +
          "下一則訊息就會存成你的署名，之後解析自動套用。\n" +
          "10 分鐘內有效；不想登記打「取消」。"
      )
    );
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
            ? "你目前的署名：\n" + saved
            : "你還沒登記署名，目前用預設署名：\n" + DEFAULT_SIGNATURE
        )
      );
    } catch (e) {
      console.error("[sig] show failed:", maskUserId(userId), e && e.message);
      await replyOrPush(event, textReply(STORAGE_UNAVAILABLE));
    }
    return;
  }
  if (raw === "清除署名") {
    try {
      signatureMemory.delete(userId);
      pendingMemory.delete(userId);
      if (redisConfig()) {
        await redisCmd(["DEL", sigKey(userId), pendingKey(userId)]);
      }
      logSig("cleared", userId);
      await replyOrPush(
        event,
        textReply("已清除你的署名，改回預設署名：\n" + DEFAULT_SIGNATURE)
      );
    } catch (e) {
      console.error("[sig] clear failed:", maskUserId(userId), e && e.message);
      await replyOrPush(
        event,
        textReply("清除署名失敗，請再試一次，或打「我的署名」查看。")
      );
    }
    return;
  }
  if (raw === "說明" || raw.toLowerCase() === "help") {
    await replyOrPush(event, textReply(USAGE));
    return;
  }

  // 等待輸入署名中：這一則存為署名（「取消」除外；怪訊除外，見下）
  let prefixNote = null;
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
          await clearPending(userId);
          await replyOrPush(event, textReply("已取消登記署名。"));
          return;
        }
        if (looksLikeSpawnReport(rawText)) {
          // 誤貼怪訊：不存署名、取消 pending，往下照常解析這筆怪
          await clearPending(userId);
          logSig("pending-spawn-guard", userId, { len: raw.length });
          prefixNote = "署名登記已取消（偵測到怪訊）";
        } else {
        const signature = normalizeSignature(rawText);
        if (!signature) {
          await replyOrPush(
            event,
            textReply("署名是空的，請再輸入一次，或打「取消」。")
          );
          return;
        }
        if (signature.length > MAX_SIGNATURE_LENGTH) {
          await replyOrPush(
            event,
            textReply("署名太長了，請縮短後再輸入一次，或打「取消」。")
          );
          return;
        }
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
        await replyOrPush(
          event,
          textReply("署名登記成功\n" + signature)
        );
        return;
        }
      } catch (e) {
        if (!prefixNote) {
          console.error("[sig] pending-save failed:",
            maskUserId(userId), e && e.message);
          try {
            await replyOrPush(
              event,
              textReply("署名登記失敗，請再打一次「署名」重新登記。")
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
    const { texts, mismatched } = await parseSpawnText(
      raw,
      event.timestamp || Date.now(),
      signature || DEFAULT_SIGNATURE
    );
    await sendSpawnMessages(event, texts, mismatched, prefixNote);
  } catch (e) {
    console.error("parse/send failed:", e);
    await replyOrPush(
      event,
      prefixNote
        ? [{ type: "text", text: prefixNote }, { type: "text", text: USAGE }]
        : textReply(USAGE)
    );
  }
}

async function handler(req, res) {
  if (req.method === "GET") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("ok");
    return;
  }
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end("method not allowed");
    return;
  }

  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret) {
    console.error("LINE_CHANNEL_SECRET not set");
    res.statusCode = 500;
    res.end("server not configured");
    return;
  }

  const bodyInfo = await readBodyCandidates(req);
  const signature =
    req.headers && (req.headers["x-line-signature"] || req.headers["X-Line-Signature"]);
  const matched = bodyInfo.candidates.find((c) =>
    verifySignature(c.buf, signature, secret));
  console.log("[webhook] body path=" + bodyInfo.path,
    "candidates=" + bodyInfo.candidates.length,
    "matched=" + (matched ? matched.name : "none"),
    "bytes=" + (bodyInfo.candidates[0] ? bodyInfo.candidates[0].buf.length : 0));
  if (!matched) {
    res.statusCode = 401;
    res.end("invalid signature");
    return;
  }

  let payload = bodyInfo.payload;
  try {
    if (!payload) payload = JSON.parse(matched.buf.toString("utf8"));
  } catch (e) {
    res.statusCode = 400;
    res.end("invalid json");
    return;
  }

  // 先處理完再回 200：serverless 回應後可能被凍結，先回應會讓 reply 送不出去
  const events = Array.isArray(payload.events) ? payload.events : [];
  for (const event of events) {
    try {
      await handleEvent(event);
    } catch (e) {
      console.error("handleEvent failed:", e);
    }
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ ok: true }));
}

module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
// 供本機測試
module.exports._test = {
  verifySignature,
  readBodyCandidates,
  jsonCandidates,
  parseSpawnText,
  buildReplyMessages,
  buildMessageBatches,
  needsGeocode,
  geocodeCoords,
  sendSpawnMessages,
  geoMemoryCache,
  pendingMemory,
  signatureMemory,
  handleEvent,
  normalizeSignature,
  looksLikeSpawnReport,
  redisConfig,
  DEFAULT_SIGNATURE,
  USAGE,
  STORAGE_UNAVAILABLE,
};
