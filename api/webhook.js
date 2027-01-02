// LINE 機器人 webhook：貼報怪 → 回解析好的文字（每隻一則）
// 環境變數（在 Vercel 設定，勿寫進程式碼）：
//   LINE_CHANNEL_SECRET        第一隻 Messaging API channel secret（驗證簽名）
//   LINE_CHANNEL_ACCESS_TOKEN  第一隻 channel access token（回覆訊息）
//   LINE_CHANNEL_SECRET_2      第二隻 channel secret（驗證簽名）
//   LINE_CHANNEL_ID_2          第二隻 Messaging API channel ID
//     （與 secret 自動換短期 access token；2027-01-02 env token
//     401 例。未設定或換發失敗時 fallback 下方 env token）
//   LINE_CHANNEL_ACCESS_TOKEN_2 第二隻 channel access token（fallback）
//     （超過 5 則的後續批次自動 push；兩隻規定／解析完全相同）
//   LINE_DESTINATION / LINE_DESTINATION_2（選填）
//     各機器人 destination（bot userId），簽名候選全不中時辨認來源
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
//     每位使用者自訂署名儲存（Upstash Redis REST）；
//     也接受 Vercel KV 的 KV_REST_API_URL / KV_REST_API_TOKEN。
//     未設定時署名登記不可用，解析一律用預設署名。
// Vercel Node runtime（Edge 出口 IP 被 LINE API 擋，reply 會 400
// Invalid proxied address，故不用 Edge）。
// 直接讀 LINE 原始 request stream bytes 驗 HMAC，再由原始 bytes
// parse JSON。不可先碰 req.body：Vercel Node 的 req.body 是 lazy
// getter，一碰就預解析成 object、原始 bytes 遺失（2027-01-02
// path=parsed-object candidates=72 matched=none、reply-only 後
// Invalid reply token 無回應例；export const config bodyParser
// 是 Next.js 慣例，standalone Vercel function 不保證生效，留作
// 無害宣告）。stream 讀不到時才用擴充序列化候選（unicode 跳脫
// 範圍／html／slash／控制字元／分隔符組合）fallback；候選全不中
// 但 payload 有 destination 時仍只用 reply 證明真實性，reply
// 失敗絕不 push。
import crypto from "node:crypto";
import parser from "../lib/parser.cjs";

// Vercel：不要預解析 body，handler 自己讀原始 bytes 驗 LINE 簽名
export const config = { api: { bodyParser: false } };

const SIGNATURE_WORD = "फ़्रॉम";
const SIGNATURE_PREFIX = SIGNATURE_WORD + "："; // 全形冒號
// 第二隻機器人希臘文版（2027-01-02 使用者定案）：物種／進化／PvP
// 音譯、剩餘時間、署名前綴改希臘文，第一隻天城文完全不變。
// 兩隻解析規則相同，只差輸出文字系統。
const SIGNATURE_WORD_EL = "Από";
const SIGNATURE_PREFIX_EL = SIGNATURE_WORD_EL + "：";
function scriptOf(opts) {
  return opts && (opts.script === "el" || opts.channelId === 2)
    ? "el" : undefined;
}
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
  "・打「說明」看這個說明\n" +
  "・一次貼多隻會自動一隻一則全部送完";
const STORAGE_UNAVAILABLE =
  "署名登記暫時無法使用，先用預設署名解析。\n預設署名：\n" +
  formatSignature(DEFAULT_SIGNATURE);
