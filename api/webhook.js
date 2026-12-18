// LINE 機器人 webhook：貼報怪 → 回解析好的文字（每隻一則）
// 環境變數（在 Vercel 設定，勿寫進程式碼）：
//   LINE_CHANNEL_SECRET        Messaging API channel secret（驗證簽名）
//   LINE_CHANNEL_ACCESS_TOKEN  Messaging API channel access token（回覆訊息）
"use strict";

const crypto = require("crypto");
const parser = require("../lib/parser.js");

const DEFAULT_SIGNATURE =
  "🌈彩虹巨星阿仁的經紀人🌈\n🐬鄭阿仁男神粉絲後援會🐬";
const USAGE =
  "把報怪文字貼給我，我會解析成可複製的格式回你。\n" +
  "支援 Discord 報怪、:flag_xx: 格式、暴力攻格式，可一次貼多隻。";
const LINE_REPLY_URL = "https://api.line.me/v2/bot/message/reply";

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

async function readRawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return Buffer.from(req.body, "utf8");
  if (req.body && typeof req.body === "object") {
    // 本機測試或已解析的 body；正式環境 bodyParser 已關閉，不會走到這裡
    return Buffer.from(JSON.stringify(req.body), "utf8");
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

// 與網頁解析器 doParse 相同流程：解析 → 座標反查（只配對/驗證國旗時區）
// → assignCoords（對不上不硬配）→ reconcileSpawnGeo → formatSpawn
async function parseSpawnText(raw, now) {
  const parsed = parser.parseAll(raw, now || Date.now());
  // 讀不到寶可夢名稱的段落（sp 為 null）不算報怪，避免閒聊也回一筆假解析
  const spawns = parsed.spawns.filter((s) => s.sp);
  const coords = parsed.coords;
  if (!spawns.length) return { texts: [], mismatched: [] };

  if (coords.length && typeof fetch !== "undefined") {
    const uniq = [];
    const seen = {};
    coords.forEach((co) => {
      const key = co.lat.toFixed(5) + "," + co.lon.toFixed(5);
      if (!seen[key]) {
        seen[key] = co;
        uniq.push(co);
      }
    });
    for (let i = 0; i < uniq.length; i++) {
      try {
        uniq[i].geo = await parser.reverseGeocode(uniq[i]);
      } catch (e) {
        uniq[i].geo = null;
      }
      // Nominatim 使用政策：逐筆查並間隔，避免限流
      if (i < uniq.length - 1) {
        await new Promise((r) => setTimeout(r, 1100));
      }
    }
    coords.forEach((co) => {
      co.geo = seen[co.lat.toFixed(5) + "," + co.lon.toFixed(5)].geo;
    });
  }

  const mismatched = parser.assignCoords(spawns, coords) || [];
  spawns.forEach((s) => parser.reconcileSpawnGeo(s));
  const texts = spawns.map((s) => parser.formatSpawn(s, DEFAULT_SIGNATURE));
  return { texts, mismatched };
}

function buildReplyMessages(texts, mismatched) {
  if (!texts.length) return [{ type: "text", text: USAGE }];

  const shown = texts.slice(0, MAX_MESSAGES_PER_REPLY);
  const messages = shown.map((text) => ({ type: "text", text }));

  const notes = [];
  if (texts.length > MAX_MESSAGES_PER_REPLY) {
    notes.push(
      "還有 " +
        (texts.length - MAX_MESSAGES_PER_REPLY) +
        " 筆未顯示，請分批貼上。"
    );
  }
  if (mismatched && mismatched.length) {
    notes.push(
      "有 " +
        mismatched.length +
        " 組座標跟地名／國家對不起來，沒有硬配：" +
        mismatched
          .map((co) => co.lat.toFixed(5) + "," + co.lon.toFixed(5))
          .join("；")
    );
  }
  if (notes.length) {
    if (messages.length < MAX_MESSAGES_PER_REPLY) {
      messages.push({ type: "text", text: notes.join("\n") });
    } else {
      // 已滿 5 則：提醒併入最後一則，不超過 LINE 上限
      messages[messages.length - 1].text += "\n\n" + notes.join("\n");
    }
  }
  return messages;
}

async function replyToLine(replyToken, messages) {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!token) throw new Error("LINE_CHANNEL_ACCESS_TOKEN not set");
  const res = await fetch(LINE_REPLY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify({ replyToken, messages }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error("LINE reply API " + res.status + ": " + detail);
  }
}

async function handleEvent(event) {
  if (!event || !event.replyToken) return;
  if (event.type === "follow") {
    await replyToLine(event.replyToken, [{ type: "text", text: USAGE }]);
    return;
  }
  if (event.type !== "message" || !event.message || event.message.type !== "text") {
    return;
  }
  const raw = String(event.message.text || "").trim();
  if (!raw) return;
  let messages;
  try {
    const { texts, mismatched } = await parseSpawnText(
      raw,
      event.timestamp || Date.now()
    );
    messages = buildReplyMessages(texts, mismatched);
  } catch (e) {
    console.error("parse failed:", e);
    messages = [{ type: "text", text: USAGE }];
  }
  await replyToLine(event.replyToken, messages);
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

  const rawBody = await readRawBody(req);
  const signature =
    req.headers && (req.headers["x-line-signature"] || req.headers["X-Line-Signature"]);
  if (!verifySignature(rawBody, signature, secret)) {
    res.statusCode = 401;
    res.end("invalid signature");
    return;
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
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
  parseSpawnText,
  buildReplyMessages,
  handleEvent,
  DEFAULT_SIGNATURE,
  USAGE,
};