function storageUnavailable(opts) {
  return "署名登記暫時無法使用，先用預設署名解析。\n預設署名：\n" +
    formatSignature(DEFAULT_SIGNATURE, scriptOf(opts));
}
const PENDING_TTL_SECONDS = 600; // 等待輸入署名 10 分鐘
const MAX_SIGNATURE_LENGTH = 500;
const LINE_REPLY_URL = "https://api.line.me/v2/bot/message/reply";
const LINE_PUSH_URL = "https://api.line.me/v2/bot/message/push";
// 反查時間預算：reply token 約 60 秒失效，
// 貼很多隻時逐筆反查會拖爆 → 平行反查＋快取＋總預算，逾時就先回覆
const GEO_BUDGET_MS = 20000; // 反查基礎預算（有地名批次不放大）
const GEO_MAX_BUDGET_MS = 45000; // 無地名大批次放大上限，reply token 60 秒內
const GEO_PER_REQUEST_MS = 3000; // 有地名單筆反查逾時
const GEO_CONCURRENCY = 4; // 平行反查數（快取命中不打 Nominatim）
// 暴力攻X 快查：8 路平行、總等待上限 5 秒，查到補國旗地名、
// 查不到直接出（不進備援／節流恢復輪次），要快狠準。
const GEO_POLYGONX_BUDGET_MS = 7000;
const GEO_POLYGONX_CONCURRENCY = 4;
// Nominatim 公開服務上限 1 request/秒：首查平行快速不節流，
// 只有首查失敗的無地名座標進恢復輪次時，Nominatim 重試才用
// 這個啟動間隔（2027-01-02 32 筆前 20 成功、後 12 快速失敗例，
// 只節流失敗的 12 筆）。測試可用環境變數關閉。
const GEO_REVERSE_PACING_MS =
  process.env.GEO_REVERSE_PACING_MS != null
    ? Math.max(0, Number(process.env.GEO_REVERSE_PACING_MS) || 0)
    : 1100;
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
  // 正確分隔符序列化（不可用 regex 改已序列化字串，會誤改 text 內容
  // 裡的 `":` / `,"`）：compact / Python 風格 ', ' + ': ' 等組合
  const stringifySep = (value, colon, comma) => {
    if (value === null || typeof value !== "object")
      return JSON.stringify(value);
    if (Array.isArray(value))
      return "[" + value.map((v) => stringifySep(v, colon, comma))
        .join(comma) + "]";
    return "{" + Object.keys(value).map((k) =>
      JSON.stringify(k) + colon + stringifySep(value[k], colon, comma))
      .join(comma) + "}";
  };
  const esc = (ch, upper) => "\\u" + (upper
    ? ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")
    : ch.charCodeAt(0).toString(16).padStart(4, "0"));
  // unicode 跳脫範圍：全部非 ASCII／只 BMP／只 astral（surrogate 對，
  // 國旗 emoji）／只 >U+00FF（ü、Í 等 Latin-1 保留原文）／只非拉丁
  // （>U+024F）。LINE 伺服器序列化器未知，逐一組合驗 HMAC。
  const uniModes = [
    ["", null],
    ["unicode", /[\u0080-\uffff]/g],
    ["unicode-upper", /[\u0080-\uffff]/g],
    ["unicode-bmp", /[\u0080-\ud7ff\ue000-\uffff]/g],
    ["unicode-bmp-upper", /[\u0080-\ud7ff\ue000-\uffff]/g],
    ["unicode-astral", /[\ud800-\udfff]/g],
    ["unicode-astral-upper", /[\ud800-\udfff]/g],
    ["unicode-nonlatin1", /[\u0100-\uffff]/g],
    ["unicode-nonlatin1-upper", /[\u0100-\uffff]/g],
    ["unicode-nonlatin", /[\u0250-\uffff]/g],
    ["unicode-nonlatin-upper", /[\u0250-\uffff]/g],
  ];
  const htmlEsc = (str, upper, gson) => {
    const map = { "<": "003c", ">": "003e", "&": "0026" };
    if (gson) { map["="] = "003d"; map["'"] = "0027"; }
    return str.replace(gson ? /[<>&=']/g : /[<>&]/g, (ch) =>
      "\\u" + (upper ? map[ch].toUpperCase() : map[ch]));
  };
  // 控制字元跳脫變體：\n \r \t 改 \u000a 形式（大小寫）
  const ctrlEsc = (str, upper) => str
    .replace(/\\n/g, upper ? "\\u000A" : "\\u000a")
    .replace(/\\r/g, upper ? "\\u000D" : "\\u000d")
    .replace(/\\t/g, upper ? "\\u0009" : "\\u0009");
  const seen = new Set();
  const out = [];
  const push = (name, body) => {
    if (!seen.has(body)) { seen.add(body); out.push({ name, body }); }
  };
  const seps = [
    ["", ":", ","],
    ["spaced", ": ", ", "],
    ["colon-spaced", ": ", ","],
    ["comma-spaced", ":", ", "],
  ];
  for (const [sepName, colon, comma] of seps) {
    const base = stringifySep(obj, colon, comma);
    for (const [uniName, uniRe] of uniModes) {
      for (const html of [null, [false, false], [true, false],
                          [false, true], [true, true]]) {
        for (const slash of [false, true]) {
          for (const ctrl of [null, false, true]) {
            for (const newline of [false, true]) {
              let body = base;
              if (uniRe) body = body.replace(uniRe,
                (ch) => esc(ch, uniName.endsWith("-upper")));
              if (html) body = htmlEsc(body, html[0], html[1]);
              if (slash) body = body.replace(/\//g, "\\/");
              if (ctrl !== null) body = ctrlEsc(body, ctrl);
              if (newline) body += "\n";
              const name = [
                uniName || "stringify",
                html ? "html" + (html[0] ? "-upper" : "") +
                  (html[1] ? "-gson" : "") : "",
                slash ? "slash" : "",
                ctrl !== null ? "ctrl" + (ctrl ? "-upper" : "") : "",
                sepName, newline ? "newline" : "",
              ].filter(Boolean).join("+");
              push(name, body);
            }
          }
        }
      }
    }
  }
  return out;
}

// 讀 body 並產生驗證候選：原始 stream 優先（不可先碰 req.body——
// Vercel Node 的 req.body 是 lazy getter，一碰就預解析成 object、
// 原始 bytes 遺失，2027-01-02 path=parsed-object candidates=72
// matched=none 例；export const config bodyParser:false 是 Next.js
// 慣例，standalone Vercel function 不保證生效）。stream 讀不到
// （已被 runtime 消費）才 fallback req.body 序列化候選。
async function readBodyCandidates(req) {
  const parse = (text) => {
    try { return JSON.parse(text); } catch (e) { return null; }
  };
  if (Buffer.isBuffer(req.rawBody) || typeof req.rawBody === "string") {
    const raw = Buffer.isBuffer(req.rawBody)
      ? req.rawBody : Buffer.from(req.rawBody);
    return { payload: parse(raw.toString("utf8")), path: "raw",
             bytes: raw.length, candidates: [{ name: "raw", body: raw }] };
  }
  // body 為 own data property（測試 mock／已解析）才直接用；
  // getter 或不存在 → 先讀 stream 原始 bytes，不觸發預解析
  const bodyDesc = Object.getOwnPropertyDescriptor(req, "body");
  const ownBody = bodyDesc && "value" in bodyDesc;
  if (!ownBody && req[Symbol.asyncIterator] &&
      typeof req[Symbol.asyncIterator] === "function") {
    try {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const raw = Buffer.concat(chunks);
      if (raw.length) {
        return { payload: parse(raw.toString("utf8")), path: "stream",
                 bytes: raw.length,
                 candidates: [{ name: "raw", body: raw }] };
      }
      // stream 空（runtime 已消費）→ 落到 req.body 候選
    } catch (e) { /* 落到 req.body 候選 */ }
  }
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
  return { payload: null, path: "empty", bytes: 0,
           candidates: [{ name: "raw", body: "" }] };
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
const signatureMemoryAt = new Map(); // userId -> 記憶體署名更新時間(ms)
const SIGNATURE_MEMORY_TTL_MS = 60000; // 解析路徑可用 60 秒內記憶體署名
function rememberSignature(userId, signature) {
  signatureMemory.set(userId, signature);
  signatureMemoryAt.set(userId, Date.now());
}
function forgetSignature(userId) {
  signatureMemory.delete(userId);
  signatureMemoryAt.delete(userId);
}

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

async function getSavedSignature(userId, opts) {
  if (!userId) return null;
  // 解析路徑（allowMemoryCache）：60 秒內記憶體署名直接用，省一趟 Redis；
  // 登記/清除會同步更新記憶體，跨實例變更最多延遲 TTL 才生效。
  // 「我的署名」等指令不傳此旗標，一律讀 Redis 最新值。
  if (opts && opts.allowMemoryCache &&
      signatureMemory.has(userId) &&
      Date.now() - (signatureMemoryAt.get(userId) || 0) <
        SIGNATURE_MEMORY_TTL_MS) {
    return signatureMemory.get(userId) || null;
  }
  if (!redisConfig()) return signatureMemory.get(userId) || null;
  try {
    const value = await redisCmd(["GET", sigKey(userId)]);
    if (value) {
      rememberSignature(userId, String(value));
      return String(value);
    }
    return signatureMemory.get(userId) || null;
  } catch (e) {
    console.error("[sig] get signature failed, memory fallback:",
      maskUserId(userId), e && e.message);
    return signatureMemory.get(userId) || null;
  }
}

// pending＋署名一次 MGET 查完（原本兩趟 Redis 依序等）；
// 記憶體 pending 命中仍以記憶體為準，Redis 失敗退回記憶體備援。
async function getPendingAndSignature(userId) {
  if (!userId) return { pending: false, signature: null };
  const expiry = pendingMemory.get(userId);
  const memoryPending = Boolean(expiry && expiry > Date.now());
  if (expiry && !memoryPending) pendingMemory.delete(userId);
  if (!redisConfig()) {
    return { pending: memoryPending,
             signature: signatureMemory.get(userId) || null };
  }
  try {
    const values = await redisCmd(
      ["MGET", pendingKey(userId), sigKey(userId)]);
    const pendingValue = Array.isArray(values) ? values[0] : null;
    const sigValue = Array.isArray(values) ? values[1] : null;
    if (pendingValue && !memoryPending) {
      pendingMemory.set(userId, Date.now() + PENDING_TTL_SECONDS * 1000);
    }
    if (sigValue) rememberSignature(userId, String(sigValue));
    return {
      pending: memoryPending || Boolean(pendingValue),
      signature: sigValue ? String(sigValue)
        : signatureMemory.get(userId) || null,
    };
  } catch (e) {
    console.error("[sig] pending+signature MGET failed, memory fallback:",
      maskUserId(userId), e && e.message);
    return { pending: memoryPending,
             signature: signatureMemory.get(userId) || null };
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
function formatSignature(signature, script) {
  const s = String(signature || "");
  if (!s) return s;
  const word = script === "el" ? SIGNATURE_WORD_EL : SIGNATURE_WORD;
  const prefix = script === "el" ? SIGNATURE_PREFIX_EL : SIGNATURE_PREFIX;
  const m = s.match(/^([ \t]*)([^\n]*)([\s\S]*)$/);
  if (!m) return s;
  if (m[2].startsWith(prefix)) return s;
  // 已帶另一隻的前綴（फ़्रॉम：／Από：）換成本隻的，不重複疊
  for (const other of [SIGNATURE_PREFIX, SIGNATURE_PREFIX_EL,
                       SIGNATURE_WORD, SIGNATURE_WORD_EL]) {
    if (m[2].startsWith(other)) {
      const rest = m[2].slice(other.length).replace(/^[:：]/, "");
      return m[1] + prefix + rest + m[3];
    }
  }
  return m[1] + prefix + m[2] + m[3];
}

// 座標驗證：有座標一律反查核對（結構配對也不跳過），
// 同國遠地座標（如原文 Nice、座標在 Gers）不可硬配。
// assignCoordsVerified 平行反查＋必要時正查原文地點算距離，
// 基礎預算 20 秒；無地名（相片等）大批次依待查座標波次
// 放大、上限 45 秒，且全部首查完才集中重試，避免後段沒國旗。
// 有地名單筆 3 秒、平行 4，reply token 60 秒內回得完；
// 查不到/逾時沒證據就照舊配，不擋回覆。
function needsGeocode(spawns, coords) {
  // 暴力攻X 也快查補國旗（快取先行、5 秒上限、不等恢復）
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
const geoPrefetchMiss = new Map(); // key -> 預載確認 Redis 無快取的時間
// 反查可用判定（與 parser geoUsable 同義）：國家碼／城市／地名層級
// 至少一項。空 geo（Nominatim 錯誤 JSON 組出的無國家無城市物件）
// 不可進記憶體／Redis 快取，舊快取裡的空 geo 當 miss 重查並覆寫；
// 相片怪沒有原文地名，空 geo 被快取 30 天就每貼必缺國旗地名行
// （2027-01-01 新加坡 1.27993,103.63957 相片例，只剩 𝑼𝑻𝑪+8）。
function geoUsable(geo) {
  return Boolean(geo && (geo.countryCode || geo.city ||
    (geo.hierarchy && geo.hierarchy.length)));
}
async function cachedReverseGeocode(co, timeoutMs) {
  const key = geoKey(co);
  if (geoMemoryCache.has(key)) {
    const mem = geoMemoryCache.get(key);
    if (geoUsable(mem)) return JSON.parse(JSON.stringify(mem));
    geoMemoryCache.delete(key); // 空 geo 毒快取：丟掉重查
  }
  // 剛預載確認 Redis 沒這筆（或只有空 geo）：不再多打一趟 GET，直接反查
  const missAt = geoPrefetchMiss.get(key);
  const cached = missAt && Date.now() - missAt < 30000
    ? null
    : await cachedJson("geo:" + key);
  if (geoUsable(cached)) {
    geoMemoryCache.set(key, cached);
    return cached;
  }
  const geo = await raceTimeout(
    parser.reverseGeocode(co,
      timeoutMs != null ? timeoutMs : GEO_PER_REQUEST_MS),
    timeoutMs != null ? timeoutMs : GEO_PER_REQUEST_MS);
  if (geoUsable(geo)) {
    geoMemoryCache.set(key, geo);
    storeJson("geo:" + key, geo);
    return geo;
  }
  return null;
}

// 備援反查 fetcher：Nominatim 限流／失敗時，無地名怪改打
// BigDataCloud keyed server-side endpoint（free client endpoint
// fair-use 禁 server／預存座標，不可用）。沒設
// BIGDATACLOUD_API_KEY 就回 null，靠節流退避重試 Nominatim。
// 成功結果一樣進記憶體／Redis 快取，空 geo 不進快取。
async function cachedReverseGeocodeFallback(co, timeoutMs) {
  const apiKey = process.env.BIGDATACLOUD_API_KEY;
  if (!apiKey) return null;
  const key = geoKey(co);
  if (geoMemoryCache.has(key)) {
    const mem = geoMemoryCache.get(key);
    if (geoUsable(mem)) return JSON.parse(JSON.stringify(mem));
    geoMemoryCache.delete(key);
  }
  const cached = await cachedJson("geo:" + key);
  if (geoUsable(cached)) {
    geoMemoryCache.set(key, cached);
    return cached;
  }
  const geo = await raceTimeout(
    parser.reverseGeocodeFallback(co,
      timeoutMs != null ? timeoutMs : GEO_PER_REQUEST_MS, apiKey),
    timeoutMs != null ? timeoutMs : GEO_PER_REQUEST_MS);
  if (geoUsable(geo)) {
    geoMemoryCache.set(key, geo);
    storeJson("geo:" + key, geo);
    return geo;
  }
  return null;
}

// 正查 fetcher（原文地點距離驗證）：記憶體 → Redis fwd3:CC|query
// → Nominatim search。快取鍵版本 fwd3（2026-12-31 bump）：舊
// fwd:/fwd2: 存的是候選偏好修正前選到的結果（如 Oldham 選到
// Metropolitan Borough 大框而非 town 小框、Piney Green 選到
// town 節點合成小框而非 statistical 真邊界），30 天 TTL 內會
// 一直救不回來，bump 後舊鍵自然過期、不再讀。
const FORWARD_CACHE_PREFIX = "fwd3:";
// geo log：正查選到哪個候選（類型／框跨度／來源）寫進 Vercel log，
// 配對被拒時可直接看出是選錯候選、框太大還是快取舊值，不用猜。
function logGeoForward(query, countryCode, source, point) {
  try {
    const bb = point && point.bbox;
    console.log("[geo] fwd " + JSON.stringify({
      q: query, cc: countryCode || "", src: source,
      type: (point && point.addresstype) || null,
      display: (point && point.displayName) || null,
      bboxSpan: bb && bb.length === 4
        ? [+(bb[1] - bb[0]).toFixed(4), +(bb[3] - bb[2]).toFixed(4)]
        : null,
    }));
  } catch (e) { /* log 失敗不影響解析 */ }
}
async function cachedForwardGeocode(query, countryCode, timeoutMs) {
  const key = (countryCode || "") + "|" + query;
  if (forwardMemoryCache.has(key)) {
    const hit = forwardMemoryCache.get(key);
    logGeoForward(query, countryCode, "memory", hit);
    return hit;
  }
  const cached = await cachedJson(FORWARD_CACHE_PREFIX + key);
  if (cached) {
    forwardMemoryCache.set(key, cached);
    logGeoForward(query, countryCode, "redis", cached);
    return cached;
  }
  const point = await raceTimeout(parser.forwardGeocode(query, countryCode),
    timeoutMs != null ? timeoutMs : GEO_PER_REQUEST_MS);
  logGeoForward(query, countryCode, "nominatim", point);
  if (point) {
    forwardMemoryCache.set(key, point);
    storeJson(FORWARD_CACHE_PREFIX + key, point);
  }
  return point || null;
}

// 反查前一次 MGET 預載 Redis geo 快取（原本每組座標各一趟 GET）；
// 命中寫入記憶體，cachedReverseGeocode 就不再打 Redis。
// 失敗忽略，照舊逐筆查，地理判定規則不變。
async function prefetchGeoCache(coords) {
  if (!redisConfig() || !coords || !coords.length) return;
  const keys = [];
  const seen = new Set();
  for (const co of coords) {
    const key = geoKey(co);
    if (!geoMemoryCache.has(key) && !seen.has(key)) {
      seen.add(key);
      keys.push(key);
    }
  }
  if (!keys.length) return;
  try {
    const values = await redisCmd(
      ["MGET"].concat(keys.map((k) => "geo:" + k)));
    if (!Array.isArray(values)) return;
    values.forEach((value, i) => {
      if (!value) {
        geoPrefetchMiss.set(keys[i], Date.now());
        return;
      }
      try {
        const parsed = JSON.parse(value);
        // 空 geo 毒快取不進記憶體，當 miss 直接反查、成功後覆寫 Redis
        if (geoUsable(parsed)) geoMemoryCache.set(keys[i], parsed);
        else geoPrefetchMiss.set(keys[i], Date.now());
      } catch (e) {}
    });
  } catch (e) { /* 快取預載失敗照常逐筆查 */ }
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
  const script = scriptOf(opts);
  const parsed = parser.parseAll(raw, now || Date.now(), script);
  // 讀不到寶可夢名稱的段落（sp 為 null）不算報怪，避免閒聊也回一筆假解析
  const spawns = parsed.spawns.filter((s) => s.sp);
  const coords = parsed.coords;
  if (!spawns.length) return { texts: [], mismatched: [], borderRescueNote: null };

  let mismatched;
  if (typeof fetch !== "undefined" && needsGeocode(spawns, coords)) {
    try {
      await prefetchGeoCache(coords);
      mismatched = await parser.assignCoordsVerified(spawns, coords, {
        budgetMs: opts.budgetMs != null ? opts.budgetMs : GEO_BUDGET_MS,
        maxBudgetMs:
          opts.maxBudgetMs != null ? opts.maxBudgetMs : GEO_MAX_BUDGET_MS,
        perRequestMs:
          opts.perRequestMs != null ? opts.perRequestMs : GEO_PER_REQUEST_MS,
        concurrency: opts.concurrency || GEO_CONCURRENCY,
        geoRetryDelayMs: opts.geoRetryDelayMs,
        reversePacingMs: opts.reversePacingMs != null
          ? opts.reversePacingMs : GEO_REVERSE_PACING_MS,
        polygonXBudgetMs: opts.polygonXBudgetMs != null
          ? opts.polygonXBudgetMs : GEO_POLYGONX_BUDGET_MS,
        polygonXConcurrency: opts.polygonXConcurrency
          || GEO_POLYGONX_CONCURRENCY,
        reverseGeocode: cachedReverseGeocode,
        reverseGeocodeFallback: cachedReverseGeocodeFallback,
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
  // signature 可傳 Promise：署名查詢與座標反查平行跑，到格式化才等它
  const resolvedSignature = await signature;
  const texts = parser.orderSpawnsByCoord(spawns).map((s) =>
    parser.formatSpawn(s,
      formatSignature(resolvedSignature || DEFAULT_SIGNATURE, script),
      script, Date.now())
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

// LINE reply 一次最多 5 則，push 有月額度（2027-01-02 17 隻例：
// 第一隻 reply 5 隻後 push 全被 429 monthly limit 擋下）。
// 雙機器人自動送完：貼給哪隻就用哪隻 reply 前 5 則，後續每批
// 5 則由第二隻 push（貼第二隻時後續也用第二隻 push），
// 一隻一則、不塞版、不用打「繼續」。兩隻共用同一支程式，
// 解析／相片／署名／順序規定完全相同；同 provider 下 userId 相同，
// 第二隻 push 得到同一位使用者（需先加第二隻好友）。
// 第二隻 token 未設定時後續改用來源機器人 push 並寫 log。
function lineChannels() {
  return [
    {
      id: 1,
      secret: process.env.LINE_CHANNEL_SECRET,
      token: process.env.LINE_CHANNEL_ACCESS_TOKEN,
      tokenEnv: "LINE_CHANNEL_ACCESS_TOKEN",
      destination: process.env.LINE_DESTINATION,
    },
    {
      id: 2,
      clientId: process.env.LINE_CHANNEL_ID_2,
      secret: process.env.LINE_CHANNEL_SECRET_2,
      token: process.env.LINE_CHANNEL_ACCESS_TOKEN_2,
      tokenEnv: "LINE_CHANNEL_ACCESS_TOKEN_2",
      destination: process.env.LINE_DESTINATION_2,
    },
  ];
}
function channelById(id) {
  return lineChannels().find((c) => c.id === id) || lineChannels()[0];
}
function originChannel(opts) {
  return channelById(opts && opts.channelId);
}
function channelCanSend(channel) {
  return !!(channel && (channel.token ||
    (channel.id === 2 && channel.clientId && channel.secret)));
}
function overflowChannel(opts) {
  const second = channelById(2);
  return channelCanSend(second) ? second : originChannel(opts);
}

// 第二隻 env access token 曾 401（複製到的不是有效 token），但
// channel secret 驗簽正常。設定 LINE_CHANNEL_ID_2 後，改用
// client_credentials 自動換短期 token（reply/push/相片下載共用），
// 快取到到期前緩衝、同時只換發一次（single-flight）；換發失敗
// 才 fallback env token。第一隻維持 env token，不受影響。
const LINE_TOKEN_URL = "https://api.line.me/oauth2/v3/token";
const BOT2_TOKEN_EXPIRY_BUFFER_MS = 60000;
let bot2IssuedToken = null; // {key, token, expiresAt}
let bot2TokenPromise = null; // {key, promise}
function resetBot2TokenCache() {
  bot2IssuedToken = null;
  bot2TokenPromise = null;
}
async function resolveChannelToken(channel) {
  const ch = channel || channelById(1);
  if (ch.id !== 2 || !ch.clientId || !ch.secret) return ch.token;
  const key = ch.clientId + ":" +
    crypto.createHash("sha256").update(String(ch.secret)).digest("hex");
  if (bot2IssuedToken && bot2IssuedToken.key === key &&
      bot2IssuedToken.expiresAt > Date.now()) {
    return bot2IssuedToken.token;
  }
  if (!bot2TokenPromise || bot2TokenPromise.key !== key) {
    const promise = (async () => {
      const res = await fetchWithTimeout(LINE_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: String(ch.clientId),
          client_secret: String(ch.secret),
        }).toString(),
      }, 10000);
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error("LINE token " + res.status + ": " + detail);
      }
      const data = await res.json();
      if (!data || !data.access_token) {
        throw new Error("LINE token response missing access_token");
      }
      const expiresInMs = Math.max(0,
        (Number(data.expires_in) || 0) * 1000);
      const bufferMs = Math.min(BOT2_TOKEN_EXPIRY_BUFFER_MS,
        Math.floor(expiresInMs / 2));
      bot2IssuedToken = {
        key,
        token: data.access_token,
        expiresAt: Date.now() + expiresInMs - bufferMs,
      };
      return data.access_token;
    })();
    bot2TokenPromise = { key, promise };
    promise.catch(() => {}).finally(() => {
      if (bot2TokenPromise && bot2TokenPromise.promise === promise) {
        bot2TokenPromise = null;
      }
    });
  }
  try {
    return await bot2TokenPromise.promise;
  } catch (e) {
    console.error("[webhook] bot2 token issuance failed," +
      " falling back to env token:", e && e.message);
    return ch.token;
  }
}

function buildSpawnEntries(texts, mismatched, prefixNote, extraNote) {
  const note = mismatchNote(mismatched);
  return (prefixNote ? [prefixNote] : [])
    .concat(note ? [note] : [], extraNote ? [extraNote] : [], texts);
}

function buildMessageBatches(texts, mismatched, prefixNote, extraNote) {
  // 說明只在使用者精確打「說明」/help 時送（2027-01-02 使用者定案：
  // 說明平常不要亂跳出來）。認不出的文字／座標／相片解析不到怪
  // 一律靜默，不拿使用說明當 fallback；只有既有 prefixNote
  // （如署名登記取消提醒）照送。
  if (!texts.length) {
    return prefixNote ? [[{ type: "text", text: prefixNote }]] : [];
  }
  const entries = buildSpawnEntries(texts, mismatched, prefixNote, extraNote);
  const batches = [];
  for (let i = 0; i < entries.length; i += MAX_MESSAGES_PER_REPLY) {
    batches.push(entries.slice(i, i + MAX_MESSAGES_PER_REPLY)
      .map((text) => ({ type: "text", text })));
  }
  return batches;
}

function buildReplyMessages(texts, mismatched) {
  return buildMessageBatches(texts, mismatched)[0];
}

async function lineApi(url, body, channel) {
  const ch = channel || channelById(1);
  const token = await resolveChannelToken(ch);
  if (!token) throw new Error(ch.tokenEnv + " not set");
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

async function replyToLine(replyToken, messages, channel) {
  await lineApi(LINE_REPLY_URL, { replyToken, messages }, channel);
}

async function pushToLine(userId, messages, channel) {
  await lineApi(LINE_PUSH_URL, { to: userId, messages }, channel);
}

// reply token 失效（處理太久）就改 push，確保一定有回覆，不再靜默沒回。
// replyOnly（簽名候選全不中、靠 reply token 證明真實性）時，單批訊息
// 不以 push 代替 reply：偽造 payload 沒有有效 reply token，reply 會失敗，
// 也就送不出任何訊息。多批報怪的後續 push 等第一批 reply 成功
// （真實性已證明）才送，偽造 payload 同樣 push 不出去。
async function replyOrPush(event, messages, opts) {
  const channel = originChannel(opts);
  try {
    await replyToLine(event.replyToken, messages, channel);
  } catch (e) {
    const userId = event.source && event.source.userId;
    if (!userId || (opts && opts.replyOnly)) throw e;
    console.error("reply failed, falling back to push:", e);
    await pushToLine(userId, messages, channel);
  }
}

async function sendSpawnMessages(event, texts, mismatched, prefixNote, opts, extraNote) {
  const userId = event.source && event.source.userId;
  const batches = buildMessageBatches(texts, mismatched, prefixNote, extraNote);
  if (!batches.length) return; // 無解析結果：靜默，不跳說明
  if (!texts.length || batches.length === 1) {
    await replyOrPush(event, batches[0], opts);
    return;
  }
  const origin = originChannel(opts);
  const overflow = overflowChannel(opts);
  if (!channelCanSend(channelById(2))) {
    console.error("[webhook] bot2 token not configured," +
      " overflow push via origin bot " + origin.id);
  }
  try {
    await replyToLine(event.replyToken, batches[0], origin);
  } catch (e) {
    // reply 失效（trusted）：全部批次改 push 自動送完；
    // replyOnly 偽造 payload 的 reply 會失敗、絕不 push。
    if (!userId || (opts && opts.replyOnly)) throw e;
    console.error("reply failed, pushing all batches via bot " +
      overflow.id + ":", e);
    for (let i = 0; i < batches.length; i++) {
      try {
        await pushToLine(userId, batches[i], overflow);
      } catch (pushErr) {
        console.error("[webhook] push batch " + (i + 1) + "/" +
          batches.length + " failed:", pushErr && pushErr.message);
      }
    }
    return;
  }
  if (!userId) {
    console.error("[webhook] no userId, cannot push overflow batches");
    return;
  }
  for (let i = 1; i < batches.length; i++) {
    try {
      await pushToLine(userId, batches[i], overflow);
    } catch (pushErr) {
      console.error("[webhook] push batch " + (i + 1) + "/" +
        batches.length + " failed:", pushErr && pushErr.message);
    }
  }
}

function textReply(text) {
  return [{ type: "text", text }];
}

// ---- 相片報怪（截圖 OCR／視覺辨識）----
// LINE 圖片訊息只帶 message.id，內容要另外下載：
//   GET https://api-data.line.me/v2/bot/message/{id}/content
//   Authorization: Bearer 來源機器人的 channel access token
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

async function downloadLineImage(message, opts) {
  const channel = originChannel(opts);
  const token = await resolveChannelToken(channel);
  if (!token) throw new Error(channel.tokenEnv + " not set");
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
  "Baseball Cap棒球帽(前帽簷)、Ash/World Cap小智帽、寶可夢造型帽；"+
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
  "配件 Swim Ring游泳圈、Surfboard衝浪板、Balloon氣球、"+
  "Anniversary Balloons週年氣球、Backpack背包、Umbrella雨傘、Parasol陽傘、"+
  "Bouquet花束、Candy Cane拐杖糖、Ornament裝飾球、Lantern燈籠。"+
  "區分：花冠是頭頂小花圈、花圈只有蓬鬆大環圍住頭/身體才算、夏威夷花環掛脖子；"+
  "蝴蝶結是頭上或側邊小小兩片結加中間結、沒有環繞的環（如信使鳥頭側小蝴蝶結），絕對不要寫 Holiday Wreath；"+
  "緞帶是長條、領結在頸前；墨鏡深色、眼鏡透明、護目鏡貼臉；"+
  "圍巾繞頸、披風在背後、斗篷包住身體；帽子看形狀不要只寫Hat，"+
  "看不出才寫Hat/Cap。顏色重要時加顏色。多件用 and 連接。";

// 全部已知扮裝＋造型描述（逐隻對照遊戲 sprite：PokeMiners pogo_assets、
// Pokémon GO Wiki、Pokémon Database、GogoRaid、Leek Duck、官方 Winter Holiday 圖；
// PokéXciting Yellow 無 sprite 為名稱推測）。330種組合。
const KNOWN_COSTUMES =
  "Known costumed forms by species (Costume=visual look, checked vs game sprites): Nidorino/Grimer/Muk/Gengar:Party Hat=red cone white dots;Nidoqueen/Nidoking:Crown=gold;Vulpix/Nineta"+
  "les:Spooky Festival=black bat-wing;Jigglypuff/Wigglytuff:Ribbon=light-blue gingham bow;Zubat:Top Hat=black tophat+purple;Golbat/Crobat:Top Hat=black tophat+purple bow;Diglett:Fashi"+
  "onable Hat=black bowler;Dugtrio:Fashionable Hat=black bowler only on;Psyduck:Swim Ring=blue-and-white inflatable,Holiday Attire=red Santahat+red-green;Golduck:Holiday=red Santahat+"+
  "red-green;Machamp:Modern Jacket=brown-white open draped;Ponyta/Rapidash:Candela motif=red bandana neck;Galarian Ponyta/Galarian Zigzagoon/Gardevoir:GO Fest=white Meloetta;Slowpoke:"+
  "Hat=brown cowboy,2020 glasses=red novelty shaped 2020;Slowbro:2021 glasses=red-white novelty shaped;Slowking:2022 glasses=red novelty shaped;Gengar:Fall=white mini tophat+orange,Ha"+
  "lloween=black-gold witchhat and,Spooky Festival=black;Cubone/Marowak:Cempasúchil Crown=orange-red marigolds atop;Chansey/Blissey/Happiny/Togepi/Togetic/Togekiss:Flower Crown=pink-w"+
  "hite-yellow;Tangela:Holiday Wreath=white light-string garland+yellow star+candy cane,NO red hat;Tangrowth:Holiday Wreath=two white light garlands+star+candy cane,NO red hat;Electabuzz/Elekid:Spa"+
  "rk motif=yellow-black;Electivire:Spark motif=yellow-black armband+one;Lapras:Blanche motif=pink star hairpin beside,Scarf=blue striped bow neck;Ditto:Cap=white blue circular logo,H"+
  "at=white-yellow bucket grey;Snorlax:Studded Jacket=black leather silver,Night Cap=blue nightcap+white,Cowboy Hat=brown;Dragonite:Fashionable=black shades+black bowtie;Aerodactyl:Sa"+
  "tchel=brown strap neck;Hoothoot:New Year=gold tophat+gold bowtie;Noctowl:New Year=gold tophat;Sudowoodo:Holiday=teal light garland;Wooper/Quagsire:Fashionable=dark grey knit beanie"+
  ";Paldean Wooper:Santa Hat=red pointed+white fur trim;Clodsire:Santa Hat=red Santahat+white fur trim;Wobbuffet/Wurmple:Party Hat=teal-green striped cone;Sneasel:Fashion=black knit beanie+b"+
  "lack;Teddiursa/Ursaring:Witch Hat=floppy purple-pink;Ursaluna:Witch Hat=purple witchhat;Galarian Corsola:Pink Sunglasses=round shades over eyes;Delibird:Bow=tiny red-green bow on c"+
  "rest only;Stantler:Holiday=red collar with gold bells;Smoochum:Bow=black atop blonde hair;Kirlia:Top Hat=black bowler black bowtie;Flygon:GO Fest=white Meloetta hat;Slakoth/Vigorot"+
  "h/Slaking:Visor=light-blue white cap;Sableye:Halloween=purple pointed;Duskull:Cempasúchil Crown=orange marigold atop skull;Dusclops/Dusknoir:Cempasúchil Crown=orange marigolds;Abso"+
  "l:Fashionable=black shades over eyes;Minccino/Cinccino:Fashionable=black round glasses+black;Spheal:Holiday=red-green-white striped;Shinx:Top Hat=black bowler bowtie+black;Buneary:"+
  "Flower Crown=pink on ear;Lopunny:Flower Crown=pink-white on ear;Croagunk/Toxicroak:Backwards Cap=black;Blitzle:Fashionable=gold-blue necklace with;Cottonee:Flower Crown=orange-pink"+
  " flowers atop;Whimsicott:Flower Crown=orange-pink-yellow;Cubchoo/Beartic:Holiday=light-blue neck;Dedenne:Holiday Attire=red-white scarf cape+red;Eevee/Vaporeon/Jolteon/Flareon/Espe"+
  "on/Umbreon/Leafeon/Glaceon/Sylveon:Explorer Hat=cream pith-helmet safari,Cherry Blossoms=two big pink sakura,Holiday=green cap+red holly,NOT Santa,Flower Crown=many tiny pastel flo"+
  "wers;Eevee:Sun Crown=gold tiara+round,Moon Crown=blue-silver tiara+bright,Party Hat=tall red cone pale;Espeon:Day Scarf=orange-yellow neck brown;Umbreon:Night Scarf=dark-blue neck "+
  "tail+white;Glaceon:Undersea Holiday=blue snowflake cape+red-green bowtie,NO cap;Noibat:Headband=dark grey across;Noivern:Headband=same dark between;Charjabug:Holiday=red ribbon bow +gift-wrap;Vikavolt:Holiday=red ribbon bow on back;Bewear:Wilderness"+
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
  "te captain cap+black,Batik Shirt=brown-black-cream diagonal,Flying=yellow-green-blue-pink balloons,Flying 5th Anniversary=gold 5+rainbow balloons,Flying Green=yellow-green-pink balloons,Flying Purple=yellow-pink-purple balloons,Flying Orange=orange-green-blue balloons,Flying Red=red-yellow-white-blue balloons,Akari Kerchief=white headscarf+tied,Rei Cap=red flat rounded top+no,Dawn Hat=w"+
  "hite beanie cap+pink,Lucas Hat=red flat cap+blue-white,Fall 2023=orange pumpkin-pattern,Amethyst Crown=tiara purple-pink gem,Aquamarine Crown=tiara cyan-blue gem,Malachite Crown=ti"+
  "ara green gem forehead,Pyrite Crown=tiara gold-yellow gem,Quartz Crown=tiara pink gem forehead,Libre=red-white luchador mask+cape,Rock Star=black-red rock outfit,Pop Star=pink idol dress+bow,PhD=black graduation cap+gown,Kariyushi Shirt=floral Okinawa shirt,Purple Flower Shirt=purple floral,Blue Citrus Shirt=blue citrus,Berry Shirt=green T-shirt+yellow-pink,May Bow=red-white bandana bowtied,Brendan Hat=b"+
  "lack-white bandana,Party Top Hat=black tophat+gold,Shaymin Scarf=red-pink neck+brown,Cake Costume=white layered,TCG Hat=blue cap+white card-game,Gracidea=single pink flower beside,"+
  "Flying Okinawa=red-orange-yellow balloons,Halloween Mischief=purple tophat+ghost,GO Fest 2021=white Meloetta,Winter Carnival=black tophat+white,Explorer=gray pith helmet+brown,Lucario"+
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

// OCR 備援裝扮表：直接由上面 KNOWN_COSTUMES（330 種物種:裝扮組合）
// 解析而來，備援跟視覺模型共用同一份清單、不會兩邊不同步。
// 格式 Species[/Species]:Costume=造型描述,Costume2=描述;…
// 描述裡可能有逗號（,NO red hat）或分號（Clone=no costume; jagged
// black,Straw Hat=…），所以：含 "=" 的逗號段才是新裝扮；沒有 ":"
// 的分號段是上一組物種的延續（皮卡丘 Straw Hat/Mimikyu Costume
// 就藏在 Clone 描述的分號後面，漏掉會少 2 種變 315）。
function parseKnownCostumes(text) {
  const body = String(text || "")
    .replace(/^Known costumed forms by species \(Costume=visual look, checked vs game sprites\): /, "")
    .replace(/\. If costume worn.*$/, "");
  const table = new Map(); // 物種英文小寫 -> [裝扮英文…]（去重）
  let speciesList = [];
  for (const entry of body.split(";")) {
    const colon = entry.indexOf(":");
    let costumePart = entry;
    if (colon >= 0) {
      speciesList = entry.slice(0, colon).split("/")
        .map((s) => s.trim()).filter(Boolean);
      costumePart = entry.slice(colon + 1);
    }
    if (!speciesList.length) continue;
    const costumes = costumePart.split(",")
      .filter((seg) => seg.includes("="))
      .map((seg) => seg.slice(0, seg.indexOf("=")).trim()
        .replace(/\s*\(all sizes\)$/i, ""))
      .filter(Boolean);
    for (const sp of speciesList) {
      const key = sp.toLowerCase();
      if (!table.has(key)) table.set(key, []);
      for (const c of costumes) {
        if (!table.get(key).includes(c)) table.get(key).push(c);
      }
    }
  }
  return table;
}
const OCR_COSTUME_TABLE = parseKnownCostumes(KNOWN_COSTUMES);

// 活動期間已知扮裝（Winter Holiday 實測：OCR 文字看不到裝扮）：
// 優先於通用表。烏波另有 Fashionable 一種，沒這層會被通用表
// 誤推成 Fashionable；烏波聖誕帽只在 CP 公式吻合時推（見呼叫處）。
const OCR_EVENT_COSTUMES = {
  tangela: "Holiday Wreath",
  tangrowth: "Holiday Wreath",
  delibird: "Bow",
};

// OCR 裝扮推論：文字沒寫裝扮時，物種在表裡只有一種已知裝扮才補；
// 多種（皮卡丘 80+、伊布 7 種…）不猜、留空靠 OCR 提醒請使用者確認。
// 地區形態用「形態 物種」查（Paldean Wooper、Galarian Ponyta），
// 查不到不退回原形態的裝扮，避免阿羅拉形態被套上原形態扮裝。
function inferOcrCostume(speciesEn, formEn) {
  if (!speciesEn) return "";
  const event = OCR_EVENT_COSTUMES[speciesEn.toLowerCase()];
  if (event && !formEn) return event;
  if (formEn) {
    const known = OCR_COSTUME_TABLE.get(
      (formEn + " " + speciesEn).toLowerCase()) || [];
    return known.length === 1 ? known[0] : "";
  }
  // 形態沒讀到：原形態裝扮＋地區形態裝扮一起算，總共只有一種
  // 才推（烏波 Fashionable＋帕底亞聖誕帽＝兩種，不猜，聖誕帽
  // 走 CP 公式那條；只有地區形態有裝扮的如伽勒爾蛇紋熊，
  // 原形態不套用）。
  const base = OCR_COSTUME_TABLE.get(speciesEn.toLowerCase()) || [];
  if (!base.length) return "";
  const all = new Set(base);
  for (const form of ["paldean", "alolan", "galarian", "hisuian"]) {
    for (const c of OCR_COSTUME_TABLE.get(
        form + " " + speciesEn.toLowerCase()) || []) all.add(c);
  }
  return all.size === 1 ? base[0] : "";
}

// 相片 CP 有效值：視覺模型讀不到 CP 時會回 0（或負數），
// CP 不可能 <= 0，一律視為缺失（null），不要拿 0 去跟公式
// 比對、擋住第二張合併補 CP、或輸出 CP 0。
function validPhotoCp(value) {
  if (value == null || String(value).trim() === "") return null;
  const n = Number(String(value).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

// 帕底亞烏波聖誕帽推論（Winter Holiday 已知扮裝、OCR 看不到）：
// 不只 IV100——任意 IV 三圍＋等級公式 CP exact match 就補
// （實測 IV47 CP355 LV24 XXL 裝扮被吃掉）。欄位是兩張截圖／
// 裁切合併後才齊全時也要補，所以抽取、裁切合併、兩張合併
// 都呼叫這裡。CP 對不上不猜。
// CP 缺失／<= 0（實測視覺模型回 cp:0、gender:"female"、
// weather:false、LV29 IV15/15/15）但形態已確定帕底亞時，
// 用等級＋三圍公式 CP（531）當有效 CP 推論並回填；形態未定
// 不靠公式 CP 猜形態（兩種烏波種族值相同、公式分不出來）。
// 只讀到 IV 百分比（無三圍）時：形態已確定帕底亞、且該百分比
// 總和存在一組三圍公式 CP 吻合才補；形態未定不靠百分比猜。
function applyWooperSantaHatInference(fields) {
  if (!fields) return fields;
  fields.cp = validPhotoCp(fields.cp);
  if (fields.costume_en) return fields;
  const species = String(fields.species_en || "").toLowerCase();
  if (species !== "wooper" && species !== "paldean wooper") {
    return fields;
  }
  if (fields.level == null) return fields;
  const probe = {
    species_en: "Wooper", form_en: "Paldean",
    gender: fields.gender || "", level: fields.level,
  };
  const formKnown = fields.form_en === "Paldean" ||
    species === "paldean wooper";
  let effectiveCp = fields.cp;
  if (effectiveCp == null && formKnown) {
    if (Array.isArray(fields.iv)) {
      effectiveCp = calculateCpForFields({ ...probe, iv: fields.iv });
    } else if (Number(fields.iv_percent) === 100) {
      effectiveCp = calculateCpForFields({ ...probe, iv: [15, 15, 15] });
    } else if (Number(fields.iv_percent) === 0 &&
               fields.iv_percent != null &&
               String(fields.iv_percent).trim() !== "") {
      effectiveCp = calculateCpForFields({ ...probe, iv: [0, 0, 0] });
    }
  }
  if (effectiveCp == null) return fields;
  let exact = false;
  if (Array.isArray(fields.iv)) {
    exact = calculateCpForFields({ ...probe, iv: fields.iv }) ===
      effectiveCp;
  } else if (formKnown) {
    const pct = fields.iv_percent;
    if (Number.isInteger(pct) && pct >= 0 && pct <= 100) {
      const total = Math.round(pct / 100 * 45);
      if (Math.round(total / 45 * 100) === pct) {
        for (let a = 0; a <= 15 && !exact; a++) {
          for (let d = 0; d <= 15; d++) {
            const s = total - a - d;
            if (s < 0 || s > 15) continue;
            if (calculateCpForFields(
                { ...probe, iv: [a, d, s] }) === effectiveCp) {
              exact = true;
              break;
            }
          }
        }
      }
    }
  }
  if (exact) {
    fields.form_en = "Paldean";
    fields.costume_en = "Santa Hat";
    if (fields.cp == null) fields.cp = effectiveCp;
  }
  return fields;
}

const VISION_PROMPT =
  "這是 Pokémon GO 捕捉畫面截圖。species_en 只能是畫面中央被抓的" +
  "那隻／名稱列主怪，絕不是 PvP 框後面列的進化型；PvP 框第一列" +
  "是主怪、後面列是進化排名（如小炭仔主怪，大炭車／巨炭山只是" +
  "進化列）。照名稱列，不要用進化型名稱。" +
  "Pokemod 覆蓋層在畫面上方：物種名下一行「67% LVL 35.0」、" +
  "再下一行「ATK 15 | DEF 9 | STA 6」、再下 PvP 列，逐行照抄。" +
  "iv 只抄 ATK/DEF/STA 實際三個數字；只看到百分比、沒看到三圍" +
  "就 iv=null，絕不把 67% 拆成總和相同的三圍（如 15/9/6）。" +
  "cp 抄寶可夢上方 CP 弧的 CP####、level 抄 LVL 後數字；" +
  "被橫幅蓋住或看不到就 null，絕不猜 CP／等級／三圍。" +
  "性別只認主怪名稱旁實際看見的♀/♂符號，" +
  "看不到或被橫幅蓋住就空字串，絕不依外觀猜；" +
  "天氣只認畫面上的天氣加成圖示，藍天／背景不算，沒有圖示就空字串。" +
  "只有彎月＋星星、沒有雲（夜晴）＝sunny；雲朵右上方有小彎月" +
  "（夜多雲，月亮比雲小、在雲的右上）或雲＋太陽＝partly，不是cloudy；" +
  "只有一朵雲、沒有月亮太陽＝cloudy。" +
  "裝扮照目錄該物種的 exact name 選；Delibird 只有 Bow，" +
  "絕不寫 Winter/Holiday/Winter 2020。不要輸出屬性/type/types，系統自己判。" +
  "體型橫幅看到部分字也算：超巨／巨大／超巨大！/It's huge! 是 XXL，" +
  "超迷／迷你／超迷你！/It's tiny! 是 XXS；迷你龍／迷你冰／迷你芙是物種名不是橫幅。" +
  "HXXL/WXXL 標記照抄，沒有不猜體型。" +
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
  '"costume_en":"裝扮照目錄 exact name，無則空字串","gender":"名稱旁實際♂/♀符號，看不到空字串",' +
  '"weather":"有天氣加成圖示才 sunny/rainy/partly/cloudy/windy/snow/fog，否則空字串",' +
  "\"size\":\"XXL/XXS/HXXL/WXXL 等標記照抄，無則空字串\"," +
  '"cp":數字或null,"level":數字或null,"iv_percent":數字或null,' +
  '"iv":[攻,防,體]或null,' +
  '"pvp":[{"species_en":"該列標籤的寶可夢英文名（主怪或進化型，照畫面逐列填）",' +
  '"league":"GL/UL/ML/LL/LC","rank":數字}]}';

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

async function visionExtract(buf, mime, opts) {
  const shouldStopVision = opts && opts.shouldStopVision;
  const b64 = buf.toString("base64");
  if (process.env.GEMINI_API_KEY) {
    // 使用者核准規格（2026-12-28）：一次只派 2 台、最強先上，
    // 每對最多 6 秒，失敗立刻下一對，10 台強模型用完才掉 OCR。
    // 對內兩台都回來就做完整度／多數共識（準確優先）；第一台
    // 先回只短等同對另一台（共識窗 <=1 秒），不等滿 6 秒。
    // 一台失敗另一台還在跑時不加派（維持同時最多 2 台），
    // 等另一台成功／失敗／對逾時；整對失敗立刻下一對。
    // 結果不完整且同對有失敗 → 立刻下一對補共識；兩台都回
    // 但不完整就收尾靠像素／OCR 補欄，不多吃額度。
    // 全部頂尖、不湊弱台（Flash Latest、3.5 Flash-Lite、
    // 2.5 Pro 404、Robotics Streaming 400、3.1 Flash-Lite、
    // Flash-Lite Latest、2.5 Flash、Gemma 3 27B 都不用）。
    // 3.7 Flash 路由到 3.8 Flash、3.5 Flash 路由到 3.6 Flash，
    // 都是強台等效。GEMINI_MODEL 弱台一律不用。
    const modelPairs = [
      ["gemini-helium", "gemini-4-hydrogen"],
      ["gemini-3.8-flash", "gemini-3.6-flash"],
      ["gemini-3-flash-preview", "gemini-robotics-er-2-preview"],
      ["gemma-4-31b-it", "gemma-4-26b-a4b-it"],
      ["gemini-3.7-flash", "gemini-3.5-flash"],
    ];
    // 總上限預設 5 對 x 6 秒；環境變數只能調短每對上限
    const deadline = Date.now() +
      envMs("GEMINI_TOTAL_TIMEOUT_MS", 30000);
    const pairMs = Math.min(envMs("GEMINI_PAIR_TIMEOUT_MS", 6000), 6000);
    // 共識窗上限 1 秒：第一台先回時只等同對另一台這麼久
    const consensusMs = Math.min(
      envMs("GEMINI_CONSENSUS_MS", 1000), 1000);
    let lastStatus = null;
    let lastError = null;
    let winner = false;
    const controllers = new Set();

    const attempt = async (model, pairDeadline) => {
      const remain = Math.min(deadline, pairDeadline) - Date.now();
      if (remain <= 0) throw new Error("Gemini pair deadline");
      const attemptMs = Math.min(envMs("GEMINI_TIMEOUT_MS", 6000), remain);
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

    // Pairs 排程：同時最多 2 台；整對失敗／逾時立刻下一對；
    // 10 台全失敗才 reject 掉 OCR。結果不完整且同對有失敗
    // 也立刻下一對補共識（最多累積 4 筆有效結果，避免
    // PvP 本來就沒顯示時把 10 台全打完）。
    const racePairs = () => new Promise((resolve, reject) => {
      let settled = false;
      let pairIndex = 0;      // 已啟動對數
      let pending = 0;        // 目前這對未結束的 attempt 數
      let pairFailures = 0;   // 目前這對失敗數（含逾時）
      let generation = 0;     // 對逾時後忽略舊 attempt 回呼
      let pairDeadlineAt = 0;
      let pairTimer = null;
      let consensusTimer = null;
      let siblingTimer = null;
      const results = [];     // 已回有效 JSON（到達序，跨對累積）
      const clearTimers = () => {
        if (pairTimer) clearTimeout(pairTimer);
        if (consensusTimer) clearTimeout(consensusTimer);
        if (siblingTimer) clearTimeout(siblingTimer);
        pairTimer = consensusTimer = siblingTimer = null;
      };
      // 兩張一起貼：另一張視覺已齊全、這張像素只補特尺／性別／
      // 天氣時，立刻取消這張未回的模型，不再逐對打完 10 台。
      const pollSibling = () => {
        if (settled || !shouldStopVision) return;
        siblingTimer = setTimeout(async () => {
          if (settled) return;
          let stop = false;
          try { stop = await shouldStopVision(); } catch (e) {}
          if (settled) return;
          if (stop) {
            winner = true;
            for (const c of controllers) c.abort();
            const err = new Error("sibling screenshot complete");
            err.code = "SIBLING_COMPLETE";
            console.log("[photo] vision stopped: sibling complete, " +
              "pixel fields only");
            finish(reject, err);
            return;
          }
          pollSibling();
        }, envMs("PHOTO_SIBLING_POLL_MS", 250));
      };
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimers();
        fn(value);
      };
      const finishConsensus = (why) => {
        if (settled || !results.length) return;
        winner = true;
        for (const c of controllers) c.abort();
        const merged = consensusVisionFields(results);
        if (results.length > 1) {
          console.log("[photo] Gemini consensus " + results.length +
            " models (" + why + ") score=" +
            photoCompletenessScore(merged).toFixed(1) + " " +
            JSON.stringify({
              species: merged.species_en, gender: merged.gender,
              weather: merged.weather, costume: merged.costume_en,
            }));
        }
        finish(resolve, merged);
      };
      const missingOnlyPvp = (merged) => Boolean(merged.gender &&
        merged.level != null && merged.iv &&
        (merged.cp != null || calculatePhotoCp(merged) != null) &&
        !(merged.pvp || []).length);
      // 目前這對全部結束（或逾時強制結束）後決定去向
      const advance = () => {
        if (settled || pending) return;
        clearTimers();
        if (results.length) {
          const merged = consensusVisionFields(results);
          if (photoCoreComplete(merged)) {
            finishConsensus("pair consensus complete");
          } else if (pairFailures > 0 &&
              pairIndex < modelPairs.length &&
              results.length < 4 &&
              !(results.length >= 3 && missingOnlyPvp(merged))) {
            launchNextPair("incomplete + failure");
          } else {
            finishConsensus("pair settled");
          }
          return;
        }
        if (pairIndex < modelPairs.length) {
          launchNextPair("pair failed");
        } else {
          finish(reject,
            lastError || new Error("Gemini models failed"));
        }
      };
      const onResult = (fields) => {
        if (settled) return;
        results.push(fields);
        if (!pending) { advance(); return; }
        if (consensusMs <= 0) { finishConsensus("first result"); return; }
        if (!consensusTimer) {
          const waitMs = Math.max(0, Math.min(consensusMs,
            pairDeadlineAt - Date.now(), deadline - Date.now()));
          console.log("[photo] Gemini pair result score=" +
            photoCompletenessScore(fields).toFixed(1) +
            ", consensus window " + waitMs + "ms for pair mate");
          consensusTimer = setTimeout(
            () => finishConsensus("consensus window"), waitMs);
        }
      };
      const onFailure = () => {
        if (settled) return;
        pairFailures++;
        if (!pending) advance();
        // 另一台還在跑：不加派，維持同時最多 2 台，
        // 等它成功／失敗／對逾時再決定
      };
      const launchNextPair = (why) => {
        if (settled) return;
        if (pairIndex >= modelPairs.length ||
            deadline - Date.now() < 500) {
          if (results.length) finishConsensus("no more pairs");
          else finish(reject,
            lastError || new Error("Gemini models failed"));
          return;
        }
        const models = modelPairs[pairIndex];
        pairIndex++;
        pairFailures = 0;
        generation++;
        const gen = generation;
        pairDeadlineAt = Math.min(deadline, Date.now() + pairMs);
        pending = models.length;
        console.log("[photo] Gemini pair " + pairIndex + "/" +
          modelPairs.length + " launched (" + why + "): " +
          models.join(" + "));
        for (const model of models) {
          attempt(model, pairDeadlineAt).then(
            (fields) => {
              if (gen !== generation) return;
              pending--; onResult(fields);
            },
            () => {
              if (gen !== generation) return;
              pending--; onFailure();
            });
        }
        // 每對最多 6 秒：逾時取消未回的台，視為失敗立刻
        // 下一對（已有不完整結果也一樣，advance 會判斷）
        pairTimer = setTimeout(() => {
          if (settled || gen !== generation) return;
          console.error("[photo] Gemini pair " + pairIndex +
            " timeout " + pairMs + "ms");
          generation++;
          pending = 0;
          pairFailures++;
          for (const c of controllers) c.abort();
          advance();
        }, Math.max(0, pairDeadlineAt - Date.now()));
      };
      launchNextPair("strongest pair first");
      pollSibling();
    });

    try {
      return await racePairs();
    } catch (e) {
      if (e && e.code === "SIBLING_COMPLETE") throw e;
      winner = false;
    }
    // 10 台強模型全失敗才掉 OCR（不重打、不打弱台）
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
let ocrWorkerReady = false; // warm 才拿來補視覺缺欄，冷啟動不拖
async function getOcrWorker() {
  if (!ocrWorkerPromise) {
    ocrWorkerPromise = (async () => {
      const Tesseract = (await import("tesseract.js")).default;
      const worker = await Tesseract.createWorker(["chi_tra", "eng"], 1, {
        cachePath: "/tmp",
      });
      ocrWorkerReady = true;
      return worker;
    })();
    ocrWorkerPromise.catch(() => {
      ocrWorkerPromise = null;
      ocrWorkerReady = false;
    });
  }
  return ocrWorkerPromise;
}
async function ocrRecognize(buf, opts) {
  const worker = await getOcrWorker();
  const o = opts || {};
  try {
    if (o.psm && worker.setParameters) {
      await worker.setParameters({ tessedit_pageseg_mode: String(o.psm) });
    }
    const options = o.rectangle ? { rectangle: o.rectangle } : undefined;
    // o.timeoutMs 是上限（裁切／視覺補欄不能被環境變數拉長）
    const timeoutMs = o.timeoutMs
      ? Math.min(envMs("PHOTO_OCR_TIMEOUT_MS", 12000), o.timeoutMs)
      : envMs("PHOTO_OCR_TIMEOUT_MS", 12000);
    const result = await raceTimeout(worker.recognize(buf, options),
      timeoutMs);
    const data = result && result.data;
    return data && data.text ? data.text : "";
  } finally {
    if (o.psm && worker.setParameters) {
      try {
        await worker.setParameters({ tessedit_pageseg_mode: "3" });
      } catch (e) {}
    }
  }
}
async function ocrImage(buf) {
  // OCR 冷啟動/辨識太慢就放棄（worker 背景繼續，下次 warm 就快），
  // 不要讓使用者等一分鐘才收到失敗訊息
  return ocrRecognize(buf);
}

// 圖片尺寸（PNG/JPEG/WebP/GIF header）：裁切座標換算用，不需影像函式庫
function imageSize(buf) {
  if (!buf || buf.length < 10) return null;
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  if (b.length >= 24 && b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (b.toString("ascii", 0, 3) === "GIF") {
    return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  }
  if (b.toString("ascii", 0, 4) === "RIFF" &&
      b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") {
      return { width: 1 + b.readUIntLE(24, 3),
               height: 1 + b.readUIntLE(27, 3) };
    }
    if (kind === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { width: 1 + (bits & 0x3fff),
               height: 1 + ((bits >> 14) & 0x3fff) };
    }
    if (kind === "VP8 ") {
      return { width: b.readUInt16LE(26) & 0x3fff,
               height: b.readUInt16LE(28) & 0x3fff };
    }
    return null;
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf &&
          marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: b.readUInt16BE(i + 5),
                 width: b.readUInt16BE(i + 7) };
      }
      const len = b.readUInt16BE(i + 2);
      if (len < 2) break;
      i += 2 + len;
    }
  }
  return null;
}

// Pokemod 截圖裁切區（比例座標，2026-12-22 烏波兩張實測版面）：
// 全圖 OCR 讀不到超巨大橫幅／♂／帕底亞（文字根本沒進 raw），
// 裁小區＋單行/區塊 PSM 重讀：banner=畫面中央體型橫幅、
// nameLeft=名稱列左段（性別符號＋物種名＋等級）、
// nameBar=名稱列整條（CP/IV）、overlay=上方覆蓋層（物種/等級/三圍/PvP）
const OCR_CROP_DEFS = [
  { name: "banner", psm: "7", x0: 0.12, x1: 0.88, y0: 0.26, y1: 0.44 },
  { name: "nameLeft", psm: "6", x0: 0.12, x1: 0.62, y0: 0.30, y1: 0.42 },
  { name: "nameBar", psm: "6", x0: 0.03, x1: 0.97, y0: 0.29, y1: 0.44 },
  { name: "overlay", psm: "6", x0: 0.15, x1: 0.85, y0: 0.04, y1: 0.27 },
];
function ocrCropRects(width, height) {
  if (!width || !height) return [];
  return OCR_CROP_DEFS.map((d) => {
    const left = Math.max(0, Math.floor(d.x0 * width));
    const top = Math.max(0, Math.floor(d.y0 * height));
    return {
      name: d.name, psm: d.psm, left, top,
      width: Math.min(width - left, Math.ceil((d.x1 - d.x0) * width)),
      height: Math.min(height - top, Math.ceil((d.y1 - d.y0) * height)),
    };
  });
}
// nameLeft 裁切的性別符號誤讀（2026-12-22 烏波 ♂ 實測）：
// 名稱列左段開頭、物種名前的 ♂ 被 tesseract 讀成貨幣符號
// ¥／¢／€（實例「¥ 馬波」「¢ 和」「¥miBwm30 CP550」、
// 「說 ¥ 馬 波 uvw30」符號前帶雜字、物種名被空白拆開）。
// 只在 nameLeft 裁切、且符號位於物種名前才認男，
// 全圖/其他裁切出現 ¥¢€ 不算（可能是雜訊/金額）。
// 雌性變體 ♀／우／o+ 明確出現時以雌性為準，不被貨幣符號蓋掉。
function genderFromNameLeftCrop(text) {
  const raw = String(text || "")
    .replace(/￥/g, "¥").replace(/￠/g, "¢");
  const firstLine = raw.split(/\n/)[0] || "";
  if (/♀|우|(?<![A-Za-z0-9])[oO]\+(?![A-Za-z0-9])/.test(firstLine)) {
    return "♀";
  }
  // 符號前可帶雜字（圖示/背景誤讀，如「說 ¥ 馬 波 uvw30」），
  // 後接物種名（中文可被空白拆開、或英文）；前綴不含數字，
  // 避免金額形狀「550¥」誤認
  if (/^[^\d¥¢€♂♀]{0,12}[¥¢€♂]\s*(?=[\u4e00-\u9fff](?:\s*[\u4e00-\u9fff])?|[A-Za-z])/
      .test(firstLine)) {
    return "♂";
  }
  // 實例「. PEE w29 ¢&1」：物種名整段被讀成亂碼、¢ 不在物種名前；
  // nameLeft 裁切裡只要出現 ¢（非金額形狀、前面不緊貼數字）就是 ♂
  if (/(?<![0-9])¢/.test(firstLine)) return "♂";
  return "";
}
// 裁切文字合併：banner 只補 size、nameLeft 補 gender 等空欄，
// 不覆蓋全圖已讀到的值；物種衝突時只補空欄不硬合。
// cropTexts 可為字串（舊呼叫）或 {name, text}（標明裁切區，
// ¥¢€ 誤讀性別只認 nameLeft）。
function mergeOcrCropFields(baseFields, cropTexts) {
  let fields = normalizePhotoFields(baseFields) ||
    normalizePhotoFields({});
  for (const entry of cropTexts || []) {
    const cropName = entry && typeof entry === "object"
      ? String(entry.name || "") : "";
    const text = entry && typeof entry === "object"
      ? String(entry.text || "") : entry;
    const crop = extractPhotoFields(text);
    if (cropName === "nameLeft" && !crop.gender) {
      crop.gender = genderFromNameLeftCrop(text);
    }
    const merged = mergePhotoFields(fields, crop);
    if (merged) { fields = normalizePhotoFields(merged); continue; }
    const c = normalizePhotoFields(crop);
    if (!c) continue;
    for (const key of ["species_en", "form_en", "costume_en", "gender",
                       "weather", "size"]) {
      if (!fields[key] && c[key]) fields[key] = c[key];
    }
    for (const key of ["cp", "level", "iv_percent", "iv"]) {
      if (fields[key] == null && c[key] != null) fields[key] = c[key];
    }
    if (!(fields.pvp || []).length && (c.pvp || []).length) {
      fields.pvp = c.pvp;
    }
    fields = normalizePhotoFields(fields);
  }
  return applyWooperSantaHatInference(fields);
}
// sharp 有裝就裁切＋放大 3 倍＋灰階正規化再 OCR（性別符號小、
// 橫幅白字壓綠地，放大預處理讀得到）；沒裝就用 tesseract
// rectangle 原圖裁切＋PSM，不讓部署因缺套件壞掉
let sharpPromise = null;
async function loadSharp() {
  if (!sharpPromise) {
    sharpPromise = import("sharp")
      .then((m) => m.default || m)
      .catch(() => null);
  }
  return sharpPromise;
}
async function ocrCrop(buf, rect, timeoutMs) {
  const sharp = await loadSharp();
  if (sharp) {
    try {
      const cropped = await sharp(buf)
        .extract({ left: rect.left, top: rect.top,
                   width: rect.width, height: rect.height })
        .resize({ width: rect.width * 3 })
        .grayscale().normalize().sharpen()
        .png().toBuffer();
      return await ocrRecognize(cropped,
        { psm: rect.psm, timeoutMs: timeoutMs || 8000 });
    } catch (e) {
      console.error("sharp crop failed, rectangle fallback:",
        e && e.message);
    }
  }
  return ocrRecognize(buf, {
    psm: rect.psm, timeoutMs: timeoutMs || 8000,
    rectangle: { left: rect.left, top: rect.top,
                 width: rect.width, height: rect.height },
  });
}
// 性別符號顏色判定（2026-12-22 使用者提供男女參考圖）：
// 名稱列物種名左邊 ♂ 是亮藍色、♀ 是粉紅色，OCR 讀符號常誤讀
// （¥¢€/우），改用 sharp 採樣該區像素數藍/粉，顏色決定性別，
// 判不出才 fallback OCR 文字。區域 x14–28% y30.5–35%：符號位置
// 隨物種名長度移動（實測烏波♂ x22–24%、信使鳥♀ x19–24%、
// 蛋蛋♀ x24–26.2%，舊區 x18–24% 切掉蛋蛋符號只剩粉 2）；
// 名稱列位置會上下移（信使鳥♂列 y30–32%、IV 紅字 y32.5–35%；
// 烏波/蛋蛋符號列 y32.5–34%），單縮 y 會切掉符號或留 IV 紅字：
// 信使鳥♂ log 藍301/粉616（粉全是 IV100% 紅字）判不出。
// 下緣縮到 34.5%，且粉只認洋紅（♀ b 明顯高於 g），IV 紅字
// （r 高、b 低）不算粉。實測：信使鳥♂藍296/粉0、信使鳥♀
// 藍0/粉196、蛋蛋♀藍0/粉47、烏波♂藍285/粉0、烏波陰天♂232/0。
const GENDER_COLOR_REGION = { x0: 0.14, x1: 0.28, y0: 0.305, y1: 0.345 };
function genderColorRect(width, height) {
  if (!width || !height) return null;
  const left = Math.floor(GENDER_COLOR_REGION.x0 * width);
  const top = Math.floor(GENDER_COLOR_REGION.y0 * height);
  return {
    left, top,
    width: Math.max(1, Math.ceil(
      (GENDER_COLOR_REGION.x1 - GENDER_COLOR_REGION.x0) * width)),
    height: Math.max(1, Math.ceil(
      (GENDER_COLOR_REGION.y1 - GENDER_COLOR_REGION.y0) * height)),
  };
}
// 像素分類：藍=亮青藍（b/g 都高且明顯高於 r），
// 粉=洋紅（r/b 都明顯高於 g）；深藍背景（b 高但 g 低）不算藍，
// IV100% 紅字（r 高、b 低）不算粉
function countGenderColorPixels(data, channels) {
  const ch = channels || 3;
  let blue = 0, pink = 0;
  for (let i = 0; i + 2 < data.length; i += ch) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (b > 140 && g > 100 && b > r + 50 && g > r + 40) blue++;
    else if (r > 110 && r > g + 40 && b > g + 40) pink++;
  }
  return { blue, pink };
}
// 連通元件過濾（2026-12-22 全部範例圖回歸量測）：名稱列位置
// 偏低時採樣區上半是藍天（蔓藤怪♂圖藍 1804，佔比守衛把真
// ♂ 一起擋掉）；藍天是貼左右邊的大片元件，符號是區內小元件
// （蔓藤怪♂符號元件 395、烏波♂ 49+43 碎片、蛋蛋♀ 41）。
// 貼左右邊或寬逾採樣區 55% 的元件是背景不計，其餘才算符號。
function analyzeGenderColorPixels(data, channels, width, height) {
  const ch = channels || 3;
  const total = width * height;
  if (!data || !total) return { blue: 0, pink: 0 };
  const masks = { blue: new Uint8Array(total), pink: new Uint8Array(total) };
  for (let i = 0; i < total; i++) {
    const r = data[i * ch], g = data[i * ch + 1], b = data[i * ch + 2];
    if (b > 140 && g > 100 && b > r + 50 && g > r + 40) masks.blue[i] = 1;
    else if (r > 110 && r > g + 40 && b > g + 40) masks.pink[i] = 1;
  }
  const kept = { blue: 0, pink: 0 };
  for (const key of ["blue", "pink"]) {
    const mask = masks[key];
    const seen = new Uint8Array(total);
    for (let start = 0; start < total; start++) {
      if (!mask[start] || seen[start]) continue;
      const comp = [];
      const stack = [start];
      seen[start] = 1;
      let minX = width, maxX = -1;
      while (stack.length) {
        const cur = stack.pop();
        comp.push(cur);
        const cx = cur % width, cy = Math.floor(cur / width);
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy],
                                [cx, cy + 1], [cx, cy - 1]]) {
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const ni = ny * width + nx;
          if (mask[ni] && !seen[ni]) {
            seen[ni] = 1;
            stack.push(ni);
          }
        }
      }
      if (minX <= 0 || maxX >= width - 1) continue;
      if (maxX - minX + 1 > width * 0.55) continue;
      kept[key] += comp.length;
    }
  }
  return kept;
}
function genderFromColorCounts(blue, pink, totalPixels) {
  const MIN = 12, RATIO = 2.5;
  // 特尺橫幅圖性別未顯示，採樣區是藍天（實測藍 1804–4494，
  // 佔區 17–44%），符號本身只佔 1.5–8%；佔比過高是背景不判，
  // 交給第二張截圖合併，避免橫幅圖誤判 ♂ 蓋掉真性別
  if (totalPixels && Math.max(blue, pink) > totalPixels * 0.12) return "";
  if (blue >= MIN && blue >= pink * RATIO) return "♂";
  if (pink >= MIN && pink >= blue * RATIO) return "♀";
  return "";
}
async function genderByColor(buf) {
  const sharp = await loadSharp();
  const size = imageSize(buf);
  if (!sharp || !size) return { gender: "", blue: 0, pink: 0 };
  const rect = genderColorRect(size.width, size.height);
  const { data, info } = await sharp(buf)
    .extract(rect).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const { blue, pink } = analyzeGenderColorPixels(
    data, info.channels, info.width, info.height);
  const total = info.width * info.height;
  return { gender: genderFromColorCounts(blue, pink, total), blue, pink };
}

// 天氣加成圖示判定（2026-12-22 信使鳥起風／烏波陰天實例）：
// 名稱列右上方白色圓圈圖示（約 x68–78% y25.5–34%；信使鳥圓心
// 約 x72% y28%，烏波圓心較低約 y30.5%，裁切下緣要到 34% 才不
// 切掉白圓），圓內圖騰顏色分天氣：黃=晴/多雲、深藍=雨、
// 淺藍=雪、青綠=起風、灰=陰/霧。沒白圓就沒加成，絕不依背景
// 天氣亂加（烏波雨天背景但無圖示＝無加成）。分類再用物種屬性
// 一致性過濾：圖示存在代表該天氣必加成此物種屬性，候選只剩
// 屬性對應天氣，單一候選直接定，雙候選靠圖騰顏色分。
// 2026-12-28 幸福蛋夜多雲：圖示中心 x 約 69.6%（烏波 71.6%），
  // 舊裁切 x0=0.68 切掉白圓左緣、圖騰從切口漏成背景 grey=0；
  // 裁切左移加寬到 x60–78% 兩種位置都完整包住白圓
const WEATHER_ICON_REGION = { x0: 0.60, x1: 0.78, y0: 0.25, y1: 0.35 };
function weatherIconRect(width, height) {
  if (!width || !height) return null;
  const left = Math.floor(WEATHER_ICON_REGION.x0 * width);
  const top = Math.floor(WEATHER_ICON_REGION.y0 * height);
  return {
    left, top,
    width: Math.max(1, Math.ceil(
      (WEATHER_ICON_REGION.x1 - WEATHER_ICON_REGION.x0) * width)),
    height: Math.max(1, Math.ceil(
      (WEATHER_ICON_REGION.y1 - WEATHER_ICON_REGION.y0) * height)),
  };
}
// 分析裁切像素：先找最大的亮色連通元件（白圓本體；天空雲朵／
// CP 數字等其他亮像素不算），再只數被白圓包住的圖騰像素，
// 避免藍天／草地背景污染藍/青/灰計數（烏波陰天圖示 bbox 曾被
// 天空亮像素撐滿整裁切，灰雲圖騰被草地青綠淹沒）
function analyzeWeatherIconPixels(data, channels, width, height) {
  const ch = channels || 3;
  const total = width * height;
  const empty = { present: false, light: 0, yellow: 0, deepBlue: 0,
    paleBlue: 0, teal: 0, grey: 0, greyBands: 0,
    glyphW: 0, glyphH: 0, glyphRing: 0,
    glyphTopSpan: 0, glyphTopX: 0, glyphBottomSpan: 0 };
  if (!data || !total) return empty;
  const px = (x, y) => {
    const i = (y * width + x) * ch;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const isLight = (r, g, b) =>
    Math.min(r, g, b) > 150 && Math.max(r, g, b) - Math.min(r, g, b) < 45;
  const lightMask = new Uint8Array(total);
  let lightCount = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = px(x, y);
      if (isLight(r, g, b)) {
        lightMask[y * width + x] = 1;
        lightCount++;
      }
    }
  }
  const light = lightCount / total;
  // 最大亮色連通元件＝白圓；實測信使鳥/烏波白圓佔裁切約 15%、
  // 無圖示烏波亮像素僅 0.5%
  const seen = new Uint8Array(total);
  let best = [];
  for (let start = 0; start < total; start++) {
    if (!lightMask[start] || seen[start]) continue;
    const comp = [];
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const cur = stack.pop();
      comp.push(cur);
      const cx = cur % width, cy = Math.floor(cur / width);
      for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy],
                              [cx, cy + 1], [cx, cy - 1]]) {
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const ni = ny * width + nx;
        if (lightMask[ni] && !seen[ni]) {
          seen[ni] = 1;
          stack.push(ni);
        }
      }
    }
    if (comp.length > best.length) best = comp;
  }
  if (light < 0.08 || best.length / total < 0.04) {
    return { ...empty, light };
  }
  const circle = new Set(best);
  let minX = width, maxX = -1, minY = height, maxY = -1;
  for (const i of best) {
    const x = i % width, y = Math.floor(i / width);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  // bbox 內從邊界出發、繞不過白圓的非白像素＝圓外背景，排除；
  // 剩下的非白像素才是被包住的圖騰
  const exterior = new Set();
  const queue = [];
  const seedExterior = (x, y) => {
    const i = y * width + x;
    if (!circle.has(i) && !exterior.has(i)) {
      exterior.add(i);
      queue.push(i);
    }
  };
  for (let x = minX; x <= maxX; x++) {
    seedExterior(x, minY);
    seedExterior(x, maxY);
  }
  for (let y = minY; y <= maxY; y++) {
    seedExterior(minX, y);
    seedExterior(maxX, y);
  }
  while (queue.length) {
    const cur = queue.pop();
    const cx = cur % width, cy = Math.floor(cur / width);
    for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy],
                            [cx, cy + 1], [cx, cy - 1]]) {
      if (nx < minX || ny < minY || nx > maxX || ny > maxY) continue;
      seedExterior(nx, ny);
    }
  }
  let yellow = 0, deepBlue = 0, paleBlue = 0, teal = 0, grey = 0;
  const greyRows = new Set();
  // 圖騰形狀（2026-12-22 全部範例圖量測）：遊戲圖示是深色線條
  // 圖騰不是彩色，晴=太陽放射（寬高都大、環狀像素多）、
  // 陰=雲朵（扁寬）、起風=風箏（窄高）。只靠顏色晴天圖騰
  // 全被算成 grey，烏波晴天三張全誤判陰天，必須看形狀。
  const glyphPts = [];
  const innerTotal = (maxX - minX + 1) * (maxY - minY + 1);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const i = y * width + x;
      if (circle.has(i) || exterior.has(i)) continue;
      const [r, g, b] = px(x, y);
      if (isLight(r, g, b)) continue;
      glyphPts.push([x, y]);
      if (r > 180 && g > 130 && b < 130 && r > b + 70) yellow++;
      // 灰色（低飽和）先判：陰天灰雲圖騰帶綠灰色，先判 teal
      // 會被青綠條件整批吃掉（烏波 grey 曾只剩 0.002）
      else if (Math.min(r, g, b) > 55 && Math.min(r, g, b) < 175 &&
               Math.max(r, g, b) - Math.min(r, g, b) < 40) {
        grey++;
        greyRows.add(Math.floor((y - minY) /
          Math.max(1, (maxY - minY + 1) / 6)));
      }
      else if (b > 100 && b > g + 30 && b > r + 50) deepBlue++;
      else if (b > 150 && g > 130 && r > 80 && b > r + 25) paleBlue++;
      else if (g > 80 && b > 80 && g > r + 20 && g >= b - 30) teal++;
    }
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const rad = Math.max(1, (maxX - minX) / 2);
  let glyphW = 0, glyphH = 0, glyphRing = 0;
  let glyphTopSpan = 0, glyphTopX = 0, glyphBottomSpan = 0;
  if (glyphPts.length) {
    const gx = glyphPts.map((p) => p[0]), gy = glyphPts.map((p) => p[1]);
    glyphW = (Math.max(...gx) - Math.min(...gx)) / rad;
    glyphH = (Math.max(...gy) - Math.min(...gy)) / rad;
    // 圖騰上下分佈（2026-12-28 幸福蛋夜多雲 vs 烏波夜晴實測）：
    // 夜多雲上四分之一只有雲右上小彎月（span .27、中心 x .58）、
    // 下四分之一雲身寬（span .91）；夜晴上四分之一彎月本體
    // （span .58、中心 x .35）、下 span .70。bbox 高寬比兩者
    // 重疊（.84 vs .91），靠分佈才分得開
    const gMinX = Math.min(...gx), gMaxX = Math.max(...gx);
    const gMinY = Math.min(...gy), gMaxY = Math.max(...gy);
    const gW = Math.max(1, gMaxX - gMinX + 1);
    const gH = Math.max(1, gMaxY - gMinY + 1);
    const topPts = glyphPts.filter((q) => q[1] < gMinY + gH * 0.25);
    const botPts = glyphPts.filter((q) => q[1] >= gMaxY - gH * 0.25 + 1);
    const spanOf = (pts) => pts.length
      ? (Math.max(...pts.map((q) => q[0])) -
         Math.min(...pts.map((q) => q[0])) + 1) / gW : 0;
    glyphTopSpan = spanOf(topPts);
    glyphBottomSpan = spanOf(botPts);
    glyphTopX = topPts.length
      ? (topPts.reduce((a, q) => a + q[0], 0) / topPts.length - gMinX) / gW
      : 0;
    glyphRing = glyphPts.filter(([x, y]) => {
      const dx = (x - cx) / rad, dy = (y - cy) / rad;
      return dx * dx + dy * dy > 0.25;
    }).length / glyphPts.length;
  }
  return {
    present: true, light,
    yellow: yellow / innerTotal, deepBlue: deepBlue / innerTotal,
    paleBlue: paleBlue / innerTotal, teal: teal / innerTotal,
    grey: grey / innerTotal, greyBands: greyRows.size,
    glyphW, glyphH, glyphRing,
    glyphTopSpan, glyphTopX, glyphBottomSpan,
  };
}
// 屬性代碼→加成天氣（同 parser TYPE_WEATHER）：
// 晴=火草地面、雨=水電蟲、多雲=一般岩石、陰=妖精格鬥毒、
// 起風=龍飛行超能力、雪=冰鋼、霧=惡幽靈
const TYPE_WEATHER_NAME = {
  j: "sunny", l: "sunny", e: "sunny",
  k: "rainy", m: "rainy", g: "rainy",
  a: "partly", f: "partly",
  r: "cloudy", b: "cloudy", d: "cloudy",
  p: "windy", c: "windy", n: "windy",
  o: "snow", i: "snow",
  q: "fog", h: "fog",
};
// 地區形態屬性與原形態不同時覆寫（帕底亞烏波毒/地面，非水/地面）
const FORM_TYPE_OVERRIDE = {
  "paldean wooper": "de", "alolan raichu": "mn", "alolan vulpix": "o",
  "alolan ninetales": "or", "alolan sandshrew": "oi",
  "alolan sandslash": "oi", "alolan diglett": "ei",
  "alolan dugtrio": "ei", "alolan meowth": "q", "alolan persian": "q",
  "alolan geodude": "fm", "alolan graveler": "fm", "alolan golem": "fm",
  "alolan grimer": "dq", "alolan muk": "dq", "alolan exeggutor": "lp",
  "alolan marowak": "jh", "galarian ponyta": "n",
  "galarian rapidash": "nr", "galarian slowpoke": "n",
  "galarian slowbro": "dn", "galarian slowking": "dn",
  "galarian farfetch'd": "b", "galarian weezing": "dr",
  "galarian mr. mime": "on", "galarian articuno": "nc",
  "galarian zapdos": "bc", "galarian moltres": "qc",
  "galarian corsola": "h", "galarian zigzagoon": "qa",
  "galarian linoone": "qa", "galarian darumaka": "o",
  "galarian darmanitan": "o", "galarian yamask": "eh",
  "galarian stunfisk": "ei", "hisuian growlithe": "jf",
  "hisuian arcanine": "jf", "hisuian voltorb": "ml",
  "hisuian electrode": "ml", "hisuian typhlosion": "jh",
  "hisuian qwilfish": "qd", "hisuian sneasel": "bd",
  "hisuian samurott": "kq", "hisuian lilligant": "lb",
  "hisuian zorua": "ah", "hisuian zoroark": "ah",
  "hisuian braviary": "nc", "hisuian sliggoo": "ip",
  "hisuian goodra": "ip", "hisuian avalugg": "of",
  "hisuian decidueye": "lb",
};
function speciesWeatherCandidates(fields) {
  const f = fields || {};
  const species = String(f.species_en || "").trim().toLowerCase();
  if (!species) return [];
  const formKey = (String(f.form_en || "").trim().toLowerCase() +
    " " + species).trim();
  let types = FORM_TYPE_OVERRIDE[formKey] || "";
  if (!types) {
    const sp = (parser.species || []).find(
      (s) => s.en.toLowerCase() === species);
    types = sp ? sp.types : "";
  }
  return [...new Set(String(types).split("")
    .map((t) => TYPE_WEATHER_NAME[t]).filter(Boolean))];
}
// 夜間圖示形狀（2026-12-28 烏波夜晴、幸福蛋夜多雲誤判陰天）：
// 夜晴＝彎月＋星星（glyphW 1.10/glyphH 1.00、高寬比 .91，
// 上四分之一 span .58/中心 x .35）；夜多雲＝雲＋右上小彎月
// （幸福蛋實測 glyphW 1.10/glyphH .93、高寬比 .84，上 span
// .27/中心 x .58、下 span .91）；陰天＝只有扁雲（glyphW
// 1.07-1.12/glyphH .69-.74、高寬比 .65-.66）。高寬比夜晴/
// 夜多雲重疊，必須先看上半部分佈：上窄且偏右＋下寬＝夜多雲
function weatherShapeKind(stats) {
  const s = stats || {};
  const gw = s.glyphW || 0, gh = s.glyphH || 0;
  if (!gw || !gh || (s.grey || 0) < 0.04) return "";
  const aspect = gh / gw;
  const topSpan = s.glyphTopSpan || 0, topX = s.glyphTopX || 0;
  const botSpan = s.glyphBottomSpan || 0;
  if (gw >= 0.9 && gw <= 1.3 && gh >= 0.75 && gh <= 1.1 &&
      topSpan > 0 && topSpan <= 0.42 && topX >= 0.45 &&
      botSpan >= 0.8) return "cloud-partly";
  if (gw >= 0.9 && gw <= 1.25 && gh >= 0.9 && aspect >= 0.82 &&
      aspect <= 1.15 &&
      !(topSpan > 0 && topSpan <= 0.42 && topX >= 0.45))
    return "moon-clear";
  if (gw >= 0.95 && gh >= 0.75 && gh <= 1.05 && aspect >= 0.72 &&
      aspect < 0.88) return "cloud-partly";
  if (gh < 0.9 && aspect < 0.72) return "flat-cloud";
  return "";
}
// 圖騰顏色給各天氣分數；多雲=黃太陽+灰雲、霧=灰色橫線多帶、
// 陰=灰雲團集中，靠 greyBands 粗分
function weatherIconScores(stats) {
  const s = stats || {};
  // 圖騰形狀實測（半徑為單位）：晴 glyphW 1.49-1.63/glyphH
  // 1.22-1.44/ring .31-.38；陰 glyphW 1.07-1.12/glyphH
  // .69-.74/ring .14-.15；起風 glyphW .82-.85/glyphH 1.25-1.30
  const gw = s.glyphW || 0, gh = s.glyphH || 0, ring = s.glyphRing || 0;
  const shape = weatherShapeKind(s);
  const radial = gw > 1.2 && gh > 1.0;
  const flat = gh > 0 && gh < 0.9;
  // 起風風箏窄高（實測 glyphW .82-.85）；雪天雪人兩圓疊
  // 較寬（glyphW 1.0/glyphH 1.43/ring .39，2026-12-23
  // 信使鳥雪天實測曾被 kite 條件誤判起風）
  const kite = gw > 0 && gw < 0.9 && gh > 0.9;
  const snowman = gw >= 0.92 && gw <= 1.15 && gh > 1.3 && ring > 0.3;
  return {
    sunny: (s.yellow || 0) + (radial ? ring : ring * 0.2) -
      (flat ? (s.grey || 0) * 0.5 : 0) +
      (shape === "moon-clear" ? (s.grey || 0) + 0.08 : 0),
    partly: Math.min(s.yellow || 0, (s.grey || 0) + 0.02) +
      ((s.yellow || 0) > 0.02 && (s.grey || 0) > 0.02 ? 0.05 : 0) +
      (shape === "cloud-partly" ? (s.grey || 0) + 0.08 : 0),
    rainy: s.deepBlue || 0,
    // 起風圖騰是青綠漩渦＋淺青高光，淺藍計數會灌給雪；
    // 有飽和青綠就扣雪分（信使鳥實測 teal .072/pale .087，
    // 舊算法雪 .101 反壓起風 .072 而判不出）
    snow: (s.paleBlue || 0) - (s.teal || 0) +
      (snowman ? ring * 0.2 : radial ? ring * 0.5 : 0),
    windy: (s.teal || 0) + (kite ? 0.05 : 0),
    cloudy: (s.grey || 0) * ((s.greyBands || 0) <= 3 ? 1 : 0.4) *
      (shape === "moon-clear" ? 0.2 :
       shape === "cloud-partly" ? 0.35 :
       flat ? 1.5 : radial ? 0.3 : 1),
    fog: (s.grey || 0) * ((s.greyBands || 0) >= 4 ? 1 : 0.4) *
      (flat ? 1.5 : 1),
  };
}
function weatherFromIconStats(stats, fields) {
  if (!stats || !stats.present) return "";
  const candidates = speciesWeatherCandidates(fields);
  // 屬性只對應一種天氣：圖示存在就定案（如蔓藤怪草→晴）
  if (candidates.length === 1) return candidates[0];
  const scores = weatherIconScores(stats);
  const pool = candidates.length ? candidates : Object.keys(scores);
  const ranked = pool.map((w) => [w, scores[w] || 0])
    .sort((a, b) => b[1] - a[1]);
  // 分數太低或前二太接近不猜；門檻依實測放寬（信使鳥起風
  // teal .072、烏波陰天 grey .069 都曾被舊門檻擋下）
  if (!ranked.length || ranked[0][1] < 0.02) return "";
  if (ranked[1] && ranked[0][1] < ranked[1][1] * 1.25 + 0.005) return "";
  return ranked[0][0];
}
async function weatherByIcon(buf, fields) {
  const sharp = await loadSharp();
  const size = imageSize(buf);
  if (!sharp || !size) return { weather: "", present: false, stats: null };
  const rect = weatherIconRect(size.width, size.height);
  const { data, info } = await sharp(buf)
    .extract(rect).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const stats = analyzeWeatherIconPixels(
    data, info.channels, info.width, info.height);
  return {
    weather: weatherFromIconStats(stats, fields),
    present: stats.present, stats,
  };
}

// 特尺橫幅像素判定（2026-12-22 信使鳥兩張合併 size 雙空）：
// 橫幅是半透明白字「超巨大！/超迷你！」壓在背景上（x33–62%
// y30.5–34%，位置隨名稱列上下移），OCR 常整段讀不到。改用
// 字形模板相關性：圖縮到寬 434 灰階，與兩種字形模板（107×30，
// Noto Sans CJK 30px 渲染）逐位置比對。17 張範例圖實測：
// 5 張超巨大 XXL 相關 .364–.663、XXS 模板 .196–.349、差距
// ≥.168；12 張非橫幅兩模板最高 .228。合成超迷你（alpha .55
// 疊非橫幅背景）XXS .371–.424、差距 ≥.107。門檻：勝者 ≥.34
// 且領先 ≥.10 才判，否則不猜（一張非特尺不亂加）。
// 部分字形（2026-12-23 使用者：都要看、有符號即可）：橫幅一邊
// 被寶可夢／背景吃掉時全模板分數被稀釋，另比對兩字片段
// 左段「超巨／超迷」(x0–58) 與右段「巨大／迷你」(x29–88)。
// 20 張範例圖實測：14 張非橫幅片段最高 .245、領先最高 .056；
// 6 張超巨大橫幅左段 .334–.729、右段 .427–.852、同段領先
// 左 ≥.125／右 ≥.213。片段門檻：勝者 ≥.29 且同段領先 ≥.08，
// 左右段判出不同體型視為衝突不判。單字「超」兩邊共用、
// 「巨／迷」單字非橫幅最高 .298，都不單獨判。
const SIZE_BANNER_TEMPLATE_W = 107, SIZE_BANNER_TEMPLATE_H = 30;
const SIZE_BANNER_TEMPLATES = {
  XXL: "AAAAAAAAAj8/AgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAk3Nw0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL//8LAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL///OgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv//wsAAAAASu/v7+/v7+/v7+/v79IAAAAAICcnJycnJycnJycnJycnJycnJycnJycnJwMAAAAAAAAAAAAAAAAAAAAz//80AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///CwAAAABP////////////////1AAAAADP////////////////////////////////EwAAAAAAAAAAAAAAAAAAADf//y4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD5fXz0AAAAAAAAL//8LAAAAAAAAAAAv/+0BAAAAXf/HAAAAAM////////////////////////////////8TAAAAAAAAAAAAAAAAAAAAPP//KQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApP//nwAAz//////////////LAAAAAGX/tAAAAABu/7gAAAAAAAAAw/+TAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK//8bAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACg//+bAADP/////////////8sAAAAAof96AAAAAID/pwAAAAAAAADD/5MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAF7//wcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJv//5YAAAAAAAAL//8LAAAAAAAAABb3/SYAAAAAnP+NAAAAAAAAAMP/kwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAc//xAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlf//kQAAAAAAAAv//wsAAAAAAAAAjv+tAAAAAADA/3MAAAAAAAAAw/+TAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH/9wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACJ//+EAAAAAAAAC///CwAAAAAAAFv/+zMAAAAAE/X/RQAAAAAAAADD////////////////////////fwAAAAAAAApLS0tLS0tLS0tLS7f/2ktLS0tLS0tLS0tLSxIAAAAAAAAAAAAAAAAAAHz//3cAc////////////////2Z4+v9xAADD2tX3//INAAAAAAAAAMP///////////////////////9/AAAAAAAAI///////////////////////////////////PwAAAAAAAAAAAAAAAAAAcP//awBz////////////////7///oQAAAI7////gUwAAAAAAAAAAw/+pMzMzMzMzMzMzMzMzMzPZ/38AAAAAAAAj//////////////////////////////////8/AAAAAAAAAAAAAAAAAABj//9eAAULCwsLC6T/ZwsLCwtw/4QBAAAAAAcMBAAAAAAAAAAAAADD/5MAAAAAAAAAAAAAAAAAAM//fwAAAAAAAAAAAAAAAAAAAAAAKf////oXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFf//1IAAAAAAAAAn/9fAAAAAAA1AAAAAAAAAAAAAAAAAAAAAAAAAMP/kwAAAAAAAAAAAAAAAAAAz/9/AAAAAAAAAAAAAAAAAAAAAAB0//78/3UAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASv//RQAABS4fAACf/18AAAAAAEXf39/f39/f39/f3zQAAAAAAAAAw/+TAAAAAAAAAAAAAAAAAADP/38AAAAAAAAAAAAAAAAAAAAAAL7/xrD/2QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+//85AAAd/+kAAJ//XwAAAAAAT///////////////OwAAAAAAAADD/5MAAAAAAAAAAAAAAAAAAM//fwAAAAAAAAAAAAAAAAAAAAAO+v9xR///PgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADH//ywAACX/3wAAn/9fAAAAAABP/88AAAAAAAAD//87AAAAAAAAAMP/kwAAAAAAAAAAAAAAAAAAz/9/AAAAAAAAAAAAAAAAAAAAAFv//x4B3P+jAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJf//IAAALf/WAACf////////F0//zwAAAAAAAAP//zsAAAAAAAAAw/+oLy8vLy8vLy8vLy8vLy/Y/38AAAAAAAAAAAAAAAAAAAAAy//IAAB1//suAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAY//8TAAA2/8wAAJ////////8XT//PAAAAAAAAA///OwAAAAAAAADD////////////////////////fwAAAAAAAAAAAAAAAAAAAET//2cAABT2/8UBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAz//wcAAEf/zwAAn/9fAAAAAABP/88AAAAAAAAD//87AAAAAAAAAMP///////////////////////9/AAAAAAAAAAAAAAAAAAAE1P/kBwAAAHz//2QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAW9vAAAAXf/+GwCf/18AAAAAAE//zwAAAAAAAAP//zsAAAAAAAAAw/+TAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHf//2cAAAAABtf/7RQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABz//+CAJ//XwAAAAAAT//PAAAAAAAAA///OwAAAAAAAADD/5MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9+//HAgAAAAAAQP//uAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI////Ajn/9fAAAAAABP//////////////87AAAAAAAAAMP/kwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIuj/9SsAAAAAAAAAoP//rwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP/b/9Wt/18AAAAAAEfj4+Pj4+Pj4+Pj4zUAAAAAAAAAw/+TAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACjk//9WAAAAAAAAAAAPzv//qAIAAAAAAAAAAAAAAAAAAAAAAABE4+FAAALy/ynA////XwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADD/5MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABD6v//egAAAAAAAAAAAAAV1///owgAAAAAAAAAAAAAAAAAAAAAANL//80AMv/oABLV///amGMzIhYLAQAAAAAAAAAAAAACBwAAD///////////////////////////////////AwAAAAAGiP7//3MAAAAAAAAAAAAAAAAb3///0y4AAAAAAAAAAAAAAAAAAAAA1P//zwCa/6YAAAZw7f///////////Pv5+fn6+/z9///OAQAP//////////////////////////////////8DAAACXN7///JZAAAAAAAAAAAAAAAAAAAj2f//+5odAAAAAAAAAAAAAAAAAABJ5eNED/b/QwAAAAAQWZHK+P///////////////////2QAAAM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OwAAAGH////KJAAAAAAAAAAAAAAAAAAAAAAIivz//VMAAAAAAAAAAAAAAAAAAAAAAAAAVMoBAAAAAAAAAAAADyAmKysrKysrKysrKysrCQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI7iXgEAAAAAAAAAAAAAAAAAAAAAAAAANNKFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQUAAAAAAAAAAAAAAAAAAAAAAAAA",
  XXS: "AAAAAAAAAj8/AgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAEDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL//8LAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSivgUAAAAAAAAAAAAAAFbTrwAAAAAAAAAAAAAAAAAAAAAAVuaSAAAAL/K2EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv//wsAAAAASu/v7+/v7+/v7+/v79IAAAAAJO//nwAAAAAANicAAAAAZ//TAAAAAAavXAkAAAAAAAAAAAC+/6kAAABy/+EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC///CwAAAABP////////////////1AAAAAAASv3/dwAAAIX/vAAAAABn/9MAAAAAXf/2GAAAAAAAAAAAKP//PwAAALX/lwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD5fXz0AAAAAAAAL//8LAAAAAAAAAAAv/+0BAAAAXf/HAAAAAAAAfv/8PwAAI/v/RgAAAGf/0wAAAADL/48AAAAAAAAAAACU/9UAAAAJ8/9NAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApP//nwAAz//////////////LAAAAAGX/tAAAAABu/7gAAAAAAAACwf/dBAAAnP/PAQAAZ//TAAAAO//3GQAAAAAAAAAAH/n/YQAAAFX/+AsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACg//+bAADP/////////////8sAAAAAof96AAAAAID/pwAAAAAAAAAeyC4AAAAg+/9OAABn/9MAAAC6/5AAAAAAAAAAAACh/9sDAAAAr//DFxcXFxcXFxcXFxcYHAAAAAAAAAAAAAAAAAAAAJv//5YAAAAAAAAL//8LAAAAAAAAABb3/SYAAAAAnP+NAAAAAAAAAAAADwQAAACl/8UAAGf/0wAAQP/yFQAAAAAAAAAALP3/XAAAABP5////////////////////ogAAAAAAAAAAAAAAAAAAlf//kQAAAAAAAAv//wsAAAAAAAAAjv+tAAAAAADA/3MAAACP////////4jEAADb/5RMAZ//TAACs/3kAAAAAAAAAAAPH//cDAAAAgf////////////////////+CAAAAAAAAAAAAAAAAAACJ//+EAAAAAAAAC///CwAAAAAAAFv/+zMAAAAAE/X/RQAAAI/////////LBAAAAE8FAABn/9MAAAJJBwAAAAAAAAAAd///8wAAAA3u/4UAAAAAp/+TAAAAAADY/1EAAAAAAAAAAAAAAAAAAHz//3cAc////////////////2Z4+v9xAADD2tX3//INAAAAAAAAAFv/+CoLDw8PDw8PD3H/1g8PDw8PDw8PAwAAACz4///zAAAAfP/1FQAAAACn/5MAAAAABfv/IAAAAAAAAAAAAAAAAAAAcP//awBz////////////////7///oQAAAI7////gUwAAAAAAAAAV7P93ALP///////////////////////8/AAAU3P/7//MAACb3/48AAAAAAKf/kwAAAAAp/+sAAAAAAAAAAAAAAAAAAABj//9eAAULCwsLC6T/ZwsLCwtw/4QBAAAAAAcMBAAAAAAAAAAAAKf/yQMAs////////////////////////z8ACMX/+3T/8wAAwf/rEwAAAAAAp/+TAAAAAFX/tQAAAAAAAAAAAAAAAAAAAFf//1IAAAAAAAAAn/9fAAAAAAA1AAAAAAAAAAAAAAAAAAAAAABT//gqAAAAAAAAAAAR6/////5YAAAAAAAAAABY//9uM//zAABE7F0AAAAAAACn/5MAAAAFMY9cAAAAAAAAAAAAAAAAAAAASv//RQAABS4fAACf/18AAAAAAEXf39/f39/f39/f3zQAAAAAG+z/dwAAAAAAAAAAAJP///////g9AAAAAAAAAALQogAz//MAAAAcAACRqkoAAKf/kwAWre0RAAAAAAAAAAAAAAAAAAAAAAA+//85AAAd/+kAAJ//XwAAAAAAT///////////////OwAAABjP/8oDAAADAAAAAAAx/P6u/+DV/+0nAAAAAAAAADcIADP/8wAAAAAABvH/WwAAp/+TAALf/3YAAAAAAAAAAAAAAAAAAAAAADH//ywAACX/3wAAn/9fAAAAAABP/88AAAAAAAAD//87AAAAxf///////+w3AAAAD9r/jmf/0x7l/90WAAAAAAAAAAAAM//zAAAAAABI//kPAACn/5MAAHf/4gQAAAAAAAAAAAAAAAAAAAAAJf//IAAALf/WAACf////////F0//zwAAAAAAAAP//zsAAABk/+vj4+T//yEAAAGv/9EHZ//TAC/y/8gJAAAAAAAAAAAz//MAAAAAAJj/tgAAAKf/kwAAFPj/VQAAAAAAAAAAAAAAAAAAAAAY//8TAAA2/8wAAJ////////8XT//PAAAAAAAAA///OwAAAA0aAAAAMf/pAAAAi//3KwBn/9MAAEX6/60BAAAAAAAAADP/8wAAAAAB5/9kAAAAp/+TAAAAo//EAAAAAAAAAAAAAAAAAAAAAAz//wcAAEf/zwAAn/9fAAAAAABP/88AAAAAAAAD//87AAAAAAAAAAB8/7EAAIf//2wAAGf/0wAAAF///4kAAAAAAAAAM//zAAAAAD7//BUAAACn/5MAAAA4//8sAAAAAAAAAAAAAAAAAAAAAW9vAAAAXf/+GwCf/18AAAAAAE//zwAAAAAAAAP//zsAAAAAAAAAAMf/bQWV//+TAAAAZ//TAAAAAIn//1wAAAAAAAAz//MAAAAAs/+5AAAAAKf/kwAAAADc/38AAAAAAAAAAAAAAAAAAAAAAAAAAABz//+CAJ//XwAAAAAAT//PAAAAAAAAA///OwAAAAAAAAAk/foixf//oQEAAABn/9MAAAAAArX/9i8AAAAAADP/8wAAAC7//0QAAAAAp/+TAAAAAI3/0gAAAAAAAAAAAAAAAAAAAAAAAAAAAI////Ajn/9fAAAAAABP//////////////87AAAAAAAAAJ//sQCF/48CAAAAAGf/0wAAAAAAEuHIGAAAAAAAM//zAAABwv/MAAAAAACn/5MAAAAAP///GAAAAAAAAAAAAAAAAAAAAAAAAAAAwP/b/9Wt/18AAAAAAEfj4+Pj4+Pj4+Pj4zUAAAAAAAAh+/+WAABGAAAAAAAAZ//TAAAAAAAAJwgAAAAAAAAz//MAAGf//0EAAAAAAKf/kwAAAAAH+P9TAAAAAAAAAAAAAAAAAABE4+FAAALy/ynA////XwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA77///91AAAAAAAAAABn/9MAAAAAAAAAAAAAAAAAADP/8wAAE6OiAAAAAAAAp/+TAAAAAAC7pi4AAAAAAAAAAAAAAAAAANL//80AMv/oABLV///amGMzIhYLAQAAAAAAAAAAAAACBwAAAACI//pz9P+dKgAAAAAAAChjUgAAAAAAAAAAAAAAAAAAM//zAAAAAAYAAAAAAACn/5MAAAAAAAEAAAAAAAAAAAAAAAAAAAAA1P//zwCa/6YAAAZw7f///////////Pv5+fn6+/z9///OAQAAdf7/cQA88f//vIJZMR8XDwkKDBIZISs3RFVmBAAAAAAz//MAAAAAAAAAAAAAALT/jgAAAAAAAAAAAAAAAAAAAAAAAAAAAABJ5eNED/b/QwAAAAAQWZHK+P///////////////////2QAAaD//6sAAAAjlfT//////////////////////7QAAAAAADP/8wAAAAAAAAAj+vf7//9qAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVMoBAAAAAAAAAAAADyAmKysrKysrKysrKysrCQAAXf6SAwAAAAAAEVyIs9nl7vf+/fr39PHq49rOVwAAAAAAM//zAAAAAAAAAADH///+vQ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKMzEAAAAAAAAAACY/NhEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
};
const SIZE_BANNER_SEGMENTS = [
  { key: "", x0: 0, x1: SIZE_BANNER_TEMPLATE_W },
  { key: "Left", x0: 0, x1: 59 },
  { key: "Right", x0: 29, x1: 89 },
];
const sizeBannerTemplateCache = {};
function sizeBannerTemplate(size, segment) {
  const cacheKey = size + segment.key;
  if (!sizeBannerTemplateCache[cacheKey]) {
    const raw = Buffer.from(SIZE_BANNER_TEMPLATES[size], "base64");
    const tw = segment.x1 - segment.x0, th = SIZE_BANNER_TEMPLATE_H;
    const vals = new Float64Array(tw * th);
    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) {
        vals[y * tw + x] = raw[y * SIZE_BANNER_TEMPLATE_W + segment.x0 + x];
      }
    }
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const centered = Float64Array.from(vals, (v) => v - mean);
    const norm = Math.sqrt(centered.reduce((a, v) => a + v * v, 0));
    sizeBannerTemplateCache[cacheKey] = { centered, norm, tw };
  }
  return sizeBannerTemplateCache[cacheKey];
}
// data=灰階（channels 1）或 RGB raw，寬應約 434（模板比例）
function analyzeSizeBannerPixels(data, channels, width, height) {
  const ch = channels || 1;
  const scores = { XXL: -1, XXS: -1, XXLLeft: -1, XXSLeft: -1,
                   XXLRight: -1, XXSRight: -1 };
  if (!data || !width || !height) return scores;
  const lum = new Float64Array(width * height);
  for (let i = 0; i < width * height; i++) {
    lum[i] = ch === 1 ? data[i]
      : 0.299 * data[i * ch] + 0.587 * data[i * ch + 1] +
        0.114 * data[i * ch + 2];
  }
  const th = SIZE_BANNER_TEMPLATE_H;
  for (const size of ["XXL", "XXS"]) {
    for (const segment of SIZE_BANNER_SEGMENTS) {
      const { centered, norm, tw } = sizeBannerTemplate(size, segment);
      let best = -1;
      for (let oy = Math.floor(height * 0.28);
           oy <= height * 0.345 && oy + th <= height; oy += 2) {
        for (let ox = Math.floor(width * 0.28);
             ox <= width * 0.40 &&
             ox + SIZE_BANNER_TEMPLATE_W <= width; ox += 2) {
          let sum = 0;
          for (let y = 0; y < th; y++) {
            const row = (oy + y) * width + ox + segment.x0;
            for (let x = 0; x < tw; x++) sum += lum[row + x];
          }
          const mean = sum / (tw * th);
          let dot = 0, sq = 0;
          for (let y = 0; y < th; y++) {
            const row = (oy + y) * width + ox + segment.x0, trow = y * tw;
            for (let x = 0; x < tw; x++) {
              const d = lum[row + x] - mean;
              dot += centered[trow + x] * d;
              sq += d * d;
            }
          }
          const corr = dot / (norm * (Math.sqrt(sq) || 1));
          if (corr > best) best = corr;
        }
      }
      scores[size + segment.key] = best;
    }
  }
  return scores;
}
function sizeFromBannerScores(scores) {
  const s = scores || {};
  const xxl = s.XXL || 0, xxs = s.XXS || 0;
  if (xxl >= 0.34 && xxl >= xxs + 0.10) return "XXL";
  if (xxs >= 0.34 && xxs >= xxl + 0.10) return "XXS";
  // 部分字形：全橫幅沒過門檻時，兩字片段（超巨／巨大／超迷／
  // 迷你）任一段清楚也算；左右段意見不同就不猜
  const verdicts = new Set();
  for (const key of ["Left", "Right"]) {
    const segXxl = s["XXL" + key] || 0, segXxs = s["XXS" + key] || 0;
    if (segXxl >= 0.29 && segXxl >= segXxs + 0.08) verdicts.add("XXL");
    if (segXxs >= 0.29 && segXxs >= segXxl + 0.08) verdicts.add("XXS");
  }
  return verdicts.size === 1 ? [...verdicts][0] : "";
}
async function sizeByBanner(buf) {
  const sharp = await loadSharp();
  if (!sharp || !buf) return { size: "", scores: null };
  const { data, info } = await sharp(buf)
    .resize({ width: 434 }).grayscale().removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const scores = analyzeSizeBannerPixels(
    data, info.channels, info.width, info.height);
  return { size: sizeFromBannerScores(scores), scores };
}

// 全圖 OCR＋缺欄裁切重讀：size/gender 缺跑 banner+nameLeft，
// 物種/等級/IV 缺跑 overlay，CP/gender 仍缺跑 nameBar。
// 兩張截圖是特尺，但 XXL/XXS 必須由橫幅裁切讀出來，不用張數猜；
// 一張截圖橫幅區讀不到字就維持非特尺。
async function ocrImageFields(buf, bannerPromise, pixelPromises) {
  // 像素檢查（橫幅／性別顏色／天氣圖示）與全圖 OCR 平行跑，
  // 不等 OCR 文字回來才逐個解圖；天氣分類等欄位齊了再判。
  // 視覺路徑已平行啟動的像素 promise 直接重用，不重解圖。
  const pixelPromise = Promise.all([
    (bannerPromise || sizeByBanner(buf)).catch((e) => {
      console.error("size banner failed:", e && e.message);
      return { size: "", scores: null };
    }),
    ((pixelPromises && pixelPromises.genderPromise) ||
      genderByColor(buf)).catch((e) => {
      console.error("gender color failed:", e && e.message);
      return { gender: "", blue: 0, pink: 0 };
    }),
    ((pixelPromises && pixelPromises.weatherPromise) ||
      weatherByIcon(buf, null)).catch((e) => {
      console.error("weather icon failed:", e && e.message);
      return { weather: "", present: false, stats: null };
    }),
  ]);
  const text = await ocrImage(buf);
  let fields = extractPhotoFields(text);
  const [byBanner0, byColor0, byIcon0] = await pixelPromise;
  // 橫幅像素先判特尺（OCR 讀不到超巨大/超迷你時補；判到也讓
  // 下面性別顏色守衛知道這是橫幅圖、不套背景顏色）
  if (!fields.size) {
    try {
      const byBanner = byBanner0;
      const sc = byBanner.scores || {};
      console.log("[photo-ocr] size-banner xxl=" +
        (sc.XXL || 0).toFixed(3) + " xxs=" + (sc.XXS || 0).toFixed(3) +
        " xxlL=" + (sc.XXLLeft || 0).toFixed(3) +
        " xxsL=" + (sc.XXSLeft || 0).toFixed(3) +
        " xxlR=" + (sc.XXLRight || 0).toFixed(3) +
        " xxsR=" + (sc.XXSRight || 0).toFixed(3) +
        " size=" + (byBanner.size || "-"));
      if (byBanner.size) fields.size = byBanner.size;
    } catch (e) {
      console.error("size banner failed:", e && e.message);
    }
  }
  // 顏色先判性別（藍男粉女）；判不出維持 OCR 文字結果，
  // 後面裁切重讀再補
  let genderFromColor = "";
  try {
    const byColor = byColor0;
    console.log("[photo-ocr] gender-color blue=" + byColor.blue +
      " pink=" + byColor.pink + " gender=" + (byColor.gender || "-"));
    // 特尺橫幅圖性別還沒顯示，顏色判到的是背景（蔓藤怪橫幅
    // 圖藍元件 132 會誤判 ♂），橫幅已讀到就不套顏色性別
    if (byColor.gender && !fields.size) {
      fields.gender = byColor.gender;
      genderFromColor = byColor.gender;
    }
  } catch (e) {
    console.error("gender color failed:", e && e.message);
  }
  // 天氣加成圖示：白圓存在才加天氣，沒圖示維持空（背景不算）；
  // 先存圖示統計，物種可能要等裁切補齊後才分類得準
  let weatherIconStats = null;
  try {
    const byIcon = { ...byIcon0,
      weather: byIcon0.stats
        ? weatherFromIconStats(byIcon0.stats, fields) : "" };
    weatherIconStats = byIcon.stats;
    const st = byIcon.stats || {};
    console.log("[photo-ocr] weather-icon present=" + byIcon.present +
      " light=" + (st.light || 0).toFixed(3) +
      " teal=" + (st.teal || 0).toFixed(3) +
      " yellow=" + (st.yellow || 0).toFixed(3) +
      " blue=" + (st.deepBlue || 0).toFixed(3) +
      " pale=" + (st.paleBlue || 0).toFixed(3) +
      " grey=" + (st.grey || 0).toFixed(3) +
      " weather=" + (byIcon.weather || "-"));
    if (byIcon.weather) fields.weather = byIcon.weather;
  } catch (e) {
    console.error("weather icon failed:", e && e.message);
  }
  const size = imageSize(buf);
  const cropTexts = [];
  if (size) {
    const rects = Object.fromEntries(
      ocrCropRects(size.width, size.height).map((r) => [r.name, r]));
    const plan = [];
    if (!fields.size || !fields.gender) plan.push("banner", "nameLeft");
    // CP 弧在寶可夢上方、與覆蓋層同區（67% LVL／ATK|DEF|STA），
    // CP 缺失也要跑 overlay 裁切重讀，不能只跑名稱列 nameBar
    // （嘟嘟 IV67 CP 漏讀：全圖讀到百分比、CP/三圍沒進來）
    if (!fields.species_en || fields.level == null || !fields.iv ||
        fields.cp == null) {
      plan.push("overlay");
    }
    for (const name of [...new Set(plan)]) {
      try {
        const cropText = await ocrCrop(buf, rects[name]);
        cropTexts.push({ name, text: cropText });
        fields = mergeOcrCropFields(fields, [{ name, text: cropText }]);
      } catch (e) {
        console.error("ocr crop failed:", name, e && e.message);
      }
      if (fields.size && fields.gender && fields.species_en &&
          fields.level != null && fields.iv &&
          fields.cp != null) break;
    }
    if (!fields.gender || fields.cp == null) {
      try {
        const cropText = await ocrCrop(buf, rects.nameBar);
        cropTexts.push({ name: "nameBar", text: cropText });
        fields = mergeOcrCropFields(fields,
          [{ name: "nameBar", text: cropText }]);
      } catch (e) {
        console.error("ocr crop failed: nameBar", e && e.message);
      }
    }
  }
  if (!fields.weather && weatherIconStats) {
    fields.weather = weatherFromIconStats(weatherIconStats, fields);
  }
  // 裁切後才讀到特尺橫幅：顏色性別是橫幅圖背景誤判，撤掉
  // 交給第二張截圖合併（性別較晚顯示、橫幅已消失）
  if (fields.size && genderFromColor &&
      fields.gender === genderFromColor) {
    fields.gender = "";
  }
  applyWooperSantaHatInference(fields);
  return { fields, text, cropTexts };
}

const WEATHER_WORD = {
  sunny: "☀️", rainy: "☔️", partly: "⛅", cloudy: "☁️",
  windy: "🪁", snow: "⛄️", fog: "🌫️",
};

// 體型橫幅 OCR 變體：超巨大常被讀成超巨太／超臣大／起巨大，
// 超迷你常被讀成超述你／超迷爾；英文 It's huge/tiny 也認。
// 部分字也算（2026-12-23 使用者：有符號即可）：只讀到超巨／
// 巨大就是 XXL、超迷／迷你就是 XXS。守衛：迷你龍／迷你冰／
// 迷你芙是物種名、極巨大地是招式名，都不是橫幅，不誤判。
const SIZE_XXL_RE =
  /(?:超|起|趙)[巨臣][大太犬天]|超大[!！]|超巨|(?<!極)巨大|it'?s\s*huge|its\s*huge|\bhuge\b/i;
const SIZE_XXS_RE =
  /(?:超|起|趙)[迷述谜][你妳尔兒爾]|超迷|迷你(?![龍龙冰芙])|it'?s\s*tiny|its\s*tiny|\btiny\b/i;

// 性別符號 OCR 變體：♂ 常被讀成 σ/δ/↗/o7，♀ 常被讀成 우/o+
function genderFromText(value) {
  const g = String(value || "").trim().toLowerCase();
  if (!g) return "";
  if (/♀|우|雌性|女性|female|\(f\)|(?<![a-z0-9])o\+/.test(g) ||
      g === "f" || g === "女") return "♀";
  if (/♂|⚦|↗|σ|δ|雄性|男性|male|\(m\)|(?<![a-z0-9])o7/.test(g) ||
      g === "m" || g === "男") return "♂";
  if (/⚲|無性別|genderless/.test(g)) return "⚲";
  return "";
}

// 中文物種名依字數分組（3–5 字、全中文）：OCR 把蔓藤怪讀成
// 莫藤怪／瘟藤怪這種差 1 字的模糊比對用
const ZH_SPECIES_BY_LENGTH = new Map();
for (const sp of parser.species || []) {
  if (!sp.zh || sp.zh.length < 3 || sp.zh.length > 5 ||
      !/^[\u4e00-\u9fff]+$/.test(sp.zh)) continue;
  if (!ZH_SPECIES_BY_LENGTH.has(sp.zh.length)) {
    ZH_SPECIES_BY_LENGTH.set(sp.zh.length, []);
  }
  ZH_SPECIES_BY_LENGTH.get(sp.zh.length).push(sp);
}

// 從 OCR 文字抽欄位：名稱（中文或英文）、CP、IV、等級、性別、PvP。
// Pokemod 覆蓋層形狀（2026-12-22 信使鳥實例）：
//   信使鳥 / 100% LVL 11.0 / ATK 15 | DEF 15 | STA 15 /
//   信使鳥: LL#714 GL#1 UL#1 / 超巨大！
// CP 被橫幅蓋住沒有 CP 字樣，靠等級＋三圍公式補 CP（344）。
// PvP 列的物種標籤（信使鳥: LL#…、土王: UL#1）不是主怪名稱行，
// 圖鑑資訊行（#0225 信使鳥 圖鑑…）更不能被當成一隻怪輸出。
function extractPhotoFields(ocrText) {
  const raw = String(ocrText || "");
  // 全形英數/標點轉半形（１００％ ＬＶＬ １１．０、＃、：），
  // 中文字間常被 OCR 塞空格（烏 波、超 巨 大），先黏回去再比對
  const squashed = raw
    .replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/　/g, " ")
    .replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, "$1")
    .replace(/士王/g, "土王"); // OCR 常把土王讀成士王
  const lines = squashed.split(/\n+/);
  const lineStarts = [];
  {
    let pos = 0;
    for (const line of squashed.split("\n")) {
      lineStarts.push(pos);
      pos += line.length + 1;
    }
  }
  const lineOf = (idx) => {
    let li = 0;
    for (let i = 0; i < lineStarts.length; i++) {
      if (lineStarts[i] <= idx) li = i;
    }
    return li;
  };

  const cpM = squashed.match(/\bC\s*P\s*[:.]?\s*(\d{2,5})\b/i);
  // CP 00 之類 <= 0 是沒讀到，不是 CP 0（公式／第二張再補）
  const cp = cpM ? validPhotoCp(cpM[1]) : null;
  // 等級：LVL 11.0 / LVL11.5 / L V L 11 / LUL 11 / 1VL 11 / LEVEL 11 /
  // LV 11 / LV11 / 等級11 / 100% 11.0（LVL 三個字母全被 OCR 吃掉）。
  // 小數點常被讀成逗號（11,0）；OCR 把 LVL 讀成 LV1/LVI 時
  // （LV1 11.0）不能把那個 1 當等級，順序上先認這種形狀。
  // 只接受 1–51 的整數/半級，讀到 11.3 之類貼近半級的吸附回去。
  const parseLevel = (txt) => {
    const n = Number(String(txt).replace(",", "."));
    if (!Number.isFinite(n) || n < 1 || n > 51) return null;
    const snapped = Math.round(n * 2) / 2;
    return Math.abs(n - snapped) <= 0.15 ? snapped : null;
  };
  const levelPatterns = [
    /\bL\s*[VU]\s*L\s*[:.]?\s*(\d{1,2}(?:[.,]\d)?)/i,
    /\bLV[1I]\s+(\d{1,2}(?:[.,]\d)?)/i,
    /\b[1I]\s*V\s*L\s*[:.]?\s*(\d{1,2}(?:[.,]\d)?)/i,
    /\bLEVEL\s*[:.]?\s*(\d{1,2}(?:[.,]\d)?)/i,
    /等[級级]\s*[:.]?\s*(\d{1,2}(?:[.,]\d)?)/,
    /\bLV\s*[:.]\s*(\d{1,2}(?:[.,]\d)?)/i,
    /\bLV\s+(\d{1,2}(?:[.,]\d)?)/i,
    /\bLV(\d{1,2}(?:[.,]\d)?)\b/i,
    /%\s*(\d{1,2}[.,][05])\b/,
  ];
  let lvM = null;
  let level = null;
  for (const re of levelPatterns) {
    const m = squashed.match(re);
    if (!m) continue;
    const parsed = parseLevel(m[1]);
    if (parsed != null) { lvM = m; level = parsed; break; }
  }
  // 三圍標籤：ATK 15 | DEF 15 | STA 15（分隔符/空格 OCR 亂讀都認）
  const ivLabel = (labels) => {
    const re = new RegExp(
      "(?:" + labels + ")\\s*[:=]?\\s*(\\d{1,2})\\b", "i");
    const m = squashed.match(re);
    return m ? Number(m[1]) : null;
  };
  const atk = ivLabel("A\\s*T\\s*K|ATTACK|攻擊");
  const def = ivLabel("D\\s*E\\s*F|DEFENSE|防禦");
  const sta = ivLabel("S\\s*T\\s*A|STAMINA|耐力");
  let labelIv = atk != null && def != null && sta != null
    ? [atk, def, sta] : null;
  if (!labelIv) {
    // 標籤被 OCR 吃成單字母：A 15 D 9 S 6（順序固定才認，
    // 避免一般英文 A/D/S 字母誤湊三圍）
    const m = squashed.match(
      /\bA\s*[:=]?\s*(\d{1,2})\b[^\d]{0,12}?\bD\s*[:=]?\s*(\d{1,2})\b[^\d]{0,12}?\bS\s*[:=]?\s*(\d{1,2})\b/i);
    if (m) labelIv = [Number(m[1]), Number(m[2]), Number(m[3])];
  }
  if (!labelIv && (level != null || /\d{1,3}\s*%/.test(squashed))) {
    // 標籤全掉只剩分隔三圍：15 | 9 | 6（要有等級／百分比錨點，
    // 且三個值都在 0–15，避免日期／排名誤認）
    const m = squashed.match(
      /(?:^|\s)(\d{1,2})\s*\|\s*(\d{1,2})\s*\|\s*(\d{1,2})(?:\s|$)/);
    if (m && [m[1], m[2], m[3]].every((v) => Number(v) <= 15)) {
      labelIv = [Number(m[1]), Number(m[2]), Number(m[3])];
    }
  }
  const ivM = squashed.match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})/);
  // IV%：狀態列電量等 % 也會被 OCR 讀進來，優先取最靠近
  // 等級/三圍標籤的那個 %，沒有錨點才取第一個
  const pctMatches = [...squashed.matchAll(/(\d{1,3})\s*%/g)];
  const anchorIdx = [lvM, cpM].filter(Boolean)
    .map((m) => m.index)
    .concat(atk != null ? [squashed.search(/A\s*T\s*K|攻擊/i)] : [])
    .filter((i) => i >= 0);
  let pctM = null;
  if (pctMatches.length && anchorIdx.length) {
    pctM = pctMatches.reduce((best, m) => {
      const dist = Math.min(...anchorIdx.map((a) => Math.abs(a - m.index)));
      const bestDist = Math.min(
        ...anchorIdx.map((a) => Math.abs(a - best.index)));
      return dist < bestDist ? m : best;
    });
  } else if (pctMatches.length) {
    pctM = pctMatches[0];
  }
  if (!pctM) {
    // 覆蓋層百分比的 % 被 OCR 吃掉：IV67 LVL35（IV 後接斜線
    // 三圍 IV 15/9/6 不是百分比，守衛排除）
    const ivPctM = squashed.match(
      /\bIV\s*[:.]?\s*(\d{1,3})\b(?!\s*\/)/i);
    if (ivPctM && Number(ivPctM[1]) <= 100) pctM = ivPctM;
  }
  let ivPercent = pctM ? Number(pctM[1]) : null;
  // 三圍優先序：ATK/DEF/STA 標籤 > 15/15/15 斜線 > 百分比推回
  // （100% 就是 15/15/15、0% 就是 0/0/0）；誤讀超出 15 且
  // 百分比 100% 時以百分比修正，公式補 CP 才不會整行消失
  let iv = labelIv ||
    (ivM ? [Number(ivM[1]), Number(ivM[2]), Number(ivM[3])] : null);
  const ivValid = iv && iv.every((v) =>
    Number.isInteger(v) && v >= 0 && v <= 15);
  if (ivPercent === 100 && !ivValid) iv = [15, 15, 15];
  else if (ivPercent === 0 && !ivValid) iv = [0, 0, 0];
  else if (iv && !ivValid) iv = null;
  // 三圍齊全但 % 對不上（狀態列電量 56% 被當 IV%）：以三圍推回 %
  if (iv && iv.every((v) => Number.isInteger(v) && v >= 0 && v <= 15)) {
    const derived = Math.round((iv[0] + iv[1] + iv[2]) / 45 * 100);
    if (ivPercent == null || Math.abs(ivPercent - derived) > 1) {
      ivPercent = derived;
    }
  }

  // 性別候選：符號 ♂/♀/⚲ 之外，OCR 常把 ♂ 讀成 σ/δ、♀ 讀成 우，
  // 也認男/女/雄性/雌性/male/female/(M)/(F)/無性別。主怪確定後
  // 取離主怪名最近的候選，避免 PvP 列或雜訊裡的符號搶走。
  const genderCandidates = [];
  for (const m of squashed.matchAll(
      /♂|♀|⚲|⚦|↗|σ|δ|우|無性別|雄性|雌性|男性|女性|(?<![\u4e00-\u9fff])[男女](?![\u4e00-\u9fff])|\bfemale\b|\bmale\b|\bgenderless\b|\([MF]\)|(?<![A-Za-z0-9])[oO]7(?![0-9])|(?<![A-Za-z0-9])[oO]\+(?![A-Za-z0-9])/gi)) {
    const g = genderFromText(m[0]);
    if (g) genderCandidates.push({ gender: g, idx: m.index });
  }
  const hwM = squashed.match(/\bH(?:XXL|XXS|XL|XS)?\s*\/\s*W(?:XXL|XXS|XL|XS)?\b/i);
  const size = hwM ? hwM[0].replace(/\s+/g, "").toUpperCase()
    : SIZE_XXL_RE.test(squashed) ? "XXL"
    : SIZE_XXS_RE.test(squashed) ? "XXS" : "";

  // PvP 排名與該列標籤物種（信使鳥: LL#714…、土王: UL#1）：
  // 標籤在排名同一列、排名之前的那個物種名
  const rankMatches = [...squashed.matchAll(/\b(LL|LC|GL|UL|ML)\s*#\s*(\d+)/g)];
  const speciesMentions = [];
  for (const sp of parser.species || []) {
    for (const name of [sp.zh, sp.en]) {
      if (!name || name.length < 2) continue;
      let idx = squashed.indexOf(name);
      while (idx !== -1) {
        speciesMentions.push({ sp, name, idx, end: idx + name.length });
        idx = squashed.indexOf(name, idx + 1);
      }
    }
  }
  // 模糊中文物種名（2026-12-22 實測）：蔓藤怪被 OCR 讀成莫藤怪／
  // 瘟藤怪，只認 exact 時主怪消失、PvP 列的巨蔓藤被當主怪。
  // 3–5 字中文候選與物種名差 exactly 1 字、且只有一隻物種符合
  // 才認；候選必須是整段中文（前後不是中文字，或前面是地區形態
  // 前綴、後面接裝扮／體型橫幅），避免一般中文詞被誤認成怪。
  {
    const isCjk = (c) => c >= "\u4e00" && c <= "\u9fff";
    const costumeWords = Object.keys(COSTUME_EN);
    for (let i = 0; i < squashed.length; i++) {
      if (!isCjk(squashed[i])) continue;
      for (let len = 3; len <= 5; len++) {
        const cand = squashed.slice(i, i + len);
        if (cand.length < len || ![...cand].every(isCjk)) continue;
        const prev = squashed[i - 1] || "";
        const next = squashed[i + len] || "";
        const leftOk = !isCjk(prev) ||
          /(帕底亞|阿羅拉|伽勒爾|洗翠)$/
            .test(squashed.slice(Math.max(0, i - 3), i));
        const rest = squashed.slice(i + len);
        const rightOk = !isCjk(next) ||
          costumeWords.some((w) => rest.startsWith(w)) ||
          SIZE_XXL_RE.test(rest.slice(0, 4)) ||
          SIZE_XXS_RE.test(rest.slice(0, 4));
        if (!leftOk || !rightOk) continue;
        if (speciesMentions.some((m) =>
            i < m.end && i + len > m.idx)) continue;
        const hits = (ZH_SPECIES_BY_LENGTH.get(len) || []).filter((sp) => {
          let diff = 0;
          for (let k = 0; k < len; k++) {
            if (sp.zh[k] !== cand[k] && ++diff > 1) return false;
          }
          return diff === 1;
        });
        if (hits.length !== 1) continue;
        speciesMentions.push({
          sp: hits[0], name: cand, idx: i, end: i + len, fuzzy: true,
        });
      }
    }
  }
  const pvpRaw = rankMatches.map((pm) => {
    const li = lineOf(pm.index);
    // 標籤沿用同列最近的物種名（土王: GL#3357 UL#1 兩列都是土王）
    const segStart = lineStarts[li] || 0;
    const label = speciesMentions
      .filter((m) => m.idx >= segStart && m.end <= pm.index)
      .sort((a, b) => b.end - a.end || b.name.length - a.name.length)[0];
    return { league: pm[1], rank: Number(pm[2]),
             labelEn: label ? label.sp.en : "" };
  });

  // 主怪名稱：覆蓋層錨點（等級/CP/三圍/%）附近的物種名；
  // PvP 列標籤與圖鑑資訊行的物種名不算主怪（除非只剩它們）
  const isPvpLabel = (m) => {
    const after = squashed.slice(m.end, m.end + 24);
    if (/^\s*[:：]\s*(LL|LC|GL|UL|ML)\s*#/i.test(after)) return true;
    const line = lines[lineOf(m.idx)] || "";
    return /\b(LL|LC|GL|UL|ML)\s*#\d+/.test(line) &&
      !/\bLV[LI1]?\b|等級|%|\bCP\b|A\s*T\s*K/i.test(line);
  };
  const isPokedexLine = (m) => {
    const line = lines[lineOf(m.idx)] || "";
    return /圖鑑|pok[eé]dex/i.test(line) ||
      /^\s*#\d{3,4}\b/.test(line) ||
      /分類|身高|體重|特性/.test(line);
  };
  const anchors = anchorIdx.concat(pctM ? [pctM.index] : []);
  const pickSpecies = (pool) => {
    if (!pool.length) return null;
    if (anchors.length) {
      const anchor = Math.min(...anchors);
      const before = pool.filter((m) => m.end <= anchor + 40);
      if (before.length) {
        return before.sort((a, b) =>
          Math.abs(anchor - a.end) - Math.abs(anchor - b.end) ||
          b.name.length - a.name.length)[0];
      }
      return pool.sort((a, b) =>
        Math.abs(a.idx - anchor) - Math.abs(b.idx - anchor) ||
        b.name.length - a.name.length)[0];
    }
    // 沒錨點取最早出現的（主怪名在覆蓋層最上面），不是最後一個
    // （最後一個常是 PvP 列的進化型，如土王）
    return pool.sort((a, b) => a.idx - b.idx ||
      b.name.length - a.name.length)[0];
  };
  let main = pickSpecies(speciesMentions.filter(
    (m) => !isPvpLabel(m) && !isPokedexLine(m)));
  if (!main) {
    // 只剩 PvP 列標籤（如 OCR 只讀到「信使鳥: LL#714 GL#1 UL#1」）：
    // Pokemod PvP 框第一列是主怪、後面才是進化型，取最早的標籤，
    // 絕不能讓進化標籤（巨蔓藤: UL#3059）搶成主怪。
    // 只剩進化列、且 CP 與該物種公式對不上（CP1278 是蔓藤怪
    // LV20、不是巨蔓藤的 1731；2026-12-23 小炭仔 CP550 LV33
    // 只讀到大炭車／巨炭山列、大炭車公式 1361 對不上）時寧可
    // 不認主怪，留給裁切重讀／第二張截圖合併補齊，也不要
    // 輸出錯誤的進化型＋被公式改錯的 CP。不限單一標籤：
    // 第一列（主怪列）被 OCR 吃掉時剩下的全是進化列。
    const labelPool = speciesMentions
      .filter((m) => !isPokedexLine(m))
      .sort((a, b) => a.idx - b.idx);
    const candidate = labelPool[0] || null;
    if (candidate) {
      const calcCp = cp != null && level != null && iv
        ? calculatePhotoCp({
            species_en: candidate.sp.en, level, iv,
          })
        : null;
      if (!(calcCp != null && calcCp !== cp)) {
        main = candidate;
      }
    }
  }
  // 沒有任何覆蓋層證據（CP/等級/三圍/%/PvP/體型全無）：
  // 只是圖鑑資訊行或物種名，不輸出成一隻怪
  const hasEvidence = cp != null || level != null || iv != null ||
    ivPercent != null || pvpRaw.length > 0 || Boolean(size);
  if (!hasEvidence) main = null;
  const species = main ? main.sp : null;
  // 地區形態中文前綴（帕底亞烏波）／英文前綴（Paldean Wooper）
  let formEn = "";
  if (main) {
    const before = squashed.slice(Math.max(0, main.idx - 12), main.idx);
    const zhForm = before.match(/(帕底亞|阿羅拉|伽勒爾|洗翠)\s*$/);
    const enForm = before.match(/(Paldean|Alolan|Galarian|Hisuian)\s+$/i);
    const formZh = { "帕底亞": "Paldean", "阿羅拉": "Alolan",
                     "伽勒爾": "Galarian", "洗翠": "Hisuian" };
    if (zhForm) formEn = formZh[zhForm[1]];
    else if (enForm) {
      formEn = enForm[1][0].toUpperCase() +
        enForm[1].slice(1).toLowerCase();
    }
  }
  let gender = "";
  if (genderCandidates.length) {
    const refIdx = main ? main.idx : (lvM ? lvM.index : 0);
    gender = genderCandidates.slice().sort((a, b) =>
      Math.abs(a.idx - refIdx) - Math.abs(b.idx - refIdx))[0].gender;
  }
  // 裝扮：OCR 文字裡有寫才抽（蔓藤怪（聖誕花圈）、Tangrowth
  // (Holiday Wreath)、蝴蝶結…），長詞優先（聖誕花圈 > 花圈）。
  // 文字沒寫時依 OCR_COSTUME_TABLE（330 種組合）推論：物種只有
  // 一種已知裝扮才補，多種不猜；OCR 回覆本來就有「裝扮看不出來
  // 請確認」提醒兜底。
  let costumeEn = "";
  {
    const zhWords = Object.keys(COSTUME_EN)
      .sort((a, b) => b.length - a.length);
    for (const word of zhWords) {
      // 裝扮詞落在物種名裡面不算（鈴鐺響的鈴鐺、哭哭面具的面具）
      let idx = squashed.indexOf(word);
      while (idx !== -1 && speciesMentions.some((m) =>
          idx >= m.idx && idx < m.end)) {
        idx = squashed.indexOf(word, idx + 1);
      }
      if (idx !== -1) {
        costumeEn = COSTUME_EN[word];
        break;
      }
    }
    if (!costumeEn) {
      const enWords = Object.keys(COSTUME_ALIASES)
        .sort((a, b) => b.length - a.length);
      const lower = squashed.toLowerCase();
      for (const word of enWords) {
        if (new RegExp("\\b" + word.replace(/ /g, "\\s+") + "\\b")
            .test(lower)) {
          costumeEn = COSTUME_ALIASES[word];
          break;
        }
      }
    }
    if (!costumeEn && species) {
      // 帕底亞烏波聖誕帽（Winter Holiday 已知扮裝、OCR 看不到）；
      // 任意 IV（不只 IV100）CP＋等級＋三圍公式 exact match 時
      // 推論（例 CP531 LV29 IV100、CP355 LV24 IV47），欄位缺失/
      // 對不上不猜；形態由 normalize 依聖誕帽判定 Paldean。
      // OCR 回覆的裝扮提醒照舊保留。
      // 要排在通用表前面：烏波在表裡只有 Fashionable 一種，
      // 先查通用表會把聖誕帽烏波誤推成 Fashionable。
      if (species.en === "Wooper" &&
          applyWooperSantaHatInference({
            species_en: "Wooper", form_en: formEn, costume_en: "",
            gender, cp, level, iv, iv_percent: ivPercent,
          }).costume_en) {
        costumeEn = "Santa Hat";
      } else {
        // 通用推論：330 種組合全表，物種只有一種已知裝扮才補
        // （含活動已知蔓藤怪花圈／信使鳥蝴蝶結），多種不猜。
        costumeEn = inferOcrCostume(species.en, formEn);
      }
    }
  }
  const pvp = pvpRaw.map((p) => ({
    league: p.league, rank: p.rank,
    species_en: p.labelEn || (species ? species.en : ""),
    evolution_en: p.labelEn && species &&
        p.labelEn.toLowerCase() !== species.en.toLowerCase()
      ? p.labelEn : "",
  }));
  return {
    species_en: species ? species.en : "",
    form_en: formEn, costume_en: costumeEn, gender, weather: "", size,
    cp, level,
    iv_percent: ivPercent,
    iv,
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


// 進化家族（2026-12-23 使用者要求看圖鑑記憶進去 LINE：常把進化
// 前後搞混）。全圖鑑 #0001-#1025 每隻的進化前一階圖鑑編號
// （0=家族起點），來源 PokeAPI pokemon_species.csv
// evolves_from_species_id（2026-12-23 抓取）。由此推家族成員、
// 直系進化前／後，normalize 用 CP 公式在家族內交叉核對主怪：
// 模型把進化列當主怪時，即使 PvP 標籤沒讀全，CP 公式唯一吻合
// 家族直系成員就換回（小炭仔 CP550 被認成大炭車即此型）。
const EVOLUTION_PARENT_BY_DEX = (
  "0,1,2,0,4,5,0,7,8,0,10,11,0,13,14,0,16,17,0,19,0,21,0,23,172,25,0,27,0,29,30,0,32,33,173,35,0,37,174" +
  ",39,0,41,0,43,44,0,46,0,48,0,50,0,52,0,54,0,56,0,58,0,60,61,0,63,64,0,66,67,0,69,70,0,72,0,74,75,0,7" +
  "7,0,79,0,81,0,0,84,0,86,0,88,0,90,0,92,93,0,0,96,0,98,0,100,0,102,0,104,236,236,0,0,109,0,111,440,0," +
  "0,0,116,0,118,0,120,439,0,238,239,240,0,0,0,129,0,0,0,133,133,133,0,0,138,0,140,0,446,0,0,0,0,147,14" +
  "8,0,0,0,152,153,0,155,156,0,158,159,0,161,0,163,0,165,0,167,42,0,170,0,0,0,0,175,0,177,0,179,180,44," +
  "298,183,438,61,0,187,188,0,0,191,0,0,194,133,133,0,79,0,0,360,0,0,204,0,0,95,0,209,0,123,0,0,0,0,216" +
  ",0,218,0,220,0,0,223,0,458,0,0,228,117,0,231,137,0,0,0,236,0,0,0,0,113,0,0,0,0,246,247,0,0,0,0,252,2" +
  "53,0,255,256,0,258,259,0,261,0,263,0,265,266,265,268,0,270,271,0,273,274,0,276,0,278,0,280,281,0,283" +
  ",0,285,0,287,288,0,290,290,0,293,294,0,296,0,0,0,300,0,0,0,304,305,0,307,0,309,0,0,0,0,406,0,316,0,3" +
  "18,0,320,0,322,0,0,325,0,0,328,329,0,331,0,333,0,0,0,0,0,339,0,341,0,343,0,345,0,347,0,349,0,0,0,353" +
  ",0,355,0,433,0,0,0,361,0,363,364,0,366,366,0,0,0,371,372,0,374,375,0,0,0,0,0,0,0,0,0,0,0,387,388,0,3" +
  "90,391,0,393,394,0,396,397,0,399,0,401,0,403,404,0,315,0,408,0,410,0,412,412,0,415,0,0,418,0,420,0,4" +
  "22,190,0,425,0,427,200,198,0,431,0,0,434,0,436,0,0,0,0,0,0,443,444,0,0,447,0,449,0,451,0,453,0,0,456" +
  ",0,0,459,215,82,108,112,114,125,126,176,193,133,133,207,221,233,281,299,356,361,0,0,0,0,0,0,0,0,0,0," +
  "0,0,0,0,0,0,0,495,496,0,498,499,0,501,502,0,504,0,506,507,0,509,0,511,0,513,0,515,0,517,0,519,520,0," +
  "522,0,524,525,0,527,0,529,0,0,532,533,0,535,536,0,0,0,540,541,0,543,544,0,546,0,548,0,0,551,552,0,55" +
  "4,0,0,557,0,559,0,0,562,0,564,0,566,0,568,0,570,0,572,0,574,575,0,577,578,0,580,0,582,583,0,585,0,0," +
  "588,0,590,0,592,0,0,595,0,597,0,599,600,0,602,603,0,605,0,607,608,0,610,611,0,613,0,0,616,0,0,619,0," +
  "0,622,0,624,0,0,627,0,629,0,0,0,633,634,0,636,0,0,0,0,0,0,0,0,0,0,0,0,0,650,651,0,653,654,0,656,657," +
  "0,659,0,661,662,0,664,665,0,667,0,669,670,0,672,0,674,0,0,677,0,679,680,0,682,0,684,0,686,0,688,0,69" +
  "0,0,692,0,694,0,696,0,698,133,0,0,0,0,704,705,0,0,708,0,710,0,712,0,714,0,0,0,0,0,0,0,722,723,0,725," +
  "726,0,728,729,0,731,732,0,734,0,736,737,0,739,0,0,742,0,744,0,0,747,0,749,0,751,0,753,0,755,0,757,0," +
  "759,0,761,762,0,0,0,0,767,0,769,0,0,772,0,0,0,0,0,0,0,0,0,782,783,0,0,0,0,0,789,790,790,0,0,0,0,0,0," +
  "0,0,0,0,0,803,0,0,0,0,808,0,810,811,0,813,814,0,816,817,0,819,0,821,822,0,824,825,0,827,0,829,0,831," +
  "0,833,0,835,0,837,838,0,840,840,0,843,0,0,846,0,848,0,850,0,852,0,854,0,856,857,0,859,860,264,52,222" +
  ",83,122,562,0,868,0,0,0,872,0,0,0,0,0,878,0,0,0,0,0,0,885,886,0,0,0,0,891,0,0,0,0,0,0,234,123,217,55" +
  "0,215,211,0,0,906,907,0,909,910,0,912,913,0,915,0,917,0,919,0,921,922,0,924,0,926,0,928,929,0,0,932," +
  "933,0,935,935,0,938,0,940,0,942,0,944,0,946,0,948,0,0,951,0,953,0,955,0,957,958,0,960,0,0,963,0,965," +
  "0,0,0,969,0,971,0,0,974,0,0,0,57,194,203,206,625,0,0,0,0,0,0,0,0,0,0,0,0,0,996,997,0,999,0,0,0,0,0,0" +
  ",0,0,0,0,840,0,1012,0,0,0,0,884,1011,0,0,0,0,0,0"
).split(",").map(Number);
const EVOLUTION_CHILDREN_BY_DEX = {};
EVOLUTION_PARENT_BY_DEX.forEach((parent, i) => {
  if (parent) (EVOLUTION_CHILDREN_BY_DEX[parent] =
    EVOLUTION_CHILDREN_BY_DEX[parent] || []).push(i + 1);
});
function speciesDexByName(name) {
  const raw = String(name || "").trim();
  if (!raw) return 0;
  const zh = (parser.species || []).find((sp) => sp.zh === raw);
  if (zh) return zh.dex;
  const key = normalizeSpeciesKey(raw);
  const sp = (parser.species || []).find(
    (x) => normalizeSpeciesKey(x.en) === key);
  return sp ? sp.dex : 0;
}
function evolutionAncestors(dex) {
  const out = [];
  let cur = EVOLUTION_PARENT_BY_DEX[dex - 1] || 0;
  while (cur) { out.push(cur); cur = EVOLUTION_PARENT_BY_DEX[cur - 1] || 0; }
  return out;
}
function evolutionDescendants(dex) {
  const out = [];
  const queue = [...(EVOLUTION_CHILDREN_BY_DEX[dex] || [])];
  while (queue.length) {
    const cur = queue.shift();
    out.push(cur);
    queue.push(...(EVOLUTION_CHILDREN_BY_DEX[cur] || []));
  }
  return out;
}
// 直系進化關係（進化前／進化後，含跨世代如蔓藤怪→巨蔓藤、
// 帕底亞烏波→土王）；分支兄弟（伊布各進化型彼此）不算直系，
// CP 巧合吻合兄弟型不換主怪，避免誤換。
function isEvolutionRelative(dexA, dexB) {
  if (!dexA || !dexB || dexA === dexB) return false;
  return evolutionAncestors(dexA).includes(dexB) ||
    evolutionAncestors(dexB).includes(dexA);
}
function evolutionFamily(nameOrDex) {
  const dex = typeof nameOrDex === "number"
    ? nameOrDex : speciesDexByName(nameOrDex);
  if (!dex || dex < 1 || dex > EVOLUTION_PARENT_BY_DEX.length) return null;
  const nameOf = (d) => (parser.species[d - 1] || {}).en || "";
  const ancestors = evolutionAncestors(dex);
  const root = ancestors.length ? ancestors[ancestors.length - 1] : dex;
  return {
    dex, name: nameOf(dex),
    parent: EVOLUTION_PARENT_BY_DEX[dex - 1] || 0,
    parentName: nameOf(EVOLUTION_PARENT_BY_DEX[dex - 1] || 0),
    children: (EVOLUTION_CHILDREN_BY_DEX[dex] || []).map(nameOf),
    ancestors: ancestors.map(nameOf),
    descendants: evolutionDescendants(dex).map(nameOf),
    family: [root, ...evolutionDescendants(root)].map(nameOf),
  };
}

// CP 補算：超巨大／超迷你橫幅會蓋住 CP 條，截圖只剩等級＋IV 時，
// 用 GO 種族值＋CPM 公式補 CP（缺失補算，讀到的 CP 與公式不符也校正）。
// 種族值來源 pokemon-go-api pokedex（2026-12-22 抓取，#0902 該來源缺，
// 用 PvPoke gamemaster 雄性幽尾玄魚）；地區形態／形態／Mega 種族值不同另表。
const BASE_STATS_BY_DEX = (
  "118,111,128;151,143,155;198,189,190;116,93,118;158,126,151;223,173,186;94,121,127;126,155,153;171,20"+
  "7,188;55,55,128;45,80,137;167,137,155;63,50,120;46,75,128;169,130,163;85,73,120;117,105,160;166,154,"+
  "195;103,70,102;161,139,146;112,60,120;182,133,163;110,97,111;167,153,155;112,96,111;193,151,155;126,"+
  "120,137;182,175,181;86,89,146;117,120,172;180,173,207;105,76,130;137,111,156;204,156,191;107,108,172"+
  ";178,162,216;96,109,116;169,190,177;80,41,251;156,90,295;83,73,120;161,150,181;131,112,128;153,136,1"+
  "55;202,167,181;121,99,111;165,146,155;100,100,155;179,143,172;109,78,67;167,134,111;92,78,120;150,13"+
  "6,163;122,95,137;191,162,190;148,82,120;207,138,163;136,93,146;227,166,207;101,82,120;130,123,163;18"+
  "2,184,207;195,82,93;232,117,120;271,167,146;137,82,172;177,125,190;234,159,207;139,61,137;172,92,163"+
  ";207,135,190;97,149,120;166,209,190;132,132,120;164,164,146;211,198,190;170,127,137;207,162,163;109,"+
  "98,207;177,180,216;165,121,93;223,169,137;124,115,141;158,83,111;218,140,155;85,121,163;139,177,207;"+
  "135,90,190;190,172,233;116,134,102;186,256,137;186,67,102;223,107,128;261,149,155;85,232,111;89,136,"+
  "155;144,193,198;181,124,102;240,181,146;109,111,120;173,173,155;107,125,155;233,149,216;90,144,137;1"+
  "44,186,155;224,181,137;193,197,137;108,137,207;119,141,120;174,197,163;140,127,190;222,171,233;60,12"+
  "8,487;183,169,163;181,165,233;129,103,102;187,156,146;123,110,128;175,147,190;137,112,102;210,184,15"+
  "5;192,205,120;218,170,172;223,151,163;198,158,163;206,154,163;238,182,163;198,183,181;29,85,85;237,1"+
  "86,216;165,174,277;91,91,134;104,114,146;205,161,277;232,182,163;246,179,163;153,136,163;155,153,111"+
  ";207,201,172;148,140,102;220,186,155;221,159,190;190,169,330;192,236,207;253,185,207;251,181,207;119"+
  ",91,121;163,135,156;263,198,209;300,182,214;210,210,225;92,122,128;122,155,155;168,202,190;116,93,11"+
  "8;158,126,151;223,173,186;117,109,137;150,142,163;205,188,198;79,73,111;148,125,198;67,88,155;145,15"+
  "6,225;72,118,120;107,179,146;105,73,120;161,124,172;194,178,198;106,97,181;146,137,268;77,53,85;75,7"+
  "9,137;69,32,207;67,116,111;139,181,146;134,89,120;192,146,163;114,79,146;145,109,172;211,169,207;169"+
  ",186,181;37,93,172;112,152,225;167,176,172;174,179,207;67,94,111;91,120,146;118,183,181;136,112,146;"+
  "55,55,102;185,135,181;154,94,163;75,66,146;152,143,216;261,175,163;126,240,216;175,87,155;177,180,21"+
  "6;167,154,155;136,91,134;60,106,382;182,133,172;108,122,137;161,205,181;131,128,225;143,184,163;148,"+
  "272,181;137,85,155;212,131,207;184,138,163;236,181,172;17,396,85;234,179,190;189,146,146;142,93,155;"+
  "236,144,207;118,71,120;139,191,137;90,69,137;181,138,225;118,156,146;127,69,111;197,141,181;128,90,1"+
  "28;148,226,163;148,226,163;152,83,128;224,144,181;194,194,181;107,98,207;214,185,207;198,180,198;192"+
  ",131,177;40,83,146;64,64,111;173,207,137;153,91,128;135,101,128;151,99,128;157,193,216;129,169,496;2"+
  "41,195,207;235,171,251;180,235,225;115,93,137;155,133,172;251,207,225;193,310,235;239,244,214;210,21"+
  "0,225;124,94,120;172,120,137;223,169,172;130,87,128;163,115,155;240,141,190;126,93,137;156,133,172;2"+
  "08,175,225;96,61,111;171,132,172;58,80,116;142,128,186;75,59,128;60,77,137;189,98,155;60,77,137;98,1"+
  "62,155;71,77,120;112,119,155;173,176,190;71,77,120;134,78,172;200,121,207;106,61,120;185,124,155;106"+
  ",61,120;175,174,155;79,59,99;117,90,116;237,195,169;93,87,120;192,150,172;74,110,155;241,144,155;104"+
  ",92,155;159,145,190;290,166,284;80,126,104;199,112,156;153,73,1;92,42,162;134,81,197;179,137,232;99,"+
  "54,176;209,114,302;36,71,137;82,215,102;84,79,137;132,127,172;141,136,137;155,141,137;121,141,137;15"+
  "8,198,155;198,257,172;78,107,102;121,152,155;123,78,120;215,127,172;167,129,155;147,150,155;143,166,"+
  "163;143,166,163;186,131,137;80,99,172;140,159,225;171,39,128;243,83,172;136,68,277;175,87,347;119,79"+
  ",155;194,136,172;151,203,172;125,122,155;171,188,190;116,116,155;162,78,128;134,99,137;205,168,190;1"+
  "56,74,137;221,115,172;76,132,128;141,201,181;222,124,177;196,118,177;178,153,207;178,153,207;93,82,1"+
  "37;151,141,242;141,99,125;224,142,160;77,124,120;140,229,155;105,150,165;152,194,200;176,100,128;222"+
  ",174,181;29,85,85;192,219,216;139,139,172;161,189,155;138,65,127;218,126,162;70,162,85;124,234,120;1"+
  "36,163,223;175,170,181;246,120,163;41,86,216;95,95,137;162,162,190;95,90,172;137,132,207;182,176,242"+
  ";133,135,111;197,179,146;211,179,146;162,203,225;81,128,125;134,93,128;172,155,163;277,168,216;96,13"+
  "2,120;138,176,155;257,228,190;179,309,190;179,309,190;143,285,190;228,246,190;268,212,190;270,228,20"+
  "5;270,228,205;284,170,213;210,210,225;345,115,137;119,110,146;157,143,181;202,188,216;113,86,127;158"+
  ",105,162;222,151,183;112,102,142;150,139,162;210,186,197;101,58,120;142,94,146;234,140,198;80,73,153"+
  ";162,119,188;45,74,114;160,100,184;117,64,128;159,95,155;232,156,190;91,109,120;243,185,155;218,71,1"+
  "67;295,109,219;76,195,102;94,286,155;53,83,120;141,180,155;185,98,172;59,83,102;149,190,172;94,172,1"+
  "55;132,67,146;221,114,198;108,92,128;170,153,172;103,105,183;169,143,244;205,143,181;117,80,207;180,"+
  "102,312;130,105,146;156,194,163;211,187,155;243,103,225;109,82,135;172,133,174;114,94,128;121,90,160"+
  ";184,132,230;43,154,149;161,213,167;124,133,137;125,142,85;25,77,225;183,91,183;169,199,137;124,84,1"+
  "51;172,125,169;261,193,239;137,117,286;127,78,120;236,144,172;124,118,169;201,191,239;93,151,120;180"+
  ",202,172;116,76,134;211,133,195;187,136,179;96,116,135;142,170,170;105,179,128;115,105,155;178,158,2"+
  "07;243,171,172;238,205,172;161,181,242;241,190,251;207,184,225;249,163,181;247,172,181;225,217,198;2"+
  "31,156,200;216,219,163;238,205,163;185,222,181;247,146,242;264,150,198;237,195,169;135,275,155;180,2"+
  "54,128;171,150,172;185,159,137;156,270,181;212,212,190;270,151,181;275,211,205;280,215,189;251,213,2"+
  "09;287,210,221;187,225,284;152,258,260;162,162,190;210,210,225;285,198,172;210,210,225;238,238,237;2"+
  "10,210,225;88,107,128;122,152,155;161,204,181;115,85,163;173,106,207;235,127,242;117,85,146;159,116,"+
  "181;212,157,216;98,73,128;165,139,155;107,86,128;145,126,163;206,182,198;98,73,121;187,106,162;104,9"+
  "4,137;206,133,181;104,94,137;206,133,181;104,94,137;206,133,181;111,92,183;183,166,253;98,80,137;144"+
  ",107,158;226,146,190;118,64,128;211,136,181;121,110,146;174,143,172;226,201,198;107,85,163;161,119,1"+
  "67;154,85,155;255,129,242;114,163,230;134,87,181;180,134,198;243,158,233;98,78,137;128,109,181;188,1"+
  "50,233;172,160,260;231,153,181;96,124,128;115,162,146;205,165,181;83,99,102;100,173,120;203,175,155;"+
  "71,111,120;164,176,155;119,91,128;214,155,172;189,129,172;132,69,137;155,90,155;229,158,216;153,86,1"+
  "72;263,114,233;201,130,181;118,128,137;188,200,172;132,132,137;163,222,163;204,167,176;95,141,116;16"+
  "3,237,151;134,146,144;192,197,179;213,89,146;292,139,181;96,122,137;181,164,190;153,78,120;250,127,1"+
  "55;98,80,146;198,130,181;98,112,128;137,153,155;176,205,172;170,83,128;208,103,163;214,148,242;84,96"+
  ",158;182,132,181;118,106,113;151,138,139;218,184,174;115,100,155;198,146,190;158,127,146;137,87,137;"+
  "223,187,172;97,91,170;155,139,249;115,134,146;159,178,225;138,131,338;110,98,137;201,128,172;82,155,"+
  "127;158,223,179;98,121,120;150,174,155;199,214,155;105,78,111;156,130,163;217,152,198;148,100,146;22"+
  "1,163,181;108,98,137;169,115,155;271,182,155;154,101,130;212,123,165;284,172,183;128,74,146;233,152,"+
  "216;190,218,190;72,140,137;220,120,190;144,171,240;160,98,128;258,127,163;213,170,184;127,92,153;222"+
  ",154,205;154,114,128;232,176,163;195,182,216;150,97,172;232,152,225;105,139,172;129,205,242;204,129,"+
  "198;217,188,151;116,93,141;159,135,176;256,188,211;156,107,146;264,189,198;192,229,209;260,192,209;1"+
  "92,229,209;266,164,188;266,164,188;275,211,205;275,211,205;261,182,205;246,170,245;260,192,209;250,2"+
  "25,225;252,199,174;110,106,148;146,156,156;201,204,204;116,102,120;171,130,153;230,189,181;122,84,12"+
  "1;168,114,144;223,152,176;68,72,116;112,155,198;95,80,128;145,110,158;176,155,186;63,63,116;48,89,12"+
  "8;176,103,190;139,112,158;221,149,200;108,120,127;136,151,144;212,244,186;123,102,165;196,146,265;14"+
  "5,107,167;226,146,216;164,167,181;120,114,158;166,167,179;135,139,128;188,206,153;97,272,155;110,113"+
  ",186;173,150,226;109,119,158;168,163,193;98,95,142;177,165,200;96,120,123;194,205,176;109,109,137;17"+
  "7,207,163;108,117,137;221,171,174;115,78,127;219,168,158;158,123,151;227,191,193;124,109,184;186,163"+
  ",265;203,205,216;195,153,186;164,134,167;95,285,137;101,112,128;159,176,169;220,242,207;160,179,149;"+
  "125,103,125;201,154,198;122,124,127;171,219,146;117,120,146;196,240,216;83,73,120;205,175,198;250,18"+
  "5,246;250,185,246;203,232,239;190,285,137;261,187,173;252,216,190;102,99,169;142,139,186;210,179,186"+
  ";128,79,128;174,103,163;214,175,216;120,103,137;168,145,155;232,195,190;136,59,111;159,100,146;222,1"+
  "46,190;122,56,134;194,113,204;115,85,132;145,161,149;254,158,184;150,104,132;231,138,219;196,145,181"+
  ";110,81,120;198,146,155;117,78,128;231,140,181;46,43,128;98,110,137;114,273,137;175,121,172;214,174,"+
  "225;72,117,116;126,219,169;100,64,120;192,169,172;108,119,120;154,168,155;136,80,134;228,130,169;136"+
  ",95,172;226,141,260;55,69,123;78,94,141;222,195,176;165,215,139;168,192,207;222,160,225;67,74,93;218"+
  ",226,181;120,118,146;178,178,198;97,224,146;184,184,216;198,198,216;218,131,155;216,165,163;165,215,"+
  "155;190,145,163;177,199,146;208,145,169;231,164,186;233,179,172;102,108,128;145,162,146;222,240,181;"+
  "250,181,172;259,208,172;249,215,172;189,254,172;54,57,125;54,242,125;255,191,264;255,191,264;249,210"+
  ",240;236,196,216;316,85,174;330,144,195;207,199,219;323,182,139;188,99,440;251,195,219;246,225,190;2"+
  "65,190,207;145,133,167;263,159,177;213,298,156;315,148,142;252,177,204;118,99,130;226,190,264;122,91"+
  ",137;165,134,172;239,168,225;132,79,137;170,125,163;238,163,190;132,79,137;186,113,163;262,142,172;9"+
  "5,86,172;160,156,260;88,67,116;129,110,169;163,192,221;46,67,93;87,157,137;156,240,155;85,82,120;172"+
  ",164,172;70,104,120;148,211,155;76,97,123;159,198,176;114,85,137;213,164,207;80,90,153;197,131,170;7"+
  "3,91,102;114,157,190;146,198,242;71,116,120;214,144,172;178,146,242;103,123,141;202,207,176;173,163,"+
  "172;118,72,121;258,127,156;97,65,120;224,140,181;118,90,137;220,158,225;121,103,137;209,162,190;134,"+
  "96,120;248,189,155;98,93,123;153,133,149;237,182,149;103,69,128;145,102,163;227,139,216;180,194,212;"+
  "195,162,172;253,182,155;248,176,158;212,179,190;163,237,151;90,97,128;203,203,163;193,170,163;176,16"+
  "1,134;76,59,102;230,155,172;222,182,225;148,195,181;208,166,155;192,121,151;140,91,176;226,126,263;1"+
  "95,165,207;190,166,207;175,185,207;171,185,207;239,185,172;117,61,99;163,105,169;266,170,204;254,236"+
  ",192;254,236,192;278,192,268;170,112,155;254,177,225;242,215,233;250,125,190;202,101,400;246,223,225"+
  ";273,146,205;162,162,225;206,145,230;253,174,172;243,181,277;217,144,260;259,158,190;222,171,198;281"+
  ",162,179;116,99,120;157,128,156;233,153,183;112,96,167;162,134,191;207,178,232;120,86,146;162,123,17"+
  "2;236,159,198;81,79,144;186,153,242;70,77,111;139,166,155;81,65,107;199,144,174;95,45,128;147,82,155"+
  ";232,141,172;98,90,137;159,157,179;102,126,114;159,212,149;100,89,121;137,131,141;219,189,186;185,10"+
  "5,193;95,108,146;105,160,155;171,212,225;92,74,120;234,185,198;239,189,181;104,73,156;184,165,240;10"+
  "5,75,120;221,132,172;140,108,155;230,168,190;124,70,120;199,149,160;121,64,120;228,144,146;97,149,12"+
  "0;166,209,190;184,185,172;118,76,137;216,130,163;86,108,121;201,178,181;105,60,102;204,127,216;85,11"+
  "0,137;109,145,163;155,196,198;109,52,67;205,136,111;198,172,172;90,80,172;143,144,225;123,107,128;22"+
  "9,168,190;205,142,172;161,219,172;187,104,134;246,177,195;105,106,137;186,195,176;227,145,193;119,80"+
  ",239;208,123,347;196,139,207;176,178,312;226,166,169;220,178,242;127,151,277;209,136,260;188,150,268"+
  ";238,203,225;249,209,251;139,234,251;232,190,244;280,235,146;261,193,198;244,195,198;227,216,207;266"+
  ",211,148;245,177,319;249,179,214;281,196,190;250,200,225;134,86,163;173,128,207;254,168,229;140,76,1"+
  "28;252,190,202;186,242,198;261,167,190;194,203,321;269,221,146;280,196,233;279,171,179;263,223,205;2"+
  "63,223,205;233,171,203;236,194,189;173,184,190;134,96,120;225,191,174;220,191,186;238,157,186;169,20"+
  "8,186;219,178,173;250,215,207;216,186,235;205,208,213;235,165,245;227,195,189;221,200,189;126,165,20"+
  "7;164,248,186"
).split(";").map((s) => s.split(",").map(Number));
const REGIONAL_BASE_STATS = {"100:Hisuian":[109,111,120],"101:Hisuian":[176,176,155],"103:Alolan":[230,153,216],"105:Alolan":[144,186,155],"110:Galarian":[174,197,163],"122:Galarian":[183,169,137],"128:Paldean":[210,193,181],"144:Galarian":[250,197,207],"145:Galarian":[252,189,207],"146:Galarian":[202,231,207],"157:Hisuian":[238,172,177],"199:Galarian":[190,180,216],"19:Alolan":[103,70,102],"20:Alolan":[135,154,181],"211:Hisuian":[184,151,163],"215:Hisuian":[189,146,146],"222:Galarian":[116,182,155],"263:Galarian":[58,80,116],"264:Galarian":[142,128,186],"26:Alolan":[201,154,155],"27:Alolan":[125,129,137],"28:Alolan":[177,195,181],"37:Alolan":[96,109,116],"38:Alolan":[170,193,177],"503:Hisuian":[218,152,207],"50:Alolan":[108,81,67],"51:Alolan":[201,142,111],"52:Alolan":[99,78,120],"52:Galarian":[115,92,137],"53:Alolan":[158,136,163],"549:Hisuian":[208,159,172],"554:Galarian":[153,86,172],"562:Galarian":[95,141,116],"570:Hisuian":[162,79,111],"571:Hisuian":[261,128,146],"58:Hisuian":[142,92,155],"59:Hisuian":[232,165,216],"618:Galarian":[144,171,240],"628:Hisuian":[213,137,242],"705:Hisuian":[153,190,151],"706:Hisuian":[211,255,190],"713:Hisuian":[214,238,216],"724:Hisuian":[213,174,204],"74:Alolan":[132,132,120],"75:Alolan":[164,164,146],"76:Alolan":[211,198,190],"77:Galarian":[170,127,137],"78:Galarian":[207,162,163],"79:Galarian":[109,98,207],"80:Galarian":[182,156,216],"83:Galarian":[174,114,141],"88:Alolan":[135,90,190],"89:Alolan":[190,172,233]};
const FORM_BASE_STATS = {"aegislash blade":[272,97,155],"alolan diglett":[108,81,67],"alolan dugtrio":[201,142,111],"alolan exeggutor":[230,153,216],"alolan meowth":[99,78,120],"alolan ninetales":[170,193,177],"alolan persian":[158,136,163],"alolan raichu":[201,154,155],"alolan raticate":[135,154,181],"alolan sandshrew":[125,129,137],"alolan sandslash":[177,195,181],"armored mewtwo":[182,278,214],"darmanitan zen":[243,202,233],"deoxys attack":[414,46,137],"deoxys defense":[144,330,137],"deoxys speed":[230,218,137],"dialga origin":[270,225,205],"eiscue noice face":[173,139,181],"enamorus therian":[250,201,179],"eternatus eternamax":[251,505,452],"galarian articuno":[250,197,207],"galarian corsola":[116,182,155],"galarian farfetch d":[174,114,141],"galarian meowth":[115,92,137],"galarian moltres":[202,231,207],"galarian mr mime":[183,169,137],"galarian slowbro":[182,156,216],"galarian slowking":[190,180,216],"galarian zapdos":[252,189,207],"giratina origin":[225,187,284],"gourgeist jumbo variety":[182,200,198],"gourgeist large variety":[179,206,181],"gourgeist medium variety":[175,213,163],"hisuian arcanine":[232,165,216],"hisuian avalugg":[214,238,216],"hisuian braviary":[213,137,242],"hisuian decidueye":[213,174,204],"hisuian electrode":[176,176,155],"hisuian goodra":[211,255,190],"hisuian growlithe":[142,92,155],"hisuian lilligant":[208,159,172],"hisuian qwilfish":[184,151,163],"hisuian samurott":[218,152,207],"hisuian sliggoo":[153,190,151],"hisuian typhlosion":[238,172,177],"hisuian zoroark":[261,128,146],"hisuian zorua":[162,79,111],"hoopa hoopa unbound":[311,191,173],"indeedee female":[184,184,172],"kyurem black kyurem":[310,183,245],"kyurem white kyurem":[310,183,245],"landorus therian":[289,179,205],"lycanroc dusk":[234,139,181],"lycanroc midnight":[218,152,198],"meloetta pirouette":[269,188,225],"minior meteor":[116,194,155],"necrozma dawn wings":[277,220,200],"necrozma dusk mane":[277,220,200],"necrozma ultra necrozma":[337,196,200],"oinkologne female":[169,162,251],"palafin hero":[322,196,225],"palkia origin":[286,223,189],"pumpkaboo jumbo variety":[118,120,153],"pumpkaboo large variety":[120,122,144],"pumpkaboo medium variety":[121,123,135],"rotom fan rotom":[204,219,137],"rotom frost rotom":[204,219,137],"rotom heat rotom":[204,219,137],"rotom mow rotom":[204,219,137],"rotom wash rotom":[204,219,137],"shaymin sky":[261,166,225],"tauros aqua breed":[210,193,181],"tauros blaze breed":[210,193,181],"tauros combat breed":[210,193,181],"thundurus therian":[295,161,188],"tornadus therian":[238,189,188],"wishiwashi school":[255,242,128],"zacian crowned sword":[332,240,192],"zamazenta crowned shield":[250,292,192],"zygarde 10":[205,173,144],"zygarde complete":[184,207,389]};
const MEGA_BASE_STATS = {"mega abomasnow":[240,191,207],"mega absol":[314,130,163],"mega aerodactyl":[292,210,190],"mega aggron":[247,331,172],"mega alakazam":[367,207,146],"mega altaria":[222,218,181],"mega ampharos":[294,203,207],"mega audino":[147,239,230],"mega banette":[312,160,162],"mega beedrill":[303,148,163],"mega blastoise":[264,237,188],"mega blaziken":[329,168,190],"mega camerupt":[253,183,172],"mega chandelure":[335,227,155],"mega charizard x":[273,213,186],"mega charizard y":[319,212,186],"mega chesnaught":[242,282,204],"mega clefable":[253,205,216],"mega delphox":[331,235,181],"mega diancie":[342,235,137],"mega dragonite":[299,255,209],"mega falinks":[267,229,163],"mega froslass":[289,194,172],"mega gallade":[326,230,169],"mega garchomp":[339,222,239],"mega gardevoir":[326,229,169],"mega gengar":[349,199,155],"mega glalie":[252,168,190],"mega greninja":[299,180,176],"mega gyarados":[292,247,216],"mega heracross":[334,223,190],"mega houndoom":[289,194,181],"mega kangaskhan":[246,210,233],"mega latias":[289,297,190],"mega latios":[335,241,190],"mega lopunny":[282,214,163],"mega lucario":[310,175,172],"mega malamar":[208,222,200],"mega manectric":[286,179,172],"mega mawile":[188,217,137],"mega medicham":[205,179,155],"mega metagross":[300,289,190],"mega mewtwo x":[399,215,228],"mega mewtwo y":[413,223,228],"mega pidgeot":[280,175,195],"mega pinsir":[305,231,163],"mega raichu x":[277,203,155],"mega raichu y":[339,157,155],"mega rayquaza":[377,210,227],"mega sableye":[151,216,137],"mega salamence":[310,251,216],"mega sceptile":[320,186,172],"mega scizor":[279,250,172],"mega sharpedo":[289,144,172],"mega skarmory":[273,228,163],"mega slowbro":[224,259,216],"mega staraptor":[278,207,198],"mega starmie":[276,229,155],"mega steelix":[212,327,181],"mega swampert":[283,218,225],"mega tyranitar":[309,276,225],"mega venusaur":[241,246,190],"mega victreebel":[265,181,190],"primal groudon":[353,268,218],"primal kyogre":[353,268,218]};
const GENDER_BASE_STATS = {"876:♀":[184,184,172],"902:♀":[199,144,260],"916:♀":[169,162,251]};
// CPM：等級 1–51、每 0.5 一格（index = (level-1)*2）
const CP_MULTIPLIER = [
  0.094,0.135137432,0.16639787,0.192650919,0.21573247,0.236572661,
  0.25572005,0.273530381,0.29024988,0.306057377,0.3210876,0.335445036,
  0.34921268,0.362457751,0.37523559,0.387592406,0.39956728,0.411193551,
  0.4225,0.432926419,0.44310755,0.453059958,0.46279839,0.472336083,
  0.48168495,0.4908558,0.49985844,0.508701765,0.51739395,0.525942511,
  0.53435433,0.542635767,0.55079269,0.558830576,0.56675452,0.574569153,
  0.58227891,0.589887917,0.5974,0.604823665,0.61215729,0.619399365,
  0.62656713,0.633644533,0.64065295,0.647576426,0.65443563,0.661214806,
  0.667934,0.674577537,0.68116492,0.687680648,0.69414365,0.700538673,
  0.70688421,0.713169102,0.71939909,0.725575614,0.7317,0.734741009,
  0.73776948,0.740785574,0.74378943,0.746781211,0.74976104,0.752729087,
  0.75568551,0.758630378,0.76156384,0.764485553,0.76739717,0.770297266,
  0.7731865,0.776064962,0.77893275,0.781790055,0.78463697,0.787473578,
  0.7903,0.792803968,0.7953,0.797803916,0.8003,0.802803916,
  0.8053,0.807803916,0.8103,0.812803916,0.8153,0.817803916,
  0.8203,0.822803916,0.8253,0.827803916,0.8303,0.832803916,
  0.8353,0.837803916,0.8403,0.842803916,0.8453,
];
function normalizeSpeciesKey(value) {
  return String(value || "").normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/\b(form|forme|mode|style)\b/g, "")
    .replace(/\s+/g, " ").trim();
}
function photoBaseStats(f) {
  const key = normalizeSpeciesKey(f.species_en);
  if (!key) return null;
  if (/armored/.test(normalizeSpeciesKey(f.costume_en)) && key === "mewtwo") {
    return FORM_BASE_STATS["armored mewtwo"];
  }
  if (MEGA_BASE_STATS[key]) return MEGA_BASE_STATS[key];
  if (FORM_BASE_STATS[key]) return FORM_BASE_STATS[key];
  let sp = (parser.species || []).find(
    (s) => normalizeSpeciesKey(s.en) === key);
  if (!sp && key === "nidoran") {
    sp = (parser.species || []).find((s) => s.dex ===
      (f.gender === "♀" ? 29 : f.gender === "♂" ? 32 : 0));
  }
  if (!sp) return null;
  if (f.form_en && REGIONAL_BASE_STATS[sp.dex + ":" + f.form_en]) {
    return REGIONAL_BASE_STATS[sp.dex + ":" + f.form_en];
  }
  if (f.gender && GENDER_BASE_STATS[sp.dex + ":" + f.gender]) {
    return GENDER_BASE_STATS[sp.dex + ":" + f.gender];
  }
  return BASE_STATS_BY_DEX[sp.dex - 1] || null;
}
// 已正規化欄位的公式 CP（deriveLevelForFields 共用，避免遞迴正規化）
function calculateCpForFields(f) {
  if (!f || f.level == null || !Array.isArray(f.iv)) return null;
  const level = Number(f.level);
  const idx = Math.round((level - 1) * 2);
  if (!Number.isFinite(level) || idx < 0 || idx >= CP_MULTIPLIER.length ||
      Math.abs(level - (1 + idx / 2)) > 0.01) return null;
  const iv = f.iv.map(Number);
  if (iv.length !== 3 || iv.some((v) =>
      !Number.isInteger(v) || v < 0 || v > 15)) return null;
  const base = photoBaseStats(f);
  if (!base) return null;
  const cpm = CP_MULTIPLIER[idx];
  return Math.max(10, Math.floor((base[0] + iv[0]) *
    Math.sqrt(base[1] + iv[1]) * Math.sqrt(base[2] + iv[2]) *
    cpm * cpm / 10));
}
function calculatePhotoCp(rawF) {
  // 直接呼叫也先正規化：IV 只讀到 100%／0% 時推回 15/15/15、0/0/0，
  // 物種中文名也認，公式才不會因欄位形狀不同就不補 CP
  const f = rawF && (rawF.species_en || rawF.species)
    ? normalizePhotoFields(rawF) : rawF;
  return calculateCpForFields(f);
}
// 等級缺失時由 CP＋物種（含形態）＋IV 反推：逐半級算公式 CP，
// 只有恰好一個等級 exact match 才認（例：帕底亞烏波 CP550
// IV100 只有 LV30）。多個等級同 CP（低 CP 下限 10、相鄰半級
// 同值）或無 exact match 一律不猜，維持等級缺失。
function deriveLevelForFields(f) {
  if (!f || f.level != null) return f ? f.level : null;
  if (!f.species_en || !Number.isInteger(f.cp) || f.cp < 10 ||
      !Array.isArray(f.iv)) return null;
  const matches = [];
  for (let idx = 0; idx < CP_MULTIPLIER.length; idx++) {
    const level = 1 + idx / 2;
    if (calculateCpForFields({ ...f, level }) === f.cp) {
      matches.push(level);
      if (matches.length > 1) return null;
    }
  }
  return matches.length === 1 ? matches[0] : null;
}
function derivePhotoLevel(rawF) {
  return deriveLevelForFields(normalizePhotoFields(rawF));
}

// IV 三圍／百分比／CP／等級交叉核對（2026-12-31 嘟嘟 IV67 實測：
// 視覺只看到 67% 卻捏造 15/9/6，CP 又沒讀到）。百分比是大字、
// CP 弧與 LVL 是大字，三圍是覆蓋層小字、也是模型最會用百分比
// 總和捏造的欄位，所以證據衝突時丟三圍、保百分比＋CP＋等級，
// 絕不用捏造三圍的公式 CP 覆蓋讀到的 CP。
// - 三圍總和與百分比對不上：公式 CP 證明三圍對才改百分比，
//   否則丟三圍（百分比為準）。
// - CP＋等級＋三圍公式對不上（非 IV100/0，三圍不唯一）：
//   同總和只有一組三圍吻合 CP 才換成那組（救回真三圍）；
//   多組吻合不能挑、零組吻合代表總和或 CP 有誤，都丟三圍、
//   保 CP＋等級＋百分比輸出，不捏造。
// - IV100/0 三圍唯一確定：公式對不上是 CP 誤讀（精靈球數量
//   601），保三圍，合成時公式校正 CP（既有行為不變）。
// - 只剩百分比＋CP＋等級：同總和唯一一組吻合 CP 才補回三圍。
// - 只剩百分比＋CP（等級沒讀到）：等級＋三圍組合唯一才全補，
//   等級唯一就只補等級，三圍不猜。
function ivSplitsForTotal(total) {
  const out = [];
  for (let a = 0; a <= 15; a++) {
    for (let d = 0; d <= 15; d++) {
      const sta = total - a - d;
      if (sta >= 0 && sta <= 15) out.push([a, d, sta]);
    }
  }
  return out;
}
function reconcilePhotoIvCp(f) {
  if (!f || !f.species_en) return f;
  const pct = f.iv_percent;
  const pctTotal = Number.isInteger(pct) && pct >= 0 && pct <= 100
    ? Math.round(pct / 100 * 45) : null;
  const pctValid = pctTotal != null &&
    Math.round(pctTotal / 45 * 100) === pct;
  if (Array.isArray(f.iv) && pct != null) {
    const derived = Math.round(
      (f.iv[0] + f.iv[1] + f.iv[2]) / 45 * 100);
    if (derived !== pct) {
      if (f.cp != null && f.level != null &&
          calculateCpForFields(f) === f.cp) {
        f.iv_percent = derived;
      } else {
        f.iv = null;
      }
    }
  }
  const extreme = pct === 100 || pct === 0 ||
    (Array.isArray(f.iv) &&
     (f.iv.every((v) => v === 15) || f.iv.every((v) => v === 0)));
  if (f.cp != null && f.level != null && !extreme) {
    if (Array.isArray(f.iv)) {
      if (calculateCpForFields(f) !== f.cp) {
        const total = f.iv[0] + f.iv[1] + f.iv[2];
        const matches = ivSplitsForTotal(total).filter((iv) =>
          calculateCpForFields({ ...f, iv }) === f.cp);
        f.iv = matches.length === 1 ? matches[0] : null;
        if (f.iv && f.iv_percent == null) {
          f.iv_percent = Math.round(total / 45 * 100);
        }
      }
    } else if (pctValid) {
      const matches = ivSplitsForTotal(pctTotal).filter((iv) =>
        calculateCpForFields({ ...f, iv }) === f.cp);
      if (matches.length === 1) f.iv = matches[0];
    }
  } else if (f.cp != null && f.level == null && !extreme &&
             !Array.isArray(f.iv) && pctValid) {
    const hits = [];
    for (let idx = 0; idx < CP_MULTIPLIER.length; idx++) {
      const level = 1 + idx / 2;
      for (const iv of ivSplitsForTotal(pctTotal)) {
        if (calculateCpForFields({ ...f, level, iv }) === f.cp) {
          hits.push({ level, iv });
        }
      }
    }
    const levels = [...new Set(hits.map((h) => h.level))];
    if (hits.length === 1) {
      f.level = hits[0].level;
      f.iv = hits[0].iv;
    } else if (levels.length === 1) {
      f.level = levels[0];
    }
  }
  return f;
}

// 體型：截圖橫幅「超巨大！」=XXL、「超迷你！」=XXS（英文 It's huge!/tiny!），
// 覆蓋層 HXXL/WXXL 等標記照原樣保留；模型寫法不一都收斂
function normalizeSize(value) {
  // 模型可能把橫幅寫成「超 巨」帶空格，中文字間空格先黏回去
  const raw = String(value || "").trim()
    .replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, "$1");
  if (!raw) return "";
  const hw = raw.match(/\bH(?:XXL|XXS|XL|XS)?\s*\/\s*W(?:XXL|XXS|XL|XS)?\b/i);
  if (hw) return hw[0].replace(/\s+/g, "").toUpperCase();
  if (SIZE_XXL_RE.test(raw)) return "XXL";
  if (SIZE_XXS_RE.test(raw)) return "XXS";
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
    const rawForm = String(f.form_en || f.form || "").trim();
    const asCostume = normalizeCostumeName(rawForm);
    if (asCostume && (asCostume !== rawForm || /^holiday$/i.test(rawForm))) {
      costume = asCostume;
    }
  }
  // species 帶括號裝扮/形態（如 Wooper (Holiday Hat)）→ 拆出來
  const paren = species.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (paren) {
    const innerForm = normalizeFormName(paren[2]);
    const innerCostume = normalizeCostumeName(paren[2]);
    if (innerForm && !form) { form = innerForm; species = paren[1].trim(); }
    else if (innerCostume && !costume &&
             (innerCostume !== paren[2].trim() ||
              /^holiday$/i.test(paren[2].trim()))) {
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
  // 信使鳥目錄只有 Bow（頭側小蝴蝶結）；模型誤寫 Winter/Holiday/
  // Winter 2020/Holiday Wreath 等節慶名，一律收斂回 Bow
  if (species.toLowerCase() === "delibird") {
    const rawCostume = [f.costume_en, f.costume, f.costume_zh,
                        f.form_en, f.form, species, costume]
      .map((v) => String(v || "")).join(" ");
    if (costume === "Holiday Wreath" || /\bbow\b/i.test(rawCostume) ||
        /winter|holiday|christmas|festive|聖誕|耶誕|假日|冬日|冬季/i
          .test(rawCostume)) {
      costume = "Bow";
    }
  }
  // 帕底亞烏波的 Winter Holiday 扮裝只有聖誕帽；模型只寫
  // Holiday（或假日）時解析器會翻成「假日」，須收斂成 Santa Hat。
  // Holiday Hat 已由 normalizeCostumeName 收斂。這是物種專屬規則，
  // 伊布等真正名為 Holiday 的裝扮不受影響。形態漏寫時，烏波
  // 出現此節慶裝扮也可判定為帕底亞版。
  if (species.toLowerCase() === "clodsire" &&
      /^(holiday|holidays|christmas|festive|假日|聖誕|耶誕)$/i
        .test(costume.trim())) {
    costume = "Santa Hat";
  }
  if ((species.toLowerCase() === "wooper" || species === "烏波" ||
       species === "帕底亞烏波") &&
      (!form || form === "Paldean") &&
      /^(holiday|holidays|christmas|festive|假日|聖誕|耶誕)$/i
        .test(costume.trim())) {
    costume = "Santa Hat";
    form = "Paldean";
    if (species === "烏波" || species === "帕底亞烏波") species = "Wooper";
  }
  const gender = genderFromText(f.gender);
  // 天氣只接受允許集合的 exact 值；clear/partly cloudy/sunny day
  // 等模型自創寫法一律拒絕（沒看到圖示就不該有天氣）
  const w = String(f.weather || "").trim().toLowerCase();
  const weather = Object.prototype.hasOwnProperty.call(WEATHER_WORD, w) ? w
    : Object.keys(WEATHER_WORD)
        .find((k) => WEATHER_WORD[k] === String(f.weather || "").trim()) || "";
  let iv = null;
  if (Array.isArray(f.iv) && f.iv.length === 3) {
    iv = f.iv.map(num);
    if (iv.some((v) => v == null)) iv = null;
  } else if (typeof f.iv === "string") {
    const m = f.iv.match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})/);
    if (m) iv = [Number(m[1]), Number(m[2]), Number(m[3])];
  } else if (f.iv && typeof f.iv === "object") {
    iv = [num(f.iv.atk ?? f.iv.attack ?? f.iv.a),
          num(f.iv.def ?? f.iv.defense ?? f.iv.d),
          num(f.iv.sta ?? f.iv.stamina ?? f.iv.hp ?? f.iv.s)];
    if (iv.some((v) => v == null)) iv = null;
  }
  // IV 只讀到百分比：100% 就是 15/15/15、0% 就是 0/0/0，推回三圍
  // 公式補 CP 才算得出來（橫幅蓋 CP 時常只剩 IV100%＋等級）。
  // OCR 把三圍誤讀成 S28 等超出 15 的值、但百分比是 100% 時也以
  // 百分比為準修正，不要讓 CP 整個消失。
  const ivPercentRaw = num(f.iv_percent ?? f.ivPercent);
  const ivValid = iv && iv.every((v) =>
    Number.isInteger(v) && v >= 0 && v <= 15);
  if (ivPercentRaw === 100 && !ivValid) iv = [15, 15, 15];
  else if (ivPercentRaw === 0 && !ivValid) iv = [0, 0, 0];
  else if (iv && !ivValid) iv = null;
  // 物種被模型寫成中文名：換回英文，種族值／解析器才認得
  if (species && !/^[A-Za-z]/.test(species)) {
    const zhSpecies = (parser.species || []).find((s) => s.zh === species);
    if (zhSpecies) species = zhSpecies.en;
  }
  const pvp = (Array.isArray(f.pvp) ? f.pvp : []).map((p) => ({
    league: String(p.league || "").trim().toUpperCase(),
    rank: num(p.rank),
    species_en: String(p.species_en || p.evolution_en || "").trim(),
    evolution_en: String(p.evolution_en || "").trim(),
  })).filter((p) => p.league && p.rank != null);
  const size = normalizeSize(f.size || f.size_en || f.size_banner ||
    f.banner || f.size_text);
  // 烏波形態判定：文字只寫「烏波」沒寫帕底亞，但 PvP 列有土王
  // （只有帕底亞烏波進化土王）或聖誕帽扮裝（只有帕底亞版）時
  // 就是帕底亞烏波，屬性 ☠️🌍 不能當一般烏波 💧🌍
  if (!form && species.toLowerCase() === "wooper" &&
      (costume === "Santa Hat" || pvp.some((p) =>
        /clodsire/i.test(p.evolution_en || "") ||
        /clodsire/i.test(p.species_en || "")))) {
    form = "Paldean";
  }
  const out = {
    species_en: species, form_en: form, costume_en: costume,
    gender, weather, size,
    // cp <= 0（視覺模型讀不到回 0）視為缺失，公式補算／合併補齊
    cp: validPhotoCp(f.cp),
    // 等級小數逗號（"11,5"）不能被 num 黏成 115
    level: f.level == null || String(f.level).trim() === "" ? null
      : num(String(f.level).replace(/(\d),(\d)/, "$1.$2")),
    iv_percent: num(f.iv_percent ?? f.ivPercent),
    iv, pvp,
  };
  // 主怪絕不能是 PvP 進化列（2026-12-23 小炭仔實測：♀ LV33
  // CP550 IV100，PvP 列小炭仔 GL#1 UL#1／大炭車 GL#2632 UL#1／
  // 巨炭山 UL#994，LINE 把大炭車當主怪、CP 被公式改成 1361）。
  // Pokemod PvP 框第一列是主怪、後面才是進化型；再用 CP 公式
  // 交叉核對：主怪公式 CP 對不上、且恰好一個 PvP 標籤物種
  // 公式吻合（小炭仔 LV33 IV100 = 550）就換回該物種。
  // CP 缺失（橫幅蓋住）時靠列序：第一列標籤與主怪不同、且
  // 主怪出現在後面的進化列，就以第一列為主怪。反之 CP 公式
  // 證明主怪正確、第一列對不上（模型 PvP 列序亂掉）時不換，
  // 避免把正確主怪換成進化型。換完 PvP 列 evolution 標籤
  // 依新主怪重映射（小炭仔列變主怪排名、大炭車／巨炭山列
  // 變進化排名），合成報怪才不會寫 GL#1 as 小炭仔。
  {
    const labelEn = (value) => {
      let name = String(value || "").trim();
      if (!name) return "";
      if (!/^[A-Za-z]/.test(name)) {
        const zh = (parser.species || []).find((s) => s.zh === name);
        if (zh) name = zh.en;
      }
      for (const prefix of FORM_PREFIXES) {
        if (name.toLowerCase().startsWith(prefix.toLowerCase() + " ")) {
          name = name.slice(prefix.length).trim();
        }
      }
      const region = name.match(/^(Paldea|Alola|Galar|Hisui)\s+(.+)$/i);
      if (region) name = region[2].trim();
      const paren = name.match(/^(.*?)\s*\([^)]+\)\s*$/);
      if (paren) name = paren[1].trim();
      return name;
    };
    const labels = [];
    for (const p of out.pvp) {
      const name = labelEn(p.species_en || p.evolution_en);
      if (name && !labels.some((l) =>
          l.toLowerCase() === name.toLowerCase())) {
        labels.push(name);
      }
    }
    const mainKey = out.species_en.toLowerCase();
    // 家族直系成員也進候選池：PvP 標籤沒讀全時，CP 公式在
    // 進化前／後裡唯一吻合也能換回主怪（圖鑑家族表交叉核對）
    const mainDex = speciesDexByName(out.species_en);
    const familyNames = mainDex
      ? [...evolutionAncestors(mainDex),
         ...evolutionDescendants(mainDex)]
          .map((d) => (parser.species[d - 1] || {}).en || "")
          .filter(Boolean)
      : [];
    const candidates = [...labels];
    for (const name of familyNames) {
      if (!candidates.some((l) =>
          l.toLowerCase() === name.toLowerCase())) {
        candidates.push(name);
      }
    }
    if (out.species_en && candidates.length &&
        candidates.some((l) => l.toLowerCase() !== mainKey)) {
      const cpEvidence = out.cp != null && out.level != null &&
        Array.isArray(out.iv);
      const calcFor = (name, withForm) => calculateCpForFields({
        ...out, species_en: name,
        form_en: withForm ? out.form_en : "",
      });
      const calcMain = cpEvidence ? calcFor(out.species_en, true) : null;
      const matching = cpEvidence
        ? candidates.filter((l) => l.toLowerCase() !== mainKey &&
            (calcFor(l, false) === out.cp ||
             calcFor(l, true) === out.cp))
        : [];
      const first = labels[0] || "";
      let corrected = "";
      if (cpEvidence && calcMain !== out.cp && matching.length === 1) {
        corrected = matching[0];
      } else if (first && first.toLowerCase() !== mainKey &&
          labels.some((l) => l.toLowerCase() === mainKey) &&
          !(cpEvidence && calcMain === out.cp &&
            calcFor(first, false) !== out.cp &&
            calcFor(first, true) !== out.cp)) {
        // 列序證據：主怪在進化列位置；CP 證據若指向第一列
        // （matching 含 first）或 CP 缺失都換，CP 證明主怪
        // 正確且第一列對不上時上面條件擋下不換
        corrected = first;
      }
      if (corrected) {
        const keepForm = cpEvidence &&
          calcFor(corrected, true) === out.cp &&
          calcFor(corrected, false) !== out.cp;
        out.species_en = corrected;
        if (!keepForm) out.form_en = "";
        // PvP 列標籤全是誤認的主怪名（模型把每列都寫成進化型）：
        // 那些列其實是主怪排名，全部重映射回主怪、不寫 as 進化型
        const allLabelsOldMain = labels.length &&
          labels.every((l) => l.toLowerCase() === mainKey);
        out.pvp = out.pvp.map((p) => {
          const name = labelEn(p.species_en || p.evolution_en);
          if (allLabelsOldMain) {
            return { ...p, species_en: corrected, evolution_en: "" };
          }
          return {
            ...p,
            species_en: name || corrected,
            evolution_en: name &&
                name.toLowerCase() !== corrected.toLowerCase()
              ? name : "",
          };
        });
        // 換回烏波時形態判定重跑（聖誕帽／土王列 → 帕底亞）
        if (!out.form_en &&
            out.species_en.toLowerCase() === "wooper" &&
            (out.costume_en === "Santa Hat" || out.pvp.some((p) =>
              /clodsire/i.test(p.evolution_en || "") ||
              /clodsire/i.test(p.species_en || "")))) {
          out.form_en = "Paldean";
        }
      }
    }
  }
  // 烏波形態補判定：PvP 沒土王、裝扮也沒讀到時，CP＋等級＋IV
  // 公式 exact match（例 CP531 LV29 IV100）依 Winter Holiday
  // 已知扮裝判定帕底亞烏波；對不上/欄位缺失不猜
  if (!out.form_en && out.species_en.toLowerCase() === "wooper" &&
      out.cp != null && out.level != null && Array.isArray(out.iv) &&
      calculateCpForFields(out) === out.cp) {
    out.form_en = "Paldean";
  }
  // 等級沒讀到但 CP＋物種＋IV 齊全：exact match 唯一才反推等級
  // （名稱列裁切只讀到「¥miBwm30 CP550」這種形狀靠這步補 LV30）
  if (out.level == null) out.level = deriveLevelForFields(out);
  // 三圍／百分比／CP／等級交叉核對：捏造三圍不能覆蓋真 CP
  reconcilePhotoIvCp(out);
  return out;
}

// ---- 相片欄位驗證／完整度／多模型共識 ----
// 無性別物種（同 parser GENDERLESS_DEX）：模型給 ♂/♀ 一律改 ⚲，
// 性別欄視為齊全，不為它等共識窗／像素補欄／第二張截圖。
const GENDERLESS_DEX_SET = new Set((
  "81,82,100,101,120,121,132,137,144,145,146,150,151,201,233,243,244,245," +
  "249,250,251,292,337,338,343,344,374,375,376,377,378,379,382,383,384,385," +
  "386,436,437,462,474,479,480,481,482,483,484,486,487,489,490,491,492,493," +
  "494,599,600,601,615,622,623,638,639,640,643,644,646,647,648,649,679,680," +
  "681,703,716,717,718,719,720,721,772,773,774,781,785,786,787,788,789,790," +
  "791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808," +
  "809,854,855,870,880,881,882,883,888,889,890,891,892,893,894,895,896,897," +
  "898,984,985,986,987,988,989,990,991,992,993,994,995,999,1000,1001,1002," +
  "1003,1004,1005,1006,1007,1008,1009,1010,1012,1013,1020,1021,1022,1023," +
  "1024,1025").split(",").map(Number));
// 裝扮目錄查表：有地區形態只認「形態 物種」條目（如 Paldean
// Wooper:Santa Hat），查不到回 null（未知，不拿原形態裝扮硬套、
// 也不扣分）；無形態認原形態條目。
function costumeCatalogFor(fields) {
  const f = fields || {};
  const species = String(f.species_en || "").trim().toLowerCase();
  if (!species) return null;
  if (f.form_en) {
    return OCR_COSTUME_TABLE.get(
      (f.form_en + " " + species).toLowerCase()) || null;
  }
  return OCR_COSTUME_TABLE.get(species) || null;
}
function costumeCatalogKey(value) {
  return String(value || "").toLowerCase()
    .replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ")
    .trim().replace(/\s+/g, " ");
}
const COSTUME_KEY_ALIASES = {
  fashion: "fashionable", "holiday attire": "holiday",
  "santa hat": "santa hat", "holiday hat": "santa hat",
};
function costumeMatchesCatalog(costume, catalog) {
  if (!costume || !catalog || !catalog.length) return false;
  const known = new Set(catalog.map((c) => {
    const k = costumeCatalogKey(c);
    return COSTUME_KEY_ALIASES[k] || k;
  }));
  return String(costume).split(/\s+and\s+/i).some((part) => {
    const k = costumeCatalogKey(part);
    return known.has(COSTUME_KEY_ALIASES[k] || k);
  });
}
// 安全驗證（不硬刪可能的新裝扮／天氣）：
// - 無性別物種性別改 ⚲（確定事實）。
// - 物種在目錄只有一種已知裝扮、且模型寫的是已知的節慶
//   混淆對（蔓藤怪白花圈寫成 Santa Hat／帕底亞烏波聖誕帽
//   寫成 Holiday Wreath）→ 收斂回目錄那種；其他目錄外
//   裝扮只在完整度分數扣分、保留原值（Flower Wreath、
//   Red Bow 等通用描述與新活動裝扮不被吃掉），共識多數決。
// - 天氣與屬性加成對不上（如帕底亞烏波毒/地面寫 rainy）
//   只扣分不刪除：使用者實測案例要保留 rainy，單一模型
//   結果不因屬性表／形態誤判被硬刪，共識投票再決定。
function validatePhotoFields(rawFields) {
  const f = normalizePhotoFields(rawFields);
  if (!f) return f;
  const dex = speciesDexByName(f.species_en);
  if (dex && GENDERLESS_DEX_SET.has(dex)) f.gender = "⚲";
  if (f.costume_en) {
    const catalog = costumeCatalogFor(f);
    const confusion = { "Santa Hat": "Holiday Wreath",
                        "Holiday Wreath": "Santa Hat" };
    if (catalog && catalog.length === 1 &&
        confusion[f.costume_en] === catalog[0]) {
      f.costume_en = catalog[0];
    }
  }
  return f;
}
// 完整度分數：欄位越齊分越高（性別／天氣／裝扮／CP／等級／
// IV／PvP 都計），目錄外裝扮與屬性對不上的天氣扣分。
// 天氣／裝扮沒寫可能是真的沒有，分數只用來挑共識底稿、
// 不單獨觸發等待（觸發看 photoCoreComplete）。
function photoCompletenessScore(rawFields) {
  const f = validatePhotoFields(rawFields);
  if (!f || !f.species_en) return 0;
  let score = 4;
  if (f.gender) score += 2;
  if (f.weather) score += 1.5;
  if (f.costume_en) score += 1.5;
  if (f.cp != null) score += 2;
  else if (calculatePhotoCp(f) != null) score += 1.5;
  if (f.level != null) score += 2;
  if (f.iv) score += 2;
  else if (f.iv_percent != null) score += 1;
  score += Math.min((f.pvp || []).length, 3) * 0.5;
  if (f.form_en) score += 0.5;
  if (f.size) score += 0.5;
  if (f.costume_en) {
    const catalog = costumeCatalogFor(f);
    if (catalog && !costumeMatchesCatalog(f.costume_en, catalog)) {
      score -= 1.5;
    } else if (!catalog) score -= 0.25;
  }
  if (f.weather) {
    const candidates = speciesWeatherCandidates(f);
    if (candidates.length && !candidates.includes(f.weather)) score -= 1;
  }
  return score;
}
// 核心欄位齊全（性別／CP 可公式補／等級／IV／PvP）：第一台
// 回來就齊全直接勝出、不等共識窗；缺任一才短暫等已啟動的
// 其他台（不新打模型、不吃額外額度）。
function photoCoreComplete(rawFields) {
  const f = validatePhotoFields(rawFields);
  return Boolean(f && f.species_en && f.gender && f.level != null &&
    f.iv && (f.cp != null || calculatePhotoCp(f) != null) &&
    (f.pvp || []).length);
}
// 多台已回結果共識：底稿挑完整度最高者；物種／性別／天氣／
// 裝扮嚴格多數（空值也算一票，2 台說沒天氣、1 台說晴天＝
// 沒天氣，擋單台幻覺）覆寫底稿；無多數時只補底稿空欄，
// 不覆蓋底稿已有值。CP／等級／IV／PvP／形態／體型只補空欄。
function consensusVisionFields(rawList) {
  const list = (rawList || [])
    .map((raw) => validatePhotoFields(raw))
    .filter((f) => f && f.species_en);
  if (!list.length) return null;
  if (list.length === 1) return list[0];
  const scored = list.map((f, i) => ({
    f, i, score: photoCompletenessScore(f),
  })).sort((a, b) => b.score - a.score || a.i - b.i);
  const majority = (values) => {
    const counts = new Map();
    for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
    for (const [v, n] of counts) {
      if (n > values.length / 2) return v;
    }
    return undefined;
  };
  const speciesVote = majority(
    list.map((f) => f.species_en.toLowerCase()));
  const pool = speciesVote
    ? scored.filter((s) => s.f.species_en.toLowerCase() === speciesVote)
    : scored;
  const out = { ...pool[0].f, pvp: [...(pool[0].f.pvp || [])] };
  for (const key of ["gender", "weather", "costume_en"]) {
    const vote = majority(list.map((f) => f[key] || ""));
    if (vote !== undefined) out[key] = vote;
    else if (!out[key]) {
      const fill = pool.find((s) => s.f[key]);
      if (fill) out[key] = fill.f[key];
    }
  }
  for (const key of ["form_en", "size"]) {
    if (!out[key]) {
      const fill = pool.find((s) => s.f[key]);
      if (fill) out[key] = fill.f[key];
    }
  }
  for (const key of ["cp", "level", "iv_percent"]) {
    if (out[key] == null) {
      const fill = pool.find((s) => s.f[key] != null);
      if (fill) out[key] = fill.f[key];
    }
  }
  if (!out.iv) {
    const fill = pool.find((s) => s.f.iv);
    if (fill) out.iv = fill.f.iv;
  }
  if (!out.pvp.length) {
    const fill = [...pool].sort((a, b) =>
      (b.f.pvp || []).length - (a.f.pvp || []).length)[0];
    if (fill && (fill.f.pvp || []).length) out.pvp = [...fill.f.pvp];
  }
  // 三圍投票（嘟嘟 IV67 捏造 15/9/6）：多台三圍不一致代表至少
  // 一台沒讀到 ATK/DEF/STA、在用百分比拆三圍。只有一組三圍
  // 與 CP＋等級公式吻合才留那組，否則丟三圍保百分比，讓
  // photoCoreComplete 不齊全、下一對模型／OCR 補欄再讀，
  // 不要挑完整度最高那台的捏造三圍直接出。
  {
    const distinctIv = [];
    for (const item of pool) {
      if (item.f.iv && !distinctIv.some((iv) =>
          iv.join("/") === item.f.iv.join("/"))) {
        distinctIv.push(item.f.iv);
      }
    }
    if (distinctIv.length > 1) {
      const matching = out.cp != null && out.level != null
        ? distinctIv.filter((iv) =>
            calculateCpForFields({ ...out, iv }) === out.cp)
        : [];
      out.iv = matching.length === 1 ? matching[0] : null;
    }
    // CP／等級投票同理：多台不一致時，公式吻合的那個才留，
    // 沒有公式證據維持底稿（reconcile 再丟衝突三圍保 CP）
    for (const key of ["cp", "level"]) {
      const distinct = [...new Set(pool.map((item) => item.f[key])
        .filter((v) => v != null))];
      if (distinct.length > 1 && out.iv &&
          out.cp != null && out.level != null) {
        const matching = distinct.filter((v) =>
          calculateCpForFields({ ...out, [key]: v }) ===
            (key === "cp" ? v : out.cp));
        if (matching.length === 1) out[key] = matching[0];
      }
    }
  }
  return validatePhotoFields(out);
}
// 像素補欄（與視覺平行跑的橫幅／性別顏色／天氣圖示）：
// 只補視覺缺的欄位，不覆蓋視覺已有性別／體型；天氣例外：
// 夜晴彎月／夜多雲雲+月／陰天扁雲三種強形狀與視覺的
// sunny/partly/cloudy 互斥誤判時，以像素形狀為準糾正
// （2026-12-28 夜間晴天被判陰天）。
// 特尺橫幅（XXL/XXS）圖性別還沒顯示、顏色區是背景，
// 不套顏色性別（交給第二張合併）；HXXL/WXXL 是覆蓋層
// 標記、名稱列可見，照補。
function applyPixelFill(rawFields, pixel) {
  const f = validatePhotoFields(rawFields);
  if (!f || !pixel) return f;
  if (!f.size && pixel.size) f.size = pixel.size;
  const bannerSize = /^(XXL|XXS)$/.test(f.size || "");
  if (!f.gender && !bannerSize && pixel.gender) f.gender = pixel.gender;
  const pixelWeather = pixel.weather || (pixel.weatherStats
    ? weatherFromIconStats(pixel.weatherStats, f) : "");
  if (!f.weather) {
    if (pixelWeather) f.weather = pixelWeather;
  } else if (pixelWeather && pixelWeather !== f.weather &&
             weatherShapeKind(pixel.weatherStats) &&
             ["sunny", "partly", "cloudy"].includes(f.weather) &&
             ["sunny", "partly", "cloudy"].includes(pixelWeather)) {
    f.weather = pixelWeather;
  }
  return validatePhotoFields(f);
}
// OCR 補欄：視覺缺核心欄位時才用，只補空欄（merge 視覺優先），
// OCR 推論的裝扮／天氣不進視覺結果（文字看不到裝扮、推論
// 可能誤加；天氣 OCR 本來就讀不到圖示）。
function fillMissingFromOcrFields(visionRaw, ocrRaw) {
  let vision = validatePhotoFields(visionRaw);
  const ocr = normalizePhotoFields(ocrRaw);
  if (!vision || !ocr) return vision;
  // OCR 三圍 vs 視覺三圍衝突（嘟嘟 IV67）：OCR 三圍來自
  // ATK/DEF/STA 或 a/b/c 文字、視覺三圍可能是只看到百分比
  // 捏造的。同總和（百分比相同）或 OCR 公式吻合而視覺不吻合
  // 時以 OCR 三圍為準；視覺公式已吻合就不被 OCR 誤讀蓋掉。
  if (vision.species_en && ocr.species_en &&
      vision.species_en.toLowerCase() ===
        ocr.species_en.toLowerCase() &&
      vision.iv && ocr.iv &&
      vision.iv.join("/") !== ocr.iv.join("/")) {
    const formulaOk = (f) => f.cp != null && f.level != null &&
      calculateCpForFields(f) === f.cp;
    const sameTotal =
      vision.iv[0] + vision.iv[1] + vision.iv[2] ===
      ocr.iv[0] + ocr.iv[1] + ocr.iv[2];
    if ((formulaOk(ocr) && !formulaOk(vision)) ||
        (sameTotal && !formulaOk(vision))) {
      vision = { ...vision, iv: ocr.iv,
                 iv_percent: ocr.iv_percent != null
                   ? ocr.iv_percent : vision.iv_percent };
    }
  }
  const merged = mergePhotoFields(vision,
    { ...ocr, costume_en: "", weather: "" },
    { aVision: true, bVision: false });
  return merged ? validatePhotoFields(merged) : vision;
}
function ocrFillNeeded(rawFields) {
  const f = validatePhotoFields(rawFields);
  // CP 沒讀到但等級＋非極端三圍算得出公式 CP 時也要 OCR 補欄：
  // 三圍可能是模型只看到百分比捏造的（嘟嘟 IV67 捏造 15/9/6），
  // 公式 CP 跟著錯。OCR 讀 CP 弧／ATK/DEF/STA 交叉核對；
  // IV100/0 三圍唯一確定、橫幅蓋 CP 公式補算可信，不跑 OCR。
  const uncorroboratedIv = f && f.cp == null && f.iv &&
    f.iv_percent !== 100 && f.iv_percent !== 0 &&
    !f.iv.every((v) => v === 15) && !f.iv.every((v) => v === 0);
  return Boolean(f && f.species_en &&
    (!f.gender || f.level == null || !f.iv || uncorroboratedIv ||
     (f.cp == null && calculatePhotoCp(f) == null) ||
     !(f.pvp || []).length));
}

// 兩張截圖合併（Pokemod 有時要分兩張：超巨大橫幅蓋住性別／CP，
// 另一張才看得到性別／CP）：第二張只補第一張的空欄，不覆蓋已有值。
// 物種不同、或兩張都有值卻互相衝突（性別／等級／IV／形態／裝扮／
// 天氣／體型不同）就不是同一隻，回 null 各自輸出不硬合。
function photoFieldsConflict(a, b) {
  const scalar = ["form_en", "costume_en", "gender", "weather", "size",
                  "level"];
  for (const key of scalar) {
    if (a[key] && b[key] && String(a[key]) !== String(b[key])) return true;
  }
  if (a.iv && b.iv && a.iv.join("/") !== b.iv.join("/")) return true;
  // CP 兩張不同但等級＋IV 相同：公式核對會校正（球數誤讀），不算衝突；
  // 等級／IV 缺一邊又 CP 不同，無法確認同一隻，視為衝突
  if (a.cp != null && b.cp != null && a.cp !== b.cp &&
      !(a.level != null && a.level === b.level && a.iv && b.iv)) {
    return true;
  }
  return false;
}
function mergePhotoFields(rawA, rawB, opts) {
  let a = validatePhotoFields(rawA);
  let b = validatePhotoFields(rawB);
  if (!a || !b) return null;
  // 兩邊三圍不同但總和相同（百分比相同）：一邊可能是只看到
  // 百分比捏造的。CP＋等級公式只吻合一邊就留那邊，否則兩邊
  // 都丟三圍保百分比合併成一筆，不要因三圍衝突拆成兩筆輸出。
  if (a.iv && b.iv && a.iv.join("/") !== b.iv.join("/") &&
      a.iv[0] + a.iv[1] + a.iv[2] === b.iv[0] + b.iv[1] + b.iv[2] &&
      a.species_en && b.species_en &&
      a.species_en.toLowerCase() === b.species_en.toLowerCase()) {
    const cp = a.cp != null ? a.cp : b.cp;
    const level = a.level != null ? a.level : b.level;
    const matching = cp != null && level != null
      ? [a.iv, b.iv].filter((iv) => calculateCpForFields({
          ...a, cp, level, iv }) === cp)
      : [];
    const chosen = matching.length === 1 ? matching[0] : null;
    a = { ...a, iv: chosen };
    b = { ...b, iv: chosen };
  }
  if (!a.species_en && !b.species_en) return null;
  // 視覺辨識優先：OCR 空欄／誤讀絕不覆蓋視覺的性別／天氣／裝扮
  const visionSide = opts && opts.aVision && !opts.bVision ? a
    : opts && opts.bVision && !opts.aVision ? b : null;
  // 一邊物種是另一邊 PvP 列的進化標籤（如一張認出蔓藤怪、另一張
  // 只認到巨蔓藤標籤被當主怪）：以主怪那邊為準合併，不因物種
  // 不同就拆成兩筆；誤認邊的 PvP 列重映射回主怪，避免 UL#8
  // 被寫成進化型的排名。
  let mainSide = null;
  let evoSide = null;
  if (a.species_en && b.species_en &&
      a.species_en.toLowerCase() !== b.species_en.toLowerCase()) {
    const isEvoOf = (side, other) => (side.pvp || []).some((p) =>
      p.evolution_en &&
      p.evolution_en.toLowerCase() === other.species_en.toLowerCase());
    if (isEvoOf(a, b) && !isEvoOf(b, a)) {
      mainSide = a; evoSide = b;
    } else if (isEvoOf(b, a) && !isEvoOf(a, b)) {
      mainSide = b; evoSide = a;
    } else if (isEvolutionRelative(speciesDexByName(a.species_en),
                                   speciesDexByName(b.species_en))) {
      // 圖鑑家族直系：兩張一邊認進化前、一邊認進化後。CP 公式
      // 證據優先（公式吻合那邊是主怪）；無證據時進化前為主怪
      // （誤認來自 PvP 後面進化列，進化前不會出現在進化列）。
      const cpOk = (side) => side.cp != null && side.level != null &&
        Array.isArray(side.iv) &&
        calculateCpForFields(side) === side.cp;
      if (cpOk(a) && !cpOk(b)) { mainSide = a; evoSide = b; }
      else if (cpOk(b) && !cpOk(a)) { mainSide = b; evoSide = a; }
      else if (evolutionAncestors(speciesDexByName(b.species_en))
          .includes(speciesDexByName(a.species_en))) {
        mainSide = a; evoSide = b;
      } else { mainSide = b; evoSide = a; }
    } else {
      return null;
    }
  }
  if (!visionSide && photoFieldsConflict(a, b)) return null;
  const pick = (key) => {
    if (visionSide && visionSide[key] !== "" && visionSide[key] != null) {
      return visionSide[key];
    }
    if (mainSide && mainSide[key] !== "" && mainSide[key] != null) {
      return mainSide[key];
    }
    return a[key] !== "" && a[key] != null ? a[key] : b[key];
  };
  const pickNum = (key) => visionSide && visionSide[key] != null
    ? visionSide[key] : a[key] != null ? a[key] : b[key];
  const remapPvp = (side) => (side.pvp || []).map((p) =>
    side === evoSide && mainSide
      ? { ...p, species_en: mainSide.species_en, evolution_en: "" }
      : p);
  const pvpByKey = new Map();
  const pvpSides = mainSide ? [mainSide, evoSide] : [a, b];
  const mainLeagueRanks = new Set(mainSide
    ? (mainSide.pvp || []).map((p) => p.league + "|" + p.rank) : []);
  for (const side of pvpSides) {
    for (const p of remapPvp(side)) {
      // 誤認邊與主怪邊同聯盟同名次是同一列，只留主怪邊的標籤
      if (side === evoSide &&
          mainLeagueRanks.has(p.league + "|" + p.rank)) continue;
      const key = [p.league, p.rank,
                   (p.evolution_en || p.species_en || "").toLowerCase()]
        .join("|");
      if (!pvpByKey.has(key)) pvpByKey.set(key, p);
    }
  }
  // 兩張合併後欄位才齊全（CP/IV 在一張、XXL 在另一張）：
  // 帕底亞烏波任意 IV 公式吻合補聖誕帽，不要合併完裝扮還是空
  return validatePhotoFields(applyWooperSantaHatInference({
    species_en: mainSide ? mainSide.species_en
      : a.species_en || b.species_en,
    form_en: pick("form_en"), costume_en: pick("costume_en"),
    gender: pick("gender"), weather: pick("weather"), size: pick("size"),
    cp: pickNum("cp"), level: pickNum("level"),
    iv_percent: pickNum("iv_percent"),
    iv: visionSide && visionSide.iv ? visionSide.iv : a.iv || b.iv,
    pvp: [...pvpByKey.values()],
  }));
}
// 像素先判（特尺橫幅／性別顏色／天氣圖示）：兩張一起貼時
// 任一張的像素結果先登記，另一張視覺齊全就只合併像素欄位，
// 不再把這張的 10 台模型逐對打完。橫幅圖不套顏色性別。
function pixelFieldsFromInfo(info) {
  const size = (info && info.size) || "";
  return validatePhotoFields({
    species_en: "", form_en: "", costume_en: "",
    gender: /^(XXL|XXS)$/.test(size) ? "" : (info && info.gender) || "",
    weather: "", size, cp: null, level: null,
    iv_percent: null, iv: null, pvp: [],
  });
}
function mergeSiblingPixel(siblingFields, pixelInfo) {
  if (!siblingFields || !siblingFields.species_en) return null;
  const merged = mergePhotoFields(siblingFields,
    pixelFieldsFromInfo(pixelInfo),
    { aVision: true, bVision: false });
  if (!merged) return null;
  return applyPixelFill(merged, {
    size: pixelInfo && pixelInfo.size,
    gender: pixelInfo && pixelInfo.gender,
    weatherStats: pixelInfo && pixelInfo.weatherStats,
  });
}
// 另一張視覺＋這張像素是否已齊全到可以停掉這張視覺：
// 物種／性別／等級／IV／CP（或公式）／PvP 都要有；特尺要嘛
// 已有、要嘛橫幅像素明確不在（分數全低）；天氣圖示在但
// 分類不出來就不停，交給視覺判。缺任一就繼續辨識，不犧牲準確。
function siblingGateReason(siblingFields, pixelInfo) {
  const merged = mergeSiblingPixel(siblingFields, pixelInfo);
  if (!merged || !merged.species_en) return "no-species";
  if (!merged.gender) return "no-gender";
  if (merged.level == null) return "no-level";
  if (!merged.iv) return "no-iv";
  if (merged.cp == null && calculatePhotoCp(merged) == null) {
    return "no-cp";
  }
  if (!(merged.pvp || []).length) return "no-pvp";
  if (!merged.size) {
    const sc = pixelInfo && pixelInfo.bannerScores;
    const maxScore = sc ? Math.max(sc.XXL || 0, sc.XXS || 0,
      sc.XXLLeft || 0, sc.XXSLeft || 0,
      sc.XXLRight || 0, sc.XXSRight || 0) : null;
    if (maxScore == null) return "banner-no-scores";
    if (maxScore >= 0.29) return "banner-ambiguous";
  }
  if (pixelInfo && pixelInfo.weatherPresent && !merged.weather) {
    return "weather-unclassified";
  }
  return "";
}
function siblingMergeComplete(siblingFields, pixelInfo) {
  if (siblingGateReason(siblingFields, pixelInfo)) return null;
  return mergeSiblingPixel(siblingFields, pixelInfo);
}

// 欄位不完整（性別被橫幅蓋住、CP／等級／IV 缺）：可能還有第二張截圖，
// 輸出前多等一陣子讓第二張合併進來，只出一筆完整版
function photoFieldsIncomplete(rawF) {
  const f = validatePhotoFields(rawF);
  if (!f) return false;
  // CP 被橫幅蓋住但物種＋等級＋IV 齊全：公式補得出來，不算不完整，
  // 不用為了 CP 多等第二張（性別等其他欄位缺才等）
  const cpMissing = f.cp == null && calculatePhotoCp(f) == null;
  return Boolean(!f.gender || cpMissing || f.level == null || !f.iv);
}

// 欄位 → 多行報怪文字，餵回既有 parseSpawnText（格式/署名/座標全沿用）
function synthesizePhotoReport(rawFields) {
  const f = validatePhotoFields(rawFields);
  if (!f || !f.species_en) return null;
  // 視覺模型路徑裝扮漏讀也要補：帕底亞烏波 CP 缺失／<= 0 時
  // 公式 CP（LV29 IV100 = 531）推聖誕帽，不要輸出無裝扮版。
  // CP 有讀到時不推論（模型看得到裝扮、空就是沒裝扮，不覆蓋）
  if (f.cp == null) applyWooperSantaHatInference(f);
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
  // CP 核對：物種＋等級＋IV 齊全時公式 CP 為準（橫幅蓋住補算，
  // 畫面數字誤讀如精靈球數量 601 被當 CP 也校正）；缺等級/IV 才用讀到的
  const calcCp = calculatePhotoCp(f);
  let cp = f.cp;
  if (calcCp != null) {
    if (cp != null && cp !== calcCp) {
      console.log("[photo] CP corrected " + cp + " -> " + calcCp +
        " (" + f.species_en + " LV" + f.level + ")");
    }
    cp = calcCp;
  }
  if (cp != null) lines.push("CP " + cp);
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
// 已用座標的去重窗：與相片輸出去重 claim 同為 3 分鐘。窗內同物種
// ＋同座標的座標補送視為同一筆（第二張截圖等級／CP 誤讀時
// claimPhotoOutput 的等級＋IV key 對不上，靠這裡擋第三筆）；
// 窗外重貼實測照常補送。
const PHOTO_COORD_USED_WINDOW_MS = 180 * 1000;
function consumedSpeciesOf(fields) {
  if (!fields) return "";
  if (typeof fields === "string") return fields.toLowerCase();
  return String(fields.species_en || fields.species || "").toLowerCase();
}
async function markPhotoCoordConsumed(userId, coord, fields) {
  if (!userId || !coord) return;
  const entry = {
    coord: normalizeCoord(coord),
    species: consumedSpeciesOf(fields),
    ts: Date.now(),
  };
  photoCoordConsumed.set(userId, {
    ...entry,
    expiry: Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000,
  });
  if (redisConfig()) {
    try {
      await redisCmd(["SET", photoConsumedKey(userId),
                      JSON.stringify(entry),
                      "EX", String(PHOTO_PENDING_TTL_SECONDS)]);
    } catch (e) {}
  }
}
async function getPhotoCoordConsumed(userId) {
  if (!userId) return null;
  const hit = photoCoordConsumed.get(userId);
  if (hit && hit.expiry > Date.now()) return hit;
  if (hit) photoCoordConsumed.delete(userId);
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GET", photoConsumedKey(userId)]);
      if (value) {
        let entry = null;
        try {
          const parsed = JSON.parse(value);
          if (parsed && parsed.coord) {
            entry = {
              coord: normalizeCoord(parsed.coord),
              species: String(parsed.species || "").toLowerCase(),
              ts: Number(parsed.ts) || 0,
            };
          }
        } catch (e) { /* 舊版純座標字串 */ }
        if (!entry) {
          entry = { coord: normalizeCoord(value), species: "", ts: 0 };
        }
        photoCoordConsumed.set(userId, {
          ...entry,
          expiry: Date.now() + PHOTO_PENDING_TTL_SECONDS * 1000,
        });
        return entry;
      }
    } catch (e) {}
  }
  return null;
}
async function isPhotoCoordConsumed(userId, coord) {
  if (!userId || !coord) return false;
  const entry = await getPhotoCoordConsumed(userId);
  return Boolean(entry && entry.coord === normalizeCoord(coord));
}
// 座標補送是否重複：同座標剛完成一筆同物種輸出（3 分鐘內）就抑制。
// 不同物種同座標是另一隻，不擋；物種不明（舊標記／pending 欄位缺）
// 只靠座標判斷。pending 欄位跨 request 合併失敗（等級／CP 誤讀
// 衝突）時第二張已出無座標版，補送同座標不能再出第三筆。
async function photoCoordAlreadyUsedFor(userId, coord, fields, report) {
  const used = await getPhotoCoordConsumed(userId);
  if (!used || used.coord !== normalizeCoord(coord)) return false;
  if (used.ts && Date.now() - used.ts > PHOTO_COORD_USED_WINDOW_MS) {
    return false;
  }
  if (!used.species) return true;
  const species = consumedSpeciesOf(fields);
  if (species) return species === used.species;
  const head = String(report || "").split("\n")[0]
    .replace(/\([^)]*\)/g, " ").toLowerCase();
  return head.split(/[^a-z'-]+/).includes(used.species) ||
    head.includes(used.species);
}
async function clearPhotoPending(userId) {
  if (!userId) return;
  photoMemory.delete(userId);
  if (redisConfig()) {
    try { await redisCmd(["DEL", photoKey(userId)]); } catch (e) {}
  }
}

// ---- 兩張截圖 pending 合併（Redis，2 分鐘窗）----
// 第一張辨識完先把欄位存 pending（photo-fields），輸出前等第二張；
// 第二張在第一張處理中到達時先登記（photo-second：arrived→fields→
// consumed/not-consumed），自己不輸出，第一張合併後只出一筆。
// 第二張晚到（第一張已輸出、2 分鐘內）也跟 pending 欄位合併補齊，
// 座標沿用第一張的；合併後沒新增資訊就不重複輸出。
const PHOTO_MERGE_TTL_SECONDS = 120;
const photoFieldsMemory = new Map(); // userId -> {data, expiry}
const photoSecondMemory = new Map(); // userId -> {data, expiry}
const photoFieldsKey = (userId) => "photo-fields:" + userId;
const photoSecondKey = (userId) => "photo-second:" + userId;

async function setPhotoJson(memory, key, userId, data) {
  if (!userId) return;
  memory.set(userId, {
    data, expiry: Date.now() + PHOTO_MERGE_TTL_SECONDS * 1000 });
  if (redisConfig()) {
    try {
      await redisCmd(["SET", key(userId), JSON.stringify(data),
                      "EX", String(PHOTO_MERGE_TTL_SECONDS)]);
    } catch (e) { /* 記憶體備援即可 */ }
  }
}
async function getPhotoJson(memory, key, userId) {
  if (!userId) return null;
  if (redisConfig()) {
    try {
      const value = await redisCmd(["GET", key(userId)]);
      if (value) {
        const data = JSON.parse(value);
        memory.set(userId, {
          data, expiry: Date.now() + PHOTO_MERGE_TTL_SECONDS * 1000 });
        return data;
      }
      // Redis 查無：別台 instance 可能已清掉，記憶體舊值不可信
      if (memory.get(userId) &&
          memory.get(userId).expiry <= Date.now()) memory.delete(userId);
    } catch (e) { /* Redis 掛了退回記憶體 */ }
  }
  const mem = memory.get(userId);
  if (mem && mem.expiry > Date.now()) return mem.data;
  if (mem) memory.delete(userId);
  return null;
}
async function clearPhotoJson(memory, key, userId) {
  if (!userId) return;
  memory.delete(userId);
  if (redisConfig()) {
    try { await redisCmd(["DEL", key(userId)]); } catch (e) {}
  }
}
const setPendingPhotoFields = (userId, data) =>
  setPhotoJson(photoFieldsMemory, photoFieldsKey, userId, data);
const getPendingPhotoFields = (userId) =>
  getPhotoJson(photoFieldsMemory, photoFieldsKey, userId);
const clearPendingPhotoFields = (userId) =>
  clearPhotoJson(photoFieldsMemory, photoFieldsKey, userId);
const setSecondPhoto = (userId, data) =>
  setPhotoJson(photoSecondMemory, photoSecondKey, userId, data);
const getSecondPhoto = (userId) =>
  getPhotoJson(photoSecondMemory, photoSecondKey, userId);
const clearSecondPhoto = (userId) =>
  clearPhotoJson(photoSecondMemory, photoSecondKey, userId);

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
// 相片辨識完、輸出前等一下座標／第二張截圖：座標或第二張 webhook
// 可能還在路上，等到就合併只出一筆；欄位不完整（性別被超巨大橫幅
// 蓋住等）等久一點，因為使用者多半馬上補第二張；等不到才出
// 無座標版並記 pending 等後補。第二張已登記到達就等它辨識完。
async function waitForSecondPhotoAndCoord(userId, fields, initialCoord) {
  let coord = initialCoord || "";
  if (!userId) return { coord, second: null };
  const baseGrace = process.env.PHOTO_MERGE_GRACE_MS
    ? envMs("PHOTO_MERGE_GRACE_MS", 1000)
    : envMs("PHOTO_COORD_GRACE_MS", 1000);
  const grace = photoFieldsIncomplete(fields)
    ? Math.max(baseGrace, envMs("PHOTO_MERGE_INCOMPLETE_GRACE_MS", 6000))
    : baseGrace;
  let deadline = Date.now() + grace;
  let second = null;
  let extended = false;
  for (;;) {
    if (!coord) coord = (await takeWaitingCoord(userId)) || "";
    const reg = await getSecondPhoto(userId);
    if (reg && (reg.status === "fields" || reg.status === "failed")) {
      second = reg;
      if (!coord && reg.coord) coord = String(reg.coord).trim();
      break;
    }
    // 第二張像素先到（特尺／性別／天氣）：跟這張視覺合併已
    // 齊全就立刻出，不等第二張把模型逐對打完；不齊全才等它視覺。
    if (reg && reg.status === "pixel" && fields &&
        siblingMergeComplete(fields, {
          size: reg.fields && reg.fields.size,
          gender: reg.fields && reg.fields.gender,
          weatherStats: reg.weatherStats,
          weatherPresent: reg.weatherPresent,
          bannerScores: reg.bannerScores,
        })) {
      second = reg;
      if (!coord && reg.coord) coord = String(reg.coord).trim();
      break;
    }
    if (reg && (reg.status === "arrived" ||
        reg.status === "pixel") && !extended) {
      if (reg.status === "pixel" && fields) {
        console.log("[photo] sibling gate waiting: " +
          siblingGateReason(fields, {
            size: reg.fields && reg.fields.size,
            gender: reg.fields && reg.fields.gender,
            weatherStats: reg.weatherStats,
            weatherPresent: reg.weatherPresent,
            bannerScores: reg.bannerScores,
          }));
      }
      extended = true;
      deadline = Math.max(deadline,
        Date.now() + envMs("PHOTO_SECOND_FIELDS_WAIT_MS", 25000));
    }
    if (Date.now() >= deadline) break;
    await sleep(Math.min(envMs("PHOTO_COORD_POLL_MS", 250),
                         Math.max(0, deadline - Date.now())));
  }
  if (!coord) coord = (await takeWaitingCoord(userId)) || "";
  return { coord, second };
}

// 新相片開始：只清上一筆的 done 標記，consumed（已用座標＋物種）
// 保留。重貼同一張相片＋同一組座標時座標 webhook 看到 claim 會
// 登記等待合併，不需要清 consumed；清掉反而讓第二張截圖出
// 無座標版後、同座標補送又出第三筆（信使鳥 CP938→CP48 實測）。
async function clearPhotoDone(userId) {
  if (!userId) return;
  photoDoneMemory.delete(userId);
  if (redisConfig()) {
    try {
      await redisCmd(["DEL", photoDoneKey(userId)]);
    } catch (e) {}
  }
}
const clearPhotoDoneConsumed = clearPhotoDone;

// OCR 原文除錯 log（截斷 500 字）：實測缺 CP/等級/性別/裝扮時，
// 從 Vercel log 直接看 tesseract 讀到什麼，不用猜
function logOcrDebug(text, fields) {
  const raw = String(text || "");
  console.log("[photo-ocr] raw text (" + raw.length + " chars): " +
    JSON.stringify(raw.slice(0, 500)));
  console.log("[photo-ocr] fields: " + JSON.stringify(fields || null));
}

async function recognizePhoto(event, opts) {
  let fields = null;
  let usedVision = false;
  let pixelOnly = false;
  let pixelInfo = null;
  try {
    const { buf, mime } = opts && opts.image
      ? opts.image : await downloadLineImage(event.message, opts);
    // 像素三檢查先判（特尺橫幅／性別顏色／天氣圖示，本地解圖
    // 快）：先登記給另一張截圖，另一張視覺齊全就只合併這張
    // 像素欄位、停掉這張視覺，不逐對打完 10 台。OCR worker
    // 同時預熱，模型全失敗掉 OCR 時不用再等冷啟動。
    const bannerPromise = sizeByBanner(buf).catch((e) => {
      console.error("size banner failed:", e && e.message);
      return { size: "", scores: null };
    });
    const genderPromise = genderByColor(buf).catch((e) => {
      console.error("gender color failed:", e && e.message);
      return { gender: "", blue: 0, pink: 0 };
    });
    const weatherPromise = weatherByIcon(buf, null).catch((e) => {
      console.error("weather icon failed:", e && e.message);
      return { weather: "", present: false, stats: null };
    });
    if (opts && opts.pixelInfo) {
      pixelInfo = opts.pixelInfo;
    } else {
      const [byBanner, byColor, byIcon] = await Promise.all([
        bannerPromise, genderPromise, weatherPromise]);
      pixelInfo = {
        size: byBanner.size || "",
        gender: byColor.gender || "",
        weatherStats: byIcon.stats || null,
        weatherPresent: Boolean(byIcon.present),
        bannerScores: byBanner.scores || null,
      };
      const sc = byBanner.scores || {};
      console.log("[photo-pixel] size-banner xxl=" +
        (sc.XXL || 0).toFixed(3) + " xxs=" + (sc.XXS || 0).toFixed(3) +
        " size=" + (pixelInfo.size || "-") +
        " gender-color blue=" + byColor.blue + " pink=" + byColor.pink +
        " gender=" + (pixelInfo.gender || "-") +
        " weather-icon present=" + byIcon.present);
    }
    const pixelFields = pixelFieldsFromInfo(pixelInfo);
    if (opts && opts.onPixel) {
      try { await opts.onPixel(pixelInfo, pixelFields); } catch (e) {}
    }
    // 橫幅像素曖昧（分數 >=0.29 但沒過特尺門檻，2026-12-28
    // 信使鳥實測：另一張視覺齊全、這張因 banner-ambiguous
    // 不停、10 台全打完 48 秒）：平行跑橫幅裁切 OCR 補判
    // 超巨大／超迷你，判到就更新 pixelInfo 並重新登記，
    // shouldStopVision 輪詢立刻看得到。不等 OCR 才打模型。
    {
      const sc = pixelInfo.bannerScores || {};
      const maxScore = Math.max(sc.XXL || 0, sc.XXS || 0,
        sc.XXLLeft || 0, sc.XXSLeft || 0,
        sc.XXLRight || 0, sc.XXSRight || 0);
      if (!pixelInfo.size && maxScore >= 0.29) {
        const bannerOcr = (async () => {
          let text = "";
          if (opts && opts.ocrText != null) {
            text = opts.ocrText;
          } else {
            const size = imageSize(buf);
            if (!size) return;
            const rect = ocrCropRects(size.width, size.height)
              .find((r) => r.name === "banner");
            if (!rect) return;
            text = await ocrCrop(buf, rect);
          }
          const ocrSize = extractPhotoFields(text).size;
          if (/^(XXL|XXS)$/.test(ocrSize || "") && !pixelInfo.size) {
            pixelInfo.size = ocrSize;
            console.log("[photo-pixel] banner OCR tiebreak size=" +
              ocrSize);
            if (opts && opts.onPixel) {
              try {
                await opts.onPixel(pixelInfo,
                  pixelFieldsFromInfo(pixelInfo));
              } catch (e) {}
            }
          }
        })();
        bannerOcr.catch((e) =>
          console.error("banner OCR tiebreak failed:", e && e.message));
      }
    }
    // 補欄只填空欄、不覆蓋視覺已有值（像素已先判完，不再等）
    const pixelFill = async (rawFields) => {
      const f = validatePhotoFields(rawFields);
      if (!f || !f.species_en) return f;
      return applyPixelFill(f, {
        size: pixelInfo.size, gender: pixelInfo.gender,
        weatherStats: pixelInfo.weatherStats,
      });
    };
    const shouldStopVision = opts && opts.shouldStopVision
      ? () => opts.shouldStopVision(pixelInfo) : null;
    if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) {
      getOcrWorker().catch(() => {});
      // 另一張視覺已齊全、這張像素補齊特尺／性別／天氣：
      // 一台模型都不打，直接交像素欄位合併
      if (shouldStopVision && await shouldStopVision().catch(() => false)) {
        console.log("[photo] sibling complete before vision, " +
          "pixel fields only");
        return { fields: pixelFieldsFromInfo(pixelInfo), usedVision: false,
                 pixelOnly: true, pixelInfo };
      }
      try {
        fields = await visionExtract(buf, mime, { shouldStopVision });
        usedVision = Boolean(fields && fields.species_en);
        if (usedVision) {
          fields = await pixelFill(fields);
          // 視覺齊全先登記：另一張還在逐對打模型時可立刻停掉，
          // 只合併它的像素欄位（特尺／性別／天氣）
          if (opts && opts.onVisionFields) {
            try { await opts.onVisionFields(fields, pixelInfo); }
            catch (e) {}
          }
          // OCR 只補視覺缺的核心欄位（性別／CP／等級／IV／PvP）：
          // 完整視覺完全不跑 OCR；worker 還沒 warm 就跳過，
          // 不為補欄等冷啟動；warm 時全圖 OCR 短逾時上限，
          // 超時就用視覺結果，不拖住回覆。
          if (ocrFillNeeded(fields)) {
            let ocrFields = null;
            if (opts && opts.ocrText != null) {
              ocrFields = extractPhotoFields(opts.ocrText);
              if (Array.isArray(opts.ocrCropTexts)) {
                ocrFields = mergeOcrCropFields(
                  ocrFields, opts.ocrCropTexts);
              }
            } else if (ocrWorkerReady) {
              try {
                const text = await ocrRecognize(buf, {
                  timeoutMs: Math.min(envMs(
                    "PHOTO_OCR_FILL_TIMEOUT_MS", 2500), 4000),
                });
                if (text) ocrFields = extractPhotoFields(text);
              } catch (e) {
                console.error("vision OCR fill failed:",
                  e && e.message);
              }
            }
            if (ocrFields) {
              const before = JSON.stringify(fields);
              fields = fillMissingFromOcrFields(fields, ocrFields);
              if (JSON.stringify(fields) !== before) {
                console.log("[photo-vision] OCR filled missing: " +
                  JSON.stringify({
                    gender: fields.gender, cp: fields.cp,
                    level: fields.level, iv: fields.iv,
                    pvp: (fields.pvp || []).length,
                  }));
              }
            }
            // 全圖 OCR 仍缺 CP／等級／三圍（或三圍未經 CP 核對）：
            // 裁 overlay 區放大重讀（67% LVL／ATK|DEF|STA／CP 弧
            // 都在上方小字，全圖 OCR 常整段漏掉，嘟嘟 IV67 實測），
            // CP 仍缺再裁名稱列。worker warm 才跑、短逾時不拖回覆。
            if (!(opts && opts.ocrText != null) && ocrWorkerReady &&
                (fields.cp == null || fields.level == null ||
                 !fields.iv)) {
              const imgSize = imageSize(buf);
              const rects = imgSize ? Object.fromEntries(
                ocrCropRects(imgSize.width, imgSize.height)
                  .map((r) => [r.name, r])) : {};
              for (const name of ["overlay", "nameBar"]) {
                if (name === "nameBar" && fields.cp != null) break;
                if (!rects[name]) continue;
                try {
                  const cropText = await ocrCrop(buf, rects[name],
                    name === "overlay" ? 2500 : 1500);
                  if (cropText) {
                    fields = fillMissingFromOcrFields(fields,
                      extractPhotoFields(cropText));
                    console.log("[photo-vision] OCR " + name +
                      " crop fill: " + JSON.stringify({
                        cp: fields.cp, level: fields.level,
                        iv: fields.iv,
                      }));
                  }
                } catch (e) {
                  console.error("vision OCR crop fill failed:", name,
                    e && e.message);
                }
                if (fields.cp != null && fields.level != null &&
                    fields.iv) break;
              }
            }
          }
        }
      } catch (e) {
        if (e && e.code === "SIBLING_COMPLETE") {
          // 另一張已齊全：這張只交像素欄位，不掉 OCR、不重跑
          return { fields: pixelFieldsFromInfo(pixelInfo), usedVision: false,
                   pixelOnly: true, pixelInfo };
        }
        console.error("vision extract failed, OCR fallback:", e && e.message);
      }
    }
    if (!usedVision && !pixelOnly) {
      if (opts && opts.ocrText != null) {
        fields = extractPhotoFields(opts.ocrText);
        if (Array.isArray(opts.ocrCropTexts)) {
          fields = mergeOcrCropFields(fields, opts.ocrCropTexts);
        }
        fields = await pixelFill(fields);
      } else {
        const ocr = await ocrImageFields(buf,
          Promise.resolve({ size: pixelInfo.size,
                            scores: pixelInfo.bannerScores }),
          { genderPromise: Promise.resolve(
              { gender: pixelInfo.gender, blue: 0, pink: 0 }),
            weatherPromise: Promise.resolve(
              { weather: "", present: pixelInfo.weatherPresent,
                stats: pixelInfo.weatherStats }) });
        fields = ocr.fields;
        logOcrDebug(ocr.text, fields);
        if (ocr.cropTexts.length) {
          console.log("[photo-ocr] crops: " +
            JSON.stringify(ocr.cropTexts.map((t) =>
              (t && typeof t === "object"
                ? t.name + ": " + String(t.text || "")
                : String(t || "")).slice(0, 200))));
        }
      }
    }
  } catch (e) {
    console.error("photo download/OCR failed:", e && e.message);
  }
  return { fields: validatePhotoFields(fields), usedVision,
           pixelOnly, pixelInfo };
}
// ---- 相片輸出去重 claim（3 分鐘）----
// 同一使用者同物種＋等級＋IV＋座標在 3 分鐘內重複輸出（兩張截圖、
// 座標補送、webhook 重送曾一次出 4 筆）只出第一筆，後續完全抑制。
// Redis SET NX claim 跨 instance；記憶體備援。第二張截圖合併後
// 新增資訊（性別／XXL 等第一筆沒有的欄位）不是重複，照常出完整版。
const PHOTO_OUTPUT_DEDUPE_TTL_SECONDS = 180;
const photoOutputMemory = new Map(); // key -> {report, expiry}
function photoOutputKey(userId, fields, coord) {
  const f = normalizePhotoFields(fields);
  if (!userId || !coord || !f || !f.species_en ||
      f.level == null || !f.iv) return "";
  const parts = String(coord).split(",").map((v) => Number(v.trim()));
  const coordKey = parts.length === 2 && parts.every(Number.isFinite)
    ? parts.map((v) => v.toFixed(5)).join(",")
    : normalizeCoord(coord);
  return "photo-output:" + userId + ":" +
    [f.form_en, f.species_en.toLowerCase(), f.level,
     f.iv.join("/"), coordKey].join("|");
}
function reportAddsInfo(prevReport, report) {
  if (!prevReport || prevReport === report) return false;
  const prevLines = new Set(String(prevReport).split("\n"));
  return String(report).split("\n").some((line) => !prevLines.has(line));
}
// 回傳 true=重複、抑制輸出；false=第一筆（或新增資訊）照常輸出
async function claimPhotoOutput(userId, fields, coord, report) {
  const key = photoOutputKey(userId, fields, coord);
  if (!key) return false;
  const expiry = Date.now() + PHOTO_OUTPUT_DEDUPE_TTL_SECONDS * 1000;
  if (redisConfig()) {
    try {
      const result = await redisCmd(
        ["SET", key, report, "NX", "EX",
         String(PHOTO_OUTPUT_DEDUPE_TTL_SECONDS)]);
      if (result) {
        photoOutputMemory.set(key, { report, expiry });
        return false;
      }
      const existing = await redisCmd(["GET", key]);
      if (existing && !reportAddsInfo(String(existing), report)) {
        console.log("[photo] duplicate output suppressed (3min claim): " +
          key);
        return true;
      }
      if (existing) {
        // 新增資訊的完整版：更新 claim，之後的重複照樣抑制
        await redisCmd(["SET", key, report, "EX",
                        String(PHOTO_OUTPUT_DEDUPE_TTL_SECONDS)]);
        photoOutputMemory.set(key, { report, expiry });
        return false;
      }
      // claim 剛過期：重新 claim 照常輸出
      const retry = await redisCmd(
        ["SET", key, report, "NX", "EX",
         String(PHOTO_OUTPUT_DEDUPE_TTL_SECONDS)]);
      if (retry) photoOutputMemory.set(key, { report, expiry });
      return !retry;
    } catch (e) { /* Redis 掛了退回記憶體 claim */ }
  }
  const mem = photoOutputMemory.get(key);
  if (mem && mem.expiry > Date.now() &&
      !reportAddsInfo(mem.report, report)) {
    console.log("[photo] duplicate output suppressed (3min claim): " + key);
    return true;
  }
  photoOutputMemory.set(key, { report, expiry });
  return false;
}

// 第一張（claim owner）處理：合併同批第二張／處理中登記的第二張／
// 2 分鐘內上一張 pending 欄位＋座標，只輸出一次。
// 回傳 {incompatibleExtras}：同批但不是同一隻的相片，釋放 claim 後
// 再各自輸出，不硬合。
async function processPhotoAsOwner(event, opts, recognized, signaturePromise) {
  const userId = event.source && event.source.userId;
  let { fields, usedVision } = recognized;
  const incompatibleExtras = [];
  for (const extra of recognized.extras || []) {
    const merged = fields && extra.fields
      ? mergePhotoFields(fields, extra.fields,
        { aVision: usedVision, bVision: extra.usedVision }) : null;
    if (merged) {
      fields = applyPixelFill(merged, {
        size: recognized.pixelInfo && recognized.pixelInfo.size,
        gender: recognized.pixelInfo && recognized.pixelInfo.gender,
        weatherStats: recognized.pixelInfo &&
          recognized.pixelInfo.weatherStats,
      });
      usedVision = usedVision || extra.usedVision;
    } else if (extra.fields && extra.fields.species_en) {
      incompatibleExtras.push(extra);
    }
  }
  // 上一張 pending（2 分鐘內）：第二張晚到也合併補齊，座標沿用上一張
  let prev = userId ? await getPendingPhotoFields(userId) : null;
  if (prev && (!prev.fields ||
      Date.now() - (prev.ts || 0) > PHOTO_MERGE_TTL_SECONDS * 1000 ||
      // 自己辨識中先登記的像素／視覺欄位不是上一張，不自我合併
      (opts && opts.claimToken &&
       prev.claimToken === opts.claimToken))) {
    prev = null;
  }
  let prevMerged = null;
  if (prev && fields) prevMerged = mergePhotoFields(prev.fields, fields,
      { aVision: prev.usedVision, bVision: usedVision });
  const prevReport = prevMerged ? synthesizePhotoReport(prev.fields) : null;
  if (prevMerged) {
    fields = prevMerged;
    usedVision = Boolean(prev.usedVision) || usedVision;
  }
  let coord = opts && opts.coord ? String(opts.coord).trim() : "";
  if (coord && userId) await clearWaitingCoord(userId, coord);
  // 辨識完先存 pending 欄位：第二張／座標後到都接得到合併
  if (userId && fields && fields.species_en) {
    await setPendingPhotoFields(userId, {
      fields, usedVision, coord: coord || (prevMerged && prev.coord) || "",
      // 保留 claimToken：第二張 shouldStopVision 靠它認 owner
      // 登記，覆蓋掉會讓第二張永遠停不下來（等滿 10 台）
      claimToken: (opts && opts.claimToken) || undefined,
      output: false, ts: prevMerged && prev.ts ? prev.ts : Date.now(),
    });
  }
  // 等第二張截圖／座標（同批已合併第二張且座標齊全就不用等）
  let second = null;
  if (userId && !recognized.skipMergeGrace &&
      !(recognized.extras && recognized.extras.length && coord)) {
    const waited = await waitForSecondPhotoAndCoord(userId, fields, coord);
    coord = waited.coord;
    second = waited.second;
  } else if (!coord && userId) {
    coord = (await takeWaitingCoord(userId)) || "";
  }
  if (second && (second.status === "fields" ||
      second.status === "pixel") && second.fields) {
    let merged = fields ? mergePhotoFields(fields, second.fields,
      { aVision: usedVision, bVision: second.usedVision }) : null;
    if (merged && second.status === "pixel") {
      merged = applyPixelFill(merged, {
        size: second.fields.size, gender: second.fields.gender,
        weatherStats: second.weatherStats,
      });
      // 像素合併還不齊全：不吃掉第二張，等它視覺完成再合併補齊
      if (!siblingMergeComplete(fields, {
        size: second.fields.size, gender: second.fields.gender,
        weatherStats: second.weatherStats,
        weatherPresent: second.weatherPresent,
        bannerScores: second.bannerScores,
      })) merged = null;
    }
    if (merged) {
      fields = applyPixelFill(merged, {
        size: recognized.pixelInfo && recognized.pixelInfo.size,
        gender: recognized.pixelInfo && recognized.pixelInfo.gender,
        weatherStats: recognized.pixelInfo &&
          recognized.pixelInfo.weatherStats,
      });
      usedVision = usedVision || Boolean(second.usedVision);
      await setSecondPhoto(userId,
        { ...second, status: "consumed", ts: Date.now() });
      console.log("[photo] two screenshots merged into one output");
    } else if (second.status === "pixel") {
      // 像素不齊全：第二張視覺還在跑，不標記，讓它完成後合併
      console.log("[photo] second pixel incomplete, vision continues");
    } else {
      // 不是同一隻：第二張自己輸出，不硬合
      await setSecondPhoto(userId,
        { ...second, status: "not-consumed", ts: Date.now() });
    }
  } else if (second && second.status === "failed") {
    await setSecondPhoto(userId,
      { ...second, status: "consumed", ts: Date.now() });
  }
  const report = synthesizePhotoReport(fields);
  if (!report) {
    const waiting = userId ? await takeWaitingCoord(userId) : null;
    await replyOrPush(event, textReply(PHOTO_FAIL), opts);
    if (waiting) await setPhotoDone(userId, waiting, "failed");
    if (userId) await clearPendingPhotoFields(userId);
    return { incompatibleExtras };
  }
  // 上一張已輸出、這張合併後沒新增資訊又沒新座標：不重複輸出
  // （帶座標重貼同一張是使用者實測，照常輸出完整版）
  if (prevMerged && prev.output && !coord &&
      synthesizePhotoReport(fields) === prevReport) {
    console.log("[photo] duplicate screenshot, no new fields, suppressed");
    if (userId) {
      await setPendingPhotoFields(userId, {
        fields, usedVision, coord: prev.coord || "",
        output: true, ts: Date.now(),
      });
    }
    return { incompatibleExtras };
  }
  if (!coord && prevMerged && prev.coord) coord = String(prev.coord).trim();
  // 3 分鐘去重 claim：同物種＋等級＋IV＋座標已出過就不重複出
  if (coord && await claimPhotoOutput(userId, fields, coord, report)) {
    if (userId) {
      await setPendingPhotoFields(userId, {
        fields, usedVision, coord, output: true, ts: Date.now(),
      });
      await clearPhotoPending(userId);
      await markPhotoCoordConsumed(userId, coord, fields);
      await setPhotoDone(userId, coord, "merged");
    }
    return { incompatibleExtras };
  }
  const signature = await signaturePromise;
  const { texts, mismatched, borderRescueNote } = await parseSpawnText(
    coord ? report + "\n" + coord : report,
    event.timestamp || Date.now(), signature || DEFAULT_SIGNATURE, opts);
  if (!texts.length) {
    await replyOrPush(event, textReply(PHOTO_FAIL), opts);
    if (coord) await setPhotoDone(userId, coord, "failed");
    return { incompatibleExtras };
  }
  const note = coord
    ? (usedVision ? null : PHOTO_OCR_NOTE_WITH_COORD)
    : (usedVision ? PHOTO_VISION_NOTE : PHOTO_OCR_NOTE);
  await sendSpawnMessages(event, texts, mismatched, note, opts,
                          borderRescueNote);
  if (userId) {
    // 保留合併後欄位 2 分鐘：晚到的第二張／座標還能補齊
    await setPendingPhotoFields(userId, {
      fields, usedVision, coord, output: true, ts: Date.now(),
    });
  }
  if (coord) {
    await clearPhotoPending(userId);
    await markPhotoCoordConsumed(userId, coord, fields);
    await setPhotoDone(userId, coord, "merged");
  } else {
    await setPhotoPending(userId, report);
  }
  logParse(userId, (coord ? "[photo+coord] " : "[photo] ") + report, texts);
  return { incompatibleExtras };
}

// 兩張一起貼的協調：像素先登記（owner 存 pending、第二張存
// second pixel），視覺齊全也先登記；另一張發現「對方視覺＋
// 自己像素」已齊全就停掉自己視覺，只交像素欄位合併，不逐對
// 打完 10 台。owner 用 claimToken 認自己的登記、第二張用
// token＋到達時的 claimToken，舊登記／上一隻不會誤停。
function photoCoordination(opts) {
  const c = opts && opts.coordination;
  if (!c || !c.userId) return {};
  const coord = opts.coord ? String(opts.coord).trim() : "";
  if (c.role === "owner") {
    return {
      // owner 像素不登記 pending：會覆蓋上一張完整欄位（晚到
      // 第二張就是 owner）；第二張只需要 owner 視覺齊全登記
      onVisionFields: async (fields) => {
        await setPendingPhotoFields(c.userId, {
          fields, usedVision: true, claimToken: c.claimToken,
          coord, output: false, ts: Date.now(),
        });
      },
      shouldStopVision: async (pixelInfo) => {
        const reg = await getSecondPhoto(c.userId);
        return Boolean(reg && reg.status === "fields" &&
          reg.usedVision && reg.fields &&
          (reg.ts || 0) >= c.startedAt - 2000 &&
          siblingMergeComplete(reg.fields, pixelInfo));
      },
    };
  }
  // role === "second"
  const publishSecond = async (data) => {
    const reg = await getSecondPhoto(c.userId);
    if (reg && reg.token === c.token &&
        (reg.status === "consumed" || reg.status === "not-consumed")) {
      return; // 第一張已合併／判定不同隻，不覆蓋
    }
    await setSecondPhoto(c.userId,
      { token: c.token, coord, ts: Date.now(), ...data });
  };
  return {
    onPixel: async (pixelInfo, pixelFields) => {
      await publishSecond({
        status: "pixel", fields: pixelFields, usedVision: false,
        weatherStats: pixelInfo.weatherStats,
        weatherPresent: pixelInfo.weatherPresent,
        bannerScores: pixelInfo.bannerScores,
      });
    },
    onVisionFields: async (fields) => {
      await publishSecond(
        { status: "fields", fields, usedVision: true });
    },
    shouldStopVision: async (pixelInfo) => {
      const reg = await getSecondPhoto(c.userId);
      if (reg && reg.token === c.token && reg.status === "consumed") {
        return true; // 第一張已用像素合併輸出
      }
      const pending = await getPendingPhotoFields(c.userId);
      return Boolean(pending && pending.usedVision && pending.fields &&
        c.claimToken && pending.claimToken === c.claimToken &&
        siblingMergeComplete(pending.fields, pixelInfo));
    },
  };
}

// 第二張截圖（第一張處理中到達）：先登記到達、平行辨識、把欄位
// 交給第一張合併，自己不輸出；第一張沒合併（不同隻／已結束）
// 才自己接手輸出，避免漏掉或重複。
async function handleSecondPhotoEvent(event, opts, signaturePromise) {
  const userId = event.source && event.source.userId;
  const token = crypto.randomUUID();
  const startedAt = Date.now();
  await setSecondPhoto(userId,
    { token, status: "arrived", ts: startedAt });
  const claim = await getPhotoClaim(userId);
  const recognized = await recognizePhotoWithExtras(event, {
    ...opts,
    coordination: { role: "second", userId, token, startedAt,
                    claimToken: claim && claim.token },
  });
  let { fields, usedVision } = recognized;
  for (const extra of recognized.extras || []) {
    const merged = fields && extra.fields
      ? mergePhotoFields(fields, extra.fields,
        { aVision: usedVision, bVision: extra.usedVision }) : null;
    if (merged) {
      fields = merged;
      usedVision = usedVision || extra.usedVision;
    }
  }
  const regNow = await getSecondPhoto(userId);
  if (regNow && regNow.token === token &&
      regNow.status === "consumed") {
    return; // 第一張已用這張像素合併輸出，不覆蓋、不重出
  }
  await setSecondPhoto(userId, {
    token,
    // 物種沒認出來但有 CP／等級／性別等欄位也要交給第一張合併
    // （第二張只認到進化標籤時主怪留空，靠第一張補）
    status: fields && (fields.species_en || fields.cp != null ||
      fields.level != null || fields.iv || fields.gender ||
      fields.size || (fields.pvp || []).length) ? "fields" : "failed",
    fields, usedVision,
    weatherStats: recognized.pixelInfo &&
      recognized.pixelInfo.weatherStats,
    weatherPresent: recognized.pixelInfo &&
      recognized.pixelInfo.weatherPresent,
    bannerScores: recognized.pixelInfo &&
      recognized.pixelInfo.bannerScores,
    coord: opts && opts.coord ? String(opts.coord).trim() : "",
    ts: Date.now(),
  });
  const deadline = Date.now() + envMs("PHOTO_SECOND_WAIT_MS", 35000);
  let claimGoneSince = null;
  for (;;) {
    const reg = await getSecondPhoto(userId);
    if (!reg || reg.token !== token) break; // 已被清掉／取代：自己接手
    if (reg.status === "consumed") return; // 第一張已合併輸出，只出一筆
    if (reg.status === "not-consumed") break;
    const claim = await getPhotoClaim(userId);
    if (!claim) {
      if (claimGoneSince == null) claimGoneSince = Date.now();
      if (Date.now() - claimGoneSince >=
          envMs("PHOTO_COORD_SETTLE_MS", 1500)) break;
    } else {
      claimGoneSince = null;
    }
    if (Date.now() >= deadline) break;
    await sleep(envMs("PHOTO_COORD_POLL_MS", 250));
  }
  // 自己接手：等 claim 釋放後照一般流程（pending 欄位會合併補齊）
  const claimToken = await acquirePhotoClaim(userId);
  try {
    await clearSecondPhoto(userId);
    if (claimToken) await clearPhotoDoneConsumed(userId);
    await processPhotoAsOwner(event, opts,
      { fields, usedVision, extras: [], skipMergeGrace: true },
      signaturePromise);
  } finally {
    await releasePhotoClaim(userId, claimToken);
  }
}

async function recognizePhotoWithExtras(event, opts) {
  const extras = (opts && opts.extraPhotos) || [];
  // 同批多張（extraPhotos）共用 sibling 狀態：一張視覺齊全，
  // 其他張只交像素欄位，不各自逐對打完模型
  const shared = { visionFields: [] };
  const wrap = (o, index) => {
    const coord = photoCoordination(o);
    return {
      ...o,
      onPixel: async (pixelInfo, pixelFields) => {
        if (coord.onPixel) await coord.onPixel(pixelInfo, pixelFields);
      },
      onVisionFields: async (fields, pixelInfo) => {
        shared.visionFields[index] = fields;
        if (coord.onVisionFields) {
          await coord.onVisionFields(fields, pixelInfo);
        }
      },
      shouldStopVision: async (pixelInfo) => {
        for (let i = 0; i < shared.visionFields.length; i++) {
          if (i !== index && shared.visionFields[i] &&
              siblingMergeComplete(shared.visionFields[i], pixelInfo)) {
            return true;
          }
        }
        return coord.shouldStopVision
          ? coord.shouldStopVision(pixelInfo) : false;
      },
    };
  };
  const [main, ...extraRecognized] = await Promise.all([
    recognizePhoto(event, wrap(opts || {}, 0)),
    ...extras.map(async (extra, i) => ({
      ...(await recognizePhoto(extra.event, wrap(extra, i + 1))),
      event: extra.event, image: extra.image, ocrText: extra.ocrText,
    })),
  ]);
  return { ...main, extras: extraRecognized };
}

async function handleImageEvent(event, opts) {
  opts = opts || {};
  const userId = event.source && event.source.userId;
  const signaturePromise = userId
    ? getSavedSignature(userId, { allowMemoryCache: true }).catch(() => null) : Promise.resolve(null);
  if (!userId) {
    const recognized = await recognizePhotoWithExtras(event, opts);
    await processPhotoAsOwner(event, opts, recognized, signaturePromise);
    return;
  }
  // 辨識前先 claim：座標／第二張 webhook 在辨識期間到達時登記等待
  // 合併，不會自己先轉一筆、相片再轉一筆重複兩次
  const claimToken = crypto.randomUUID();
  const startedAt = Date.now();
  if (!(await tryClaimPhoto(userId, claimToken))) {
    await handleSecondPhotoEvent(event, opts, signaturePromise);
    return;
  }
  await clearPhotoDoneConsumed(userId);
  // 清掉上一筆殘留的第二張登記（剛到達的保留，可能是同批第二張）
  const staleSecond = await getSecondPhoto(userId);
  if (staleSecond && (staleSecond.ts || 0) < startedAt - 1000) {
    await clearSecondPhoto(userId);
  }
  let incompatibleExtras = [];
  try {
    const recognized = await recognizePhotoWithExtras(event, {
      ...opts,
      coordination: { role: "owner", userId, claimToken, startedAt },
    });
    ({ incompatibleExtras } = await processPhotoAsOwner(
      event, { ...opts, claimToken }, recognized, signaturePromise));
  } finally {
    await releasePhotoClaim(userId, claimToken);
  }
  // 同批但不是同一隻：各自輸出
  for (const extra of incompatibleExtras) {
    await handleImageEvent(extra.event, {
      ...opts, image: extra.image, ocrText: extra.ocrText,
      extraPhotos: [], coord: "",
    });
  }
}

// 只貼一組座標：
// - 相片處理中（claim 存在）：登記座標等待相片合併，自己不輸出
// - 相片已出無座標版（pending report）：取走 pending 合併輸出完整版
// - 座標先到、相片還沒 claim：先登記等待，相片隨後合併；
//   等不到相片 claim 才回 false 走一般流程（解析不到怪就靜默），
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
          const pendingFields0 = await getPendingPhotoFields(userId);
          // 座標後補也重新合成：pending 欄位齊全時公式補／校正 CP，
          // 不沿用可能缺 CP 的舊 report 文字
          const reportToUse = pendingFields0 && pendingFields0.fields
            ? (synthesizePhotoReport(pendingFields0.fields) || taken)
            : taken;
          // 同物種＋同座標剛出過完整版：這是同一筆的第二張截圖
          // （pending 合併因等級／CP 誤讀衝突沒整合、已出無座標版），
          // 補送同座標不再出第三筆。pending 保留，改補不同座標
          // 仍可完成這一張。
          if (await photoCoordAlreadyUsedFor(
                userId, coord,
                pendingFields0 && pendingFields0.fields, reportToUse)) {
            console.log("[photo] coord supplement suppressed, " +
              "same species+coord already output: " +
              normalizeCoord(coord));
            await setPhotoPending(userId, taken);
            await clearWaitingCoord(userId, coord);
            return true;
          }
          if (pendingFields0 && pendingFields0.fields &&
              await claimPhotoOutput(userId, pendingFields0.fields,
                                     coord, reportToUse)) {
            await clearWaitingCoord(userId, coord);
            await markPhotoCoordConsumed(userId, coord,
              pendingFields0 && pendingFields0.fields);
            await setPhotoDone(userId, coord, "merged");
            return true;
          }
          const signature = await getSavedSignature(userId,
            { allowMemoryCache: true });
          const { texts, mismatched, borderRescueNote } =
            await parseSpawnText(
              reportToUse + "\n" + coord,
              event.timestamp || Date.now(),
              signature || DEFAULT_SIGNATURE, opts);
          await sendSpawnMessages(event, texts, mismatched, null, opts,
                                  borderRescueNote);
          await clearWaitingCoord(userId, coord);
          await markPhotoCoordConsumed(userId, coord,
              pendingFields0 && pendingFields0.fields);
          await setPhotoDone(userId, coord, "merged");
          // pending 欄位同步座標：晚到的第二張截圖合併時沿用
          const pendingFields = await getPendingPhotoFields(userId);
          if (pendingFields && pendingFields.fields) {
            await setPendingPhotoFields(userId, {
              ...pendingFields, coord, output: true, ts: Date.now(),
            });
          }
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
  // follow（加好友）不自動跳說明；說明只認精確「說明」/help 指令
  if (event.type === "follow") return;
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
      await replyOrPush(event, textReply(storageUnavailable(opts)), opts);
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
            ? "你目前的署名：\n" + formatSignature(saved, scriptOf(opts))
            : "你還沒登記署名，目前用預設署名：\n" +
              formatSignature(DEFAULT_SIGNATURE, scriptOf(opts))
        ), opts
      );
    } catch (e) {
      console.error("[sig] show failed:", maskUserId(userId), e && e.message);
      await replyOrPush(event, textReply(storageUnavailable(opts)), opts);
    }
    return;
  }
  if (raw === "清除署名") {
    try {
      const doClear = async () => {
        forgetSignature(userId);
        pendingMemory.delete(userId);
        if (redisConfig()) {
          await redisCmd(["DEL", sigKey(userId), pendingKey(userId)]);
        }
        logSig("cleared", userId);
      };
      const clearedMsg = textReply(
        "已清除你的署名，改回預設署名：\n" +
          formatSignature(DEFAULT_SIGNATURE, scriptOf(opts)));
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

  // pending＋署名一次查（MGET）；強標記怪訊同時先啟動解析＋反查，
  // 不等 Redis 查完才開始反查，兩邊平行跑（地理規則不變）。
  // 非強標記文字不預跑，避免把署名文字拿去反查浪費。
  const statePromise = userId
    ? getPendingAndSignature(userId)
    : Promise.resolve({ pending: false, signature: null });
  let earlyParsePromise = null;
  if (looksLikeSpawnReport(rawText)) {
    earlyParsePromise = parseSpawnText(
      raw,
      event.timestamp || Date.now(),
      statePromise.then((st) => st.signature || DEFAULT_SIGNATURE),
      opts
    );
    // 預跑失敗在下方正式流程處理，先掛 catch 避免 unhandled rejection
    earlyParsePromise.catch(() => {});
  }

  // 等待輸入署名中：這一則存為署名（「取消」除外；怪訊除外，見下）
  let prefixNote = null;
  let clearPendingAfterSend = false;
  if (userId) {
    let pending = false;
    try {
      pending = (await statePromise).pending;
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
          "署名登記成功\n" + formatSignature(signature, scriptOf(opts)));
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
    const { texts, mismatched, borderRescueNote } = earlyParsePromise
      ? await earlyParsePromise
      : await parseSpawnText(
          raw,
          event.timestamp || Date.now(),
          statePromise.then((st) => st.signature || DEFAULT_SIGNATURE),
          opts
        );
    await sendSpawnMessages(
      event, texts, mismatched, prefixNote, opts, borderRescueNote);
    if (texts.length) {
      logParse(userId, rawText,
        borderRescueNote ? [borderRescueNote].concat(texts) : texts);
    }
    if (clearPendingAfterSend) await clearPending(userId);
  } catch (e) {
    // 解析／送出失敗只寫 log，不拿說明當錯誤回覆亂跳
    console.error("parse/send failed:", e);
    if (prefixNote) {
      try {
        await replyOrPush(event, textReply(prefixNote), opts);
      } catch (e2) {
        console.error("prefix note send failed:", e2 && e2.message);
      }
    }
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

  const channels = lineChannels();
  if (!channels.some((c) => c.secret)) {
    console.error("LINE_CHANNEL_SECRET / LINE_CHANNEL_SECRET_2 not set");
    send(500, "server not configured");
    return;
  }

  const { payload, candidates, path, bytes } = await readBodyCandidates(req);
  const signature = req.headers &&
    (req.headers["x-line-signature"] || req.headers["X-Line-Signature"]);
  let matched = null;
  let matchedChannel = null;
  for (const channel of channels) {
    if (!channel.secret) continue;
    const hit = candidates.find((c) =>
      verifySignature(c.body, signature, channel.secret));
    if (hit) { matched = hit; matchedChannel = channel; break; }
  }
  // 來源機器人：簽名命中的 secret 為準；候選全不中（reply-only）時
  // 用 destination 對照選填的 LINE_DESTINATION(_2)，對不到預設第一隻
  const destinationChannel = payload &&
    channels.find((c) => c.destination &&
      c.destination === payload.destination);
  const origin = matchedChannel || destinationChannel || channels[0];
  // 候選全不中但 payload 有 destination：仍處理、只用 reply 回覆
  // （reply token 證明真實性；偽造 payload 送不出訊息、也改不了署名狀態）
  const replyOnly = !matched &&
    Boolean(payload && typeof payload.destination === "string" &&
            payload.destination.length);
  console.log("[webhook] node body path=" + path +
    " candidates=" + candidates.length +
    " matched=" + (matched ? matched.name : "none") +
    " mode=" + (matched ? "trusted" : replyOnly ? "reply-only" : "reject") +
    " channel=" + origin.id +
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
    // 相片（可兩張截圖）＋座標同批到達（先後皆可）：合併成一次
    // 完整版輸出，不要每張轉一次重複多筆
    const group = [event];
    if (isImageEvent(event) || isCoordTextEvent(event)) {
      let images = isImageEvent(event) ? 1 : 0;
      let coords = isCoordTextEvent(event) ? 1 : 0;
      for (let j = i + 1; j < events.length && group.length < 3; j++) {
        const next = events[j];
        if (!sameUser(event, next)) break;
        if (isImageEvent(next) && images < 2) images++;
        else if (isCoordTextEvent(next) && coords < 1) coords++;
        else break;
        group.push(next);
      }
      if (!images || group.length < 2) group.length = 1;
    }
    const claims = [];
    for (const grouped of group) {
      claims.push(await claimEvent(grouped, replyOnly));
    }
    if (claims.some((c) => c.duplicate)) {
      console.log("[webhook] duplicate event skipped");
      i += group.length - 1;
      continue;
    }
    try {
      if (group.length > 1) {
        const imageEvents = group.filter(isImageEvent);
        const coordEvent = group.find(isCoordTextEvent);
        await handleEvent(imageEvents[0], {
          replyOnly, channelId: origin.id,
          coord: coordEvent ? String(coordEvent.message.text).trim() : "",
          extraPhotos: imageEvents.slice(1).map((extraEvent) => ({
            event: extraEvent,
          })),
        });
        i += group.length - 1;
      } else {
        await handleEvent(event, { replyOnly, channelId: origin.id });
      }
    } catch (e) {
      console.error("handleEvent failed:", e);
      for (const c of claims) await releaseEvent(c.key);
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
  resolveChannelToken,
  resetBot2TokenCache,
  buildSpawnEntries,
  lineChannels,
  geoMemoryCache,
  forwardMemoryCache,
  cachedReverseGeocode,
  cachedForwardGeocode,
  pendingMemory,
  signatureMemory,
  getPendingAndSignature,
  getSavedSignature,
  prefetchGeoCache,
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
  imageSize,
  ocrCropRects,
  mergeOcrCropFields,
  logOcrDebug,
  normalizePhotoFields,
  validatePhotoFields,
  photoCompletenessScore,
  photoCoreComplete,
  consensusVisionFields,
  applyPixelFill,
  fillMissingFromOcrFields,
  ocrFillNeeded,
  mergePhotoFields,
  pixelFieldsFromInfo,
  mergeSiblingPixel,
  siblingMergeComplete,
  siblingGateReason,
  recognizePhoto,
  photoFieldsIncomplete,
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
  calculatePhotoCp,
  reconcilePhotoIvCp,
  derivePhotoLevel,
  genderFromNameLeftCrop,
  genderColorRect,
  countGenderColorPixels,
  analyzeGenderColorPixels,
  genderFromColorCounts,
  genderByColor,
  weatherIconRect,
  analyzeWeatherIconPixels,
  speciesWeatherCandidates,
  weatherShapeKind,
  weatherFromIconStats,
  weatherByIcon,
  analyzeSizeBannerPixels,
  sizeFromBannerScores,
  SIZE_BANNER_TEMPLATES,
  sizeByBanner,
  photoBaseStats,
  BASE_STATS_BY_DEX,
  CP_MULTIPLIER,
  normalizeFormName,
  VISION_PROMPT,
  KNOWN_COSTUMES,
  EVOLUTION_PARENT_BY_DEX,
  evolutionFamily,
  isEvolutionRelative,
  speciesDexByName,
  OCR_COSTUME_TABLE,
  inferOcrCostume,
  applyWooperSantaHatInference,
  validPhotoCp,
  COSTUME_CATALOG,
  clearPhotoDoneConsumed,
  getPhotoCoordConsumed,
  photoCoordAlreadyUsedFor,
  photoMemory,
  claimPhotoOutput,
  photoOutputMemory,
  photoFieldsMemory,
  photoSecondMemory,
  getPendingPhotoFields,
  getSecondPhoto,
  PHOTO_OCR_NOTE,
  PHOTO_FAIL,
};
