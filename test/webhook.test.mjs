// 本機測試：mock LINE reply API 與 Nominatim 反查，不打真實服務
import assert from "node:assert";
import crypto from "node:crypto";

process.env.LINE_CHANNEL_SECRET = "test-secret";
process.env.LINE_CHANNEL_ACCESS_TOKEN = "test-token";
process.env.LINE_CHANNEL_SECRET_2 = "test-secret-2";
process.env.LINE_CHANNEL_ACCESS_TOKEN_2 = "test-token-2";
process.env.LINE_DESTINATION = "Ubot1";
process.env.LINE_DESTINATION_2 = "Ubot2";
process.env.UPSTASH_REDIS_REST_URL = "https://redis.test";
process.env.UPSTASH_REDIS_REST_TOKEN = "test-redis-token";
// 相片＋座標合併等待時間縮短，測試不拖
process.env.PHOTO_COORD_GRACE_MS = "300";
process.env.PHOTO_MERGE_INCOMPLETE_GRACE_MS = "300";
process.env.PHOTO_COORD_ORPHAN_WAIT_MS = "3000";
process.env.PHOTO_COORD_WAIT_MS = "15000";
process.env.PHOTO_COORD_POLL_MS = "50";
process.env.PHOTO_COORD_SETTLE_MS = "300";
process.env.GEMINI_RETRY_DELAY_MS = "0";
process.env.GEO_REVERSE_PACING_MS = "0"; // 節流另以 mock 間隔測

// mock Upstash Redis REST（記憶體版）
const redisStore = new Map();
const redisCalls = [];

const replies = [];
const pushes = [];
let nominatimCalls = 0;
let nominatimDelayMs = 0;
let nominatimFail = false;
let nominatimFailTimes = 0; // 只失敗前 N 次（相片無地名反查重試測試）
let searchCalls = 0;
let searchDelayMs = 0;
let searchFail = false;
let replyShouldFail = false;
let redisGetPendingShouldFail = false;
const geminiCalls = [];
const lineContentAuth = [];
const lineTokenCalls = [];
let lineTokenShouldFail = false;
const geminiBodies = []; // 每次 Gemini 請求 body（驗 thinkingLevel 等）
let geminiStatusQueue = []; // 指定接下來幾次 Gemini 回應狀態（503 重試測試）
let geminiGate = null; // Promise：卡住 Gemini 回應，模擬相片 webhook 慢
let geminiDelayByModel = {}; // model 子字串 -> 延遲 ms（pairs 測試）
let geminiDelayQueue = []; // 逐 call 延遲 ms（兩張協調測試）
let geminiCostumeByModel = {}; // model 子字串 -> costume_en
let geminiVisionByModel = {}; // model 子字串 -> 欄位覆寫（共識測試）
const geminiCallTimes = []; // 每次 Gemini 啟動時間（pairs 間隔驗證）
const GEO = {
  // San Marcos, California
  "33.14340,-117.16610": {
    display_name: "San Marcos, San Diego County, California, United States",
    address: {
      city: "San Marcos", county: "San Diego County", state: "California",
      country: "United States", country_code: "us", "ISO3166-2-lvl4": "US-CA",
    },
  },
  // Richardson, Texas
  "32.93311,-96.74969": {
    display_name: "Richardson, Dallas County, Texas, United States",
    address: {
      city: "Richardson", county: "Dallas County", state: "Texas",
      country: "United States", country_code: "us", "ISO3166-2-lvl4": "US-TX",
    },
  },
  "32.06700,-102.09839": {
    display_name: "Midland, Texas, United States",
    address: { city: "Midland", state: "Texas", country: "United States",
      country_code: "us", "ISO3166-2-lvl4": "US-TX" },
  },
  "51.76302,4.59465": {
    display_name: "s-Gravendeel, Zuid-Holland, Netherlands",
    address: { city: "s-Gravendeel", state: "Zuid-Holland",
      country: "Netherlands", country_code: "nl" },
  },
  "51.50740,-0.12780": {
    display_name: "London, United Kingdom",
    address: { city: "London", country: "United Kingdom", country_code: "gb" },
  },
  "27.71720,85.32400": {
    display_name: "Kathmandu, Nepal",
    address: { city: "Kathmandu", country: "Nepal", country_code: "np" },
  },
  "35.67620,139.65030": {
    display_name: "Tokyo, Japan",
    address: { city: "Tokyo", country: "Japan", country_code: "jp" },
  },
  "35.63116,139.79664": {
    display_name: "Ariake, Koto, Tokyo, Japan",
    address: { suburb: "Ariake", city: "Koto", state: "Tokyo",
      country: "Japan", country_code: "jp" },
  },
  // Tuas, Singapore（2027-01-01 相片+座標 1.27993,103.63957 缺國旗地名例，
  // Nominatim 實回：road Tuas Nexus Drive、neighbourhood Tuas View
  // Extension、suburb Tuas、borough West Region、city/country Singapore）
  "1.27993,103.63957": {
    display_name: "Tuas Nexus Drive, Tuas View Extension, Tuas, West Region, Singapore, 637051, Singapore",
    address: { road: "Tuas Nexus Drive",
      neighbourhood: "Tuas View Extension", suburb: "Tuas",
      borough: "West Region", city: "Singapore", postcode: "637051",
      country: "Singapore", country_code: "sg" },
  },
  "1.29000,103.85000": {
    display_name: "Bugis, Singapore, 188021, Singapore",
    address: { suburb: "Bugis", city: "Singapore",
      country: "Singapore", country_code: "sg" },
  },
  "1.30000,103.80000": {
    display_name: "Jurong East, Singapore, 609601, Singapore",
    address: { suburb: "Jurong East", city: "Singapore",
      country: "Singapore", country_code: "sg" },
  },
  // Tatsuno, Hyogo（相片+座標：小地名 Koinumaru 不搶城市＋縣）
  "34.85649,134.49451": {
    display_name: "Koinumaru, Tatsuno, Hyōgo Prefecture, Japan",
    address: { suburb: "Koinumaru", city: "Tatsuno",
      state: "Hyōgo Prefecture", country: "Japan", country_code: "jp" },
  },
  // Kramat Pela, Jakarta（信使鳥相片+座標；state 長名不可顯示）
  "-6.24609,106.79275": {
    display_name: "Kramat Pela, Kebayoran Baru, South Jakarta, Special Capital Region of Jakarta, Indonesia",
    address: { suburb: "Kramat Pela", city_district: "Kebayoran Baru",
      city: "South Jakarta", state: "Special Capital Region of Jakarta",
      country: "Indonesia", country_code: "id" },
  },
  "47.30260,-1.65504": {
    display_name: "Sautron, Nantes, France",
    address: { suburb: "Sautron", city: "Nantes", country: "France",
      country_code: "fr" },
  },
  // Forest Hills, Tennessee（緯度只有 2 位小數 36.12，尾零被截掉）
  "36.12000,-86.83956": {
    display_name: "Forest Hills, Nashville, Davidson County, Tennessee, United States",
    address: {
      suburb: "Forest Hills", city: "Nashville", county: "Davidson County",
      state: "Tennessee", country: "United States", country_code: "us",
      "ISO3166-2-lvl4": "US-TN",
    },
  },
  // Versailles, France（暴力攻無地名，反查補 Notre-Dame, Versailles）
  "48.80437,2.11653": {
    display_name: "Notre-Dame, Versailles, Yvelines, France",
    address: {
      suburb: "Notre-Dame", city: "Versailles", county: "Yvelines",
      country: "France", country_code: "fr",
    },
  },
  // Gers, France（Ekans 原文 Borriglione, Nice，座標卻在土魯斯西邊）
  "43.63084,1.03885": {
    display_name: "Campblanc, L'Isle-Jourdain, Auch, Gers, Occitania, France",
    address: {
      hamlet: "Campblanc", village: "L'Isle-Jourdain",
      municipality: "Auch", county: "Gers", state: "Occitania",
      country: "France", country_code: "fr",
    },
  },
  // Sasaguri, Fukuoka, Japan（Avalugg）
  "33.59700,130.54303": {
    display_name: "Sasaguri, Fukuoka, Japan",
    address: {
      town: "Sasaguri", state: "Fukuoka",
      country: "Japan", country_code: "jp",
    },
  },
  "34.75509,135.43665": {
    display_name: "Toyonaka, Osaka, Japan",
    address: { city: "Toyonaka", state: "Osaka", country: "Japan", country_code: "jp" },
  },
  "34.69370,135.50230": {
    display_name: "Osaka, Japan",
    address: { city: "Osaka", state: "Osaka", country: "Japan", country_code: "jp" },
  },
  "43.63090,1.03890": {
    display_name: "Campblanc, L'Isle-Jourdain, Auch, Gers, Occitania, France",
    address: {
      hamlet: "Campblanc", village: "L'Isle-Jourdain",
      municipality: "Auch", county: "Gers", state: "Occitania",
      country: "France", country_code: "fr",
    },
  },
  // Taipei, Taiwan（原文 Taoyuan，座標在台北，地理段對不上）
  "25.03300,121.56500": {
    display_name: "Xinyi District, Taipei, Taiwan",
    address: {
      suburb: "Xinyi District", city: "Taipei",
      country: "Taiwan", country_code: "tw",
    },
  },
  // Taoyuan, Taiwan（兩隻逆序集中座標各配各的）
  "24.99300,121.30100": {
    display_name: "Taoyuan District, Taoyuan, Taiwan",
    address: {
      suburb: "Taoyuan District", city: "Taoyuan",
      country: "Taiwan", country_code: "tw",
    },
  },
  // Cergy, France（在 Versailles 範圍框外，地名一段對不上）
  "48.95000,2.00000": {
    display_name: "Cergy, Val-d'Oise, France",
    address: {
      city: "Cergy", county: "Val-d'Oise",
      country: "France", country_code: "fr",
    },
  },
  // Saint-Cyr-l'École, France（Versailles 鄰鎮，框外、地名對不上）
  "48.81000,2.05000": {
    display_name: "Saint-Cyr-l'École, Yvelines, France",
    address: {
      city: "Saint-Cyr-l'École", county: "Yvelines",
      country: "France", country_code: "fr",
    },
  },
  // Herzogenrath, Germany 國界邊座標：zoom18 反查跳到荷蘭 Kerkrade
  "50.90165,6.08151": {
    display_name: "56D-I, Rimburgerweg, Broekveld, Eygelshoven, Kerkrade, Limburg, Netherlands, 6471 XX, Netherlands",
    address: {
      house_number: "56D-I", road: "Rimburgerweg", hamlet: "Broekveld",
      village: "Eygelshoven", municipality: "Kerkrade", state: "Limburg",
      "ISO3166-2-lvl4": "NL-LI", region: "Netherlands",
      postcode: "6471 XX", country: "Netherlands", country_code: "nl",
    },
  },
  // Charlotte, Mecklenburg County（原文 Weddington, Union County，
  // Pokedex100 單隻邊境 20 公里內救回例）
  "35.07265,-80.76360": {
    display_name: "Happy Valley Dr, Charlotte, Mecklenburg County, North Carolina, United States",
    address: {
      road: "Happy Valley Dr", city: "Charlotte",
      county: "Mecklenburg County", state: "North Carolina",
      country: "United States", country_code: "us",
      "ISO3166-2-lvl4": "US-NC",
    },
  },
  // Charlotte 北邊：距 Weddington 範圍框約 15.6 公里（10–20 公里救回例）
  "35.20000,-80.76090": {
    display_name: "Charlotte, Mecklenburg County, North Carolina, United States",
    address: {
      city: "Charlotte", county: "Mecklenburg County",
      state: "North Carolina", country: "United States", country_code: "us",
      "ISO3166-2-lvl4": "US-NC",
    },
  },
  // Charlotte 更北：距 Weddington 範圍框約 22.2 公里（超過 20 公里拒配例）
  "35.26000,-80.76090": {
    display_name: "Charlotte, Mecklenburg County, North Carolina, United States",
    address: {
      city: "Charlotte", county: "Mecklenburg County",
      state: "North Carolina", country: "United States", country_code: "us",
      "ISO3166-2-lvl4": "US-NC",
    },
  },
  // Fort Valley, Peach County（原文 Dove Cove, Houston County，
  // Pokedex100 單隻邊境 20 公里內救回例）
  "32.60076,-83.74108": {
    display_name: "Vietnam Veterans Memorial Pkwy, Fort Valley, Peach County, Georgia, United States",
    address: {
      road: "Vietnam Veterans Memorial Pkwy", city: "Fort Valley",
      county: "Peach County", state: "Georgia",
      country: "United States", country_code: "us",
      "ISO3166-2-lvl4": "US-GA",
    },
  },
  // Freeport, Nassau County（原文 Point Lookout, Nassau，Nassau 段對上）
  "40.61756,-73.57826": {
    display_name: "Guy Lombardo Ave, Freeport, Nassau County, New York, United States",
    address: {
      road: "Guy Lombardo Ave", city: "Freeport",
      county: "Nassau County", state: "New York",
      country: "United States", country_code: "us",
      "ISO3166-2-lvl4": "US-NY",
    },
  },
  // Tuzla, Istanbul, Turkey（原文 Sultanbeyli, Kocaeli 段對不上）
  "40.87946,29.31737": {
    display_name: "Aydınlı Mahallesi, Tuzla, Istanbul, Marmara Region, 34953, Turkey",
    address: {
      suburb: "Aydınlı Mahallesi", town: "Tuzla", province: "Istanbul",
      region: "Marmara Region", postcode: "34953",
      country: "Turkey", country_code: "tr",
    },
  },
};
// Nominatim search（原文地點正查）mock：query 關鍵字 → 結果
const SEARCH = [
  ["Nice", [{
    lat: "43.69500", lon: "7.27100",
    display_name: "Borriglione, Nice, Alpes-Maritimes, France",
    boundingbox: ["43.68000", "43.71000", "7.25000", "7.29000"],
    name: "Borriglione",
    address: { suburb: "Borriglione", city: "Nice",
      county: "Alpes-Maritimes", country: "France", country_code: "fr" },
  }]],
  ["Versailles", [{
    lat: "48.80437", lon: "2.11653",
    display_name: "Versailles, Yvelines, France",
    boundingbox: ["48.78000", "48.83000", "2.09000", "2.15000"],
    name: "Versailles",
    address: { city: "Versailles", county: "Yvelines",
      country: "France", country_code: "fr" },
  }]],
  ["Taoyuan", [{
    lat: "24.99300", lon: "121.30100",
    display_name: "Taoyuan District, Taoyuan, Taiwan",
    boundingbox: ["24.97000", "25.02000", "121.27000", "121.34000"],
    name: "Taoyuan",
    address: { city: "Taoyuan", country: "Taiwan", country_code: "tw" },
  }]],
  ["San Marcos", [{
    lat: "33.14340", lon: "-117.16610",
    display_name: "San Marcos, San Diego County, California, United States",
    boundingbox: ["33.10000", "33.19000", "-117.22000", "-117.11000"],
    name: "San Marcos",
    address: { city: "San Marcos", county: "San Diego County",
      state: "California", country: "United States", country_code: "us" },
  }]],
  // Weddington 正查（Nominatim 實查）：中心距座標約 5.6 公里、
  // 範圍框北緣距座標約 1.4 公里，座標在框外（Charlotte）
  ["Weddington", [{
    lat: "35.0223708", lon: "-80.7609035",
    display_name: "Weddington, Union County, North Carolina, 28104, United States",
    boundingbox: ["34.9815050", "35.0600650", "-80.7897230", "-80.6883384"],
    name: "Weddington", addresstype: "town",
    address: { town: "Weddington", county: "Union County",
      state: "North Carolina", "ISO3166-2-lvl4": "US-NC",
      postcode: "28104", country: "United States", country_code: "us" },
  }]],
  // Dove Cove 正查（Nominatim 實查）：中心距座標約 3.7 公里
  ["Dove Cove", [{
    lat: "32.5978866", lon: "-83.7016473",
    display_name: "Dove Cove, Barrington, Houston County, Georgia, United States",
    boundingbox: ["32.5943036", "32.6018310", "-83.7046419", "-83.6998954"],
    name: "Dove Cove", addresstype: "neighbourhood;hamlet",
    address: { hamlet: "Barrington", county: "Houston County",
      state: "Georgia", "ISO3166-2-lvl4": "US-GA",
      country: "United States", country_code: "us" },
  }]],
  // Herzogenrath 正查範圍框包含國界邊座標 50.90165,6.08151
  ["Herzogenrath", [{
    lat: "50.8684545", lon: "6.0950514",
    display_name: "Herzogenrath, Aachen (district), North Rhine-Westphalia, 52134, Germany",
    boundingbox: ["50.8077152", "50.9134609", "6.0573603", "6.1455064"],
    name: "Herzogenrath", addresstype: "town",
    address: { town: "Herzogenrath", county: "Aachen (district)",
      state: "North Rhine-Westphalia", "ISO3166-2-lvl4": "DE-NW",
      postcode: "52134", country: "Germany", country_code: "de" },
  }]],
];

global.fetch = async (url, opts) => {
  const u = String(url);
  if (u === "https://api.line.me/oauth2/v3/token") {
    lineTokenCalls.push(opts);
    if (lineTokenShouldFail) {
      return { ok: false, status: 401,
        text: async () => "invalid client" };
    }
    return { ok: true, status: 200, json: async () => ({
      access_token: "issued-token-2", expires_in: 2592000,
      token_type: "Bearer",
    }) };
  }
  if (u.startsWith("https://api.line.me/v2/bot/message/reply")) {
    assert.ok(["Bearer test-token", "Bearer test-token-2",
      "Bearer issued-token-2"]
      .includes(opts.headers.Authorization), "reply auth bot token");
    if (replyShouldFail) {
      return { ok: false, status: 400, text: async () => "Invalid reply token" };
    }
    replies.push({ ...JSON.parse(opts.body),
      _auth: opts.headers.Authorization });
    return { ok: true, status: 200, text: async () => "{}" };
  }
  if (u.startsWith("https://api.line.me/v2/bot/message/push")) {
    assert.ok(["Bearer test-token", "Bearer test-token-2",
      "Bearer issued-token-2"]
      .includes(opts.headers.Authorization), "push auth bot token");
    pushes.push({ ...JSON.parse(opts.body),
      _auth: opts.headers.Authorization });
    return { ok: true, status: 200, text: async () => "{}" };
  }
  if (u.startsWith("https://redis.test")) {
    assert.strictEqual(opts.headers.Authorization, "Bearer test-redis-token");
    const args = JSON.parse(opts.body);
    redisCalls.push(args);
    const cmd = String(args[0]).toUpperCase();
    if (redisGetPendingShouldFail &&
        ((cmd === "GET" && String(args[1]).startsWith("pending:")) ||
         (cmd === "MGET" &&
          args.slice(1).some((k) => String(k).startsWith("pending:"))))) {
      return { ok: false, status: 500, text: async () => "redis down" };
    }
    let result = null;
    if (cmd === "MGET") {
      result = args.slice(1).map(
        (k) => redisStore.has(k) ? redisStore.get(k) : null);
    } else if (cmd === "GET") {
      result = redisStore.has(args[1]) ? redisStore.get(args[1]) : null;
    } else if (cmd === "GETDEL") {
      result = redisStore.has(args[1]) ? redisStore.get(args[1]) : null;
      redisStore.delete(args[1]);
    } else if (cmd === "SET") {
      if (args.includes("NX") && redisStore.has(args[1])) {
        result = null;
      } else {
        redisStore.set(args[1], args[2]);
        result = "OK";
      }
    } else if (cmd === "LPUSH") {
      const list = redisStore.get(args[1]) || [];
      list.unshift(args[2]);
      redisStore.set(args[1], list);
      result = list.length;
    } else if (cmd === "LTRIM") {
      const list = (redisStore.get(args[1]) || [])
        .slice(Number(args[2]), Number(args[3]) + 1);
      redisStore.set(args[1], list);
      result = "OK";
    } else if (cmd === "DEL") {
      result = 0;
      for (const key of args.slice(1)) {
        if (redisStore.delete(key)) result++;
      }
    } else {
      throw new Error("unexpected redis cmd " + cmd);
    }
    return { ok: true, status: 200, json: async () => ({ result }) };
  }
  if (u.startsWith("https://api-data.line.me/v2/bot/message/")) {
    assert.ok(u.endsWith("/content"), "LINE content url: " + u);
    lineContentAuth.push(opts.headers.Authorization);
    return {
      ok: true, status: 200,
      headers: { get: () => "image/jpeg" },
      arrayBuffer: async () => new Uint8Array([0xff, 0xd8, 0xff]).buffer,
    };
  }
  if (u.startsWith("https://generativelanguage.googleapis.com/")) {
    geminiCalls.push(u);
    geminiCallTimes.push(Date.now());
    geminiBodies.push(opts && opts.body ? JSON.parse(opts.body) : null);
    const delayKey = Object.keys(geminiDelayByModel)
      .find((k) => u.includes(k));
    const callDelay = geminiDelayQueue.length
      ? geminiDelayQueue.shift()
      : delayKey ? geminiDelayByModel[delayKey] : 0;
    if (callDelay > 0) {
      await new Promise((resolve, reject) => {
        const t = setTimeout(resolve, callDelay);
        if (opts && opts.signal) {
          opts.signal.addEventListener("abort", () => {
            clearTimeout(t);
            const e = new Error("aborted"); e.name = "AbortError";
            reject(e);
          }, { once: true });
        }
      });
    }
    if (geminiGate) await geminiGate;
    if (geminiStatusQueue.length) {
      const status = geminiStatusQueue.shift();
      if (status !== 200) {
        return { ok: false, status, text: async () => "gemini " + status };
      }
    } else if (geminiCalls.length === 1) {
      // 第一個模型 404（下架）→ 應退到下一個模型，不掉 OCR
      return { ok: false, status: 404, text: async () => "not found" };
    }
    const costumeKey = Object.keys(geminiCostumeByModel)
      .find((k) => u.includes(k));
    const visionKey = Object.keys(geminiVisionByModel)
      .find((k) => u.includes(k));
    const vision = {
      species_en: "Wooper", form_en: "Paldea",
      costume_en: costumeKey ? geminiCostumeByModel[costumeKey]
        : "Holiday Hat",
      gender: "♂", weather: "sunny", cp: 513, level: 28,
      iv_percent: 100, iv: [15, 15, 15],
      pvp: [
        { species_en: "Wooper", league: "GL", rank: 1 },
        { species_en: "Wooper", league: "UL", rank: 1 },
        { species_en: "Clodsire", league: "UL", rank: 1 },
      ],
      ...(visionKey ? geminiVisionByModel[visionKey] : {}),
    };
    return { ok: true, status: 200, json: async () => ({
      candidates: [{ content: { parts: [{ text: JSON.stringify(vision) }] } }],
    }) };
  }
  if (u.startsWith("https://nominatim.openstreetmap.org/reverse")) {
    nominatimCalls++;
    if (nominatimDelayMs) {
      await new Promise((r) => setTimeout(r, nominatimDelayMs));
    }
    if (nominatimFailTimes > 0) {
      nominatimFailTimes--;
      return { ok: false, status: 503, json: async () => ({}) };
    }
    if (nominatimFail) {
      return { ok: false, status: 503, json: async () => ({}) };
    }
    const m = u.match(/lat=([\d.-]+)&lon=([\d.-]+)/);
    const key = Number(m[1]).toFixed(5) + "," + Number(m[2]).toFixed(5);
    // San Marcos 一帶座標反查回 San Marcos（多隻平行驗證測試）
    const nearSanMarcos = Number(m[1]) > 33 && Number(m[1]) < 34 &&
      Number(m[2]) > -118 && Number(m[2]) < -117;
    const geo = GEO[key] || (nearSanMarcos
      ? GEO["33.14340,-117.16610"] : GEO["32.93311,-96.74969"]);
    assert.ok(geo, "unexpected geocode coord " + key);
    return { ok: true, status: 200, json: async () => geo };
  }
  if (u.startsWith("https://nominatim.openstreetmap.org/search")) {
    searchCalls++;
    if (searchDelayMs) {
      await new Promise((r) => setTimeout(r, searchDelayMs));
    }
    if (searchFail) {
      return { ok: false, status: 503, json: async () => [] };
    }
    const q = decodeURIComponent((u.match(/[?&]q=([^&]*)/) || [])[1] || "");
    const hit = SEARCH.find(([kw]) => q.includes(kw));
    return { ok: true, status: 200, json: async () => (hit ? hit[1] : []) };
  }
  throw new Error("unexpected fetch " + u);
};

const handlerModule = await import("../api/webhook.js");
const handler = handlerModule.default;
const _test = handlerModule._test;
assert.deepStrictEqual(handlerModule.config, { api: { bodyParser: false } },
  "raw body: Vercel bodyParser disabled");

// 模擬 Vercel Node：bodyParser 關閉後 req 是原始 bytes stream；
// 舊已解析 object 路徑仍保留相容測試
function mockRes() {
  return {
    statusCode: null, headers: {}, body: null,
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = b; },
  };
}
async function callHandler(req) {
  const res = mockRes();
  await handler(req, res);
  return res;
}
function postRequest(body, sig) {
  return {
    method: "POST",
    headers: { "x-line-signature": sig, "Content-Type": "application/json" },
    body,
  };
}
// body 為已解析 object、sig 以某種原始序列化計算（候選驗證）
async function postParsed(obj, sig) {
  const res = await callHandler(postRequest(obj, sig));
  assert.strictEqual(res.statusCode, 200);
  return res;
}
// 簽名以候選清單外的序列化（pretty JSON）計算 → 候選全不中，
// 但 payload 有 destination → reply-only 模式處理
async function postUnmatched(text, replyToken, userId) {
  const obj = {
    destination: "Utest",
    events: [{
      type: "message", replyToken, timestamp: Date.now(),
      source: { type: "user", userId },
      message: { type: "text", id: "1", text },
    }],
  };
  const sig = crypto.createHmac("sha256", "test-secret")
    .update(JSON.stringify(obj, null, 4)).digest("base64");
  const res = await callHandler(postRequest(obj, sig));
  assert.strictEqual(res.statusCode, 200, "reply-only processed");
  return replies[replies.length - 1];
}

async function postEvent(text, replyToken, userId) {
  const obj = {
    destination: "Utest",
    events: [{
      type: "message", replyToken, timestamp: Date.now(),
      source: { type: "user", userId: userId || "Utest" },
      message: { type: "text", id: "1", text },
    }],
  };
  const sig = crypto.createHmac("sha256", "test-secret")
    .update(JSON.stringify(obj)).digest("base64");
  await postParsed(obj, sig);
  return replies[replies.length - 1];
}
// 貼給指定機器人：destination 與簽名 secret 都用該隻
async function postEventAs(text, replyToken, userId, bot, timestamp) {
  const obj = {
    destination: bot === 2 ? "Ubot2" : "Ubot1",
    events: [{
      type: "message", replyToken,
      timestamp: timestamp != null ? timestamp : Date.now(),
      source: { type: "user", userId: userId || "Utest" },
      message: { type: "text", id: "1", text },
    }],
  };
  const sig = crypto.createHmac(
    "sha256", bot === 2 ? "test-secret-2" : "test-secret")
    .update(JSON.stringify(obj)).digest("base64");
  await postParsed(obj, sig);
  return replies[replies.length - 1];
}

(async () => {
  // GET ok
  let res = await callHandler({ method: "GET", headers: {} });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body, "ok");
  console.log("GET ok ✓");

  // 簽名錯誤且無 destination → 401，不回覆
  res = await callHandler(postRequest({ events: [] }, "bad"));
  assert.strictEqual(res.statusCode, 401);
  assert.strictEqual(replies.length, 0);
  console.log("bad signature 401 ✓");

  // 原始 bytes 簽名（2027-01-02 candidates=72 全不中例）：
  // pretty 空白＋unicode/html/slash 跳脫，JSON.stringify 重序列化必不同，
  // 但 raw HMAC 正確 → bot1/bot2 都 trusted、用各自 token reply
  {
    const rawRequest = (raw, sig) => ({
      method: "POST",
      headers: { "x-line-signature": sig, "Content-Type": "application/json" },
      [Symbol.asyncIterator]: async function* () {
        // 分兩塊送，確認逐塊拼回原始 bytes
        yield Buffer.from(raw.slice(0, 17));
        yield Buffer.from(raw.slice(17));
      },
    });
    for (const bot of [1, 2]) {
      const obj = {
        destination: bot === 2 ? "Ubot2" : "Ubot1",
        events: [{
          type: "message", replyToken: "token-raw-" + bot,
          timestamp: Date.now(),
          source: { type: "user", userId: "Uraw" + bot },
          message: { type: "text", id: "raw🦀<IV>/🇦🇪" + bot,
                     text: "說明" },
        }],
      };
      const raw = JSON.stringify(obj, null, 3)
        .replace(/[\u0080-\uffff]/g, (ch) =>
          "\\u" + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0"))
        .replace(/</g, "\\u003C").replace(/>/g, "\\u003E")
        .replace(/\//g, "\\/") + "\n";
      assert.notStrictEqual(raw, JSON.stringify(JSON.parse(raw)),
        "raw differs from reserialized");
      const sig = crypto.createHmac(
        "sha256", bot === 2 ? "test-secret-2" : "test-secret")
        .update(raw).digest("base64");
      const before = replies.length;
      const rawRes = await callHandler(rawRequest(raw, sig));
      assert.strictEqual(rawRes.statusCode, 200, "raw bot" + bot + " accepted");
      assert.strictEqual(replies.length, before + 1, "raw bot" + bot + " replied");
      assert.strictEqual(replies[replies.length - 1]._auth,
        bot === 2 ? "Bearer test-token-2" : "Bearer test-token",
        "raw bot" + bot + " reply token channel");
    }
    // 原始 bytes 簽名錯誤且無 destination → 401、不 reply 不 push
    const badObj = { events: [] };
    const badRaw = JSON.stringify(badObj, null, 2);
    const repliesBefore = replies.length;
    const pushesBefore = pushes.length;
    const badRawRes = await callHandler(rawRequest(badRaw, "bad-raw"));
    assert.strictEqual(badRawRes.statusCode, 401, "raw invalid signature 401");
    assert.strictEqual(replies.length, repliesBefore, "raw invalid no reply");
    assert.strictEqual(pushes.length, pushesBefore, "raw invalid no push");
    console.log("raw body HMAC bot1/bot2 + invalid rejected ✓");
  }

  // Vercel Node 真實形狀：req.body 是 lazy getter（一碰就預解析、
  // 原始 bytes 遺失），stream 還在 → 必須先讀 stream、不碰 getter
  // （2027-01-02 path=parsed-object candidates=72 matched=none 例）
  {
    const obj = {
      destination: "Ubot2",
      events: [{
        type: "message", replyToken: "token-vercel-stream",
        timestamp: Date.now(),
        source: { type: "user", userId: "Uvercel" },
        message: { type: "text", id: "v1🇹🇷Düzce", text: "說明" },
      }],
    };
    const raw = JSON.stringify(obj).replace(/[\ud800-\udfff]/g, (ch) =>
      "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));
    const sig = crypto.createHmac("sha256", "test-secret-2")
      .update(raw).digest("base64");
    let bodyTouched = false;
    const req = {
      method: "POST",
      headers: { "x-line-signature": sig,
                 "Content-Type": "application/json" },
      get body() { bodyTouched = true; return JSON.parse(raw); },
      [Symbol.asyncIterator]: async function* () {
        yield Buffer.from(raw);
      },
    };
    const before = replies.length;
    const res2 = await callHandler(req);
    assert.strictEqual(res2.statusCode, 200, "vercel stream accepted");
    assert.strictEqual(bodyTouched, false,
      "req.body getter untouched, raw stream read first");
    assert.strictEqual(replies.length, before + 1, "vercel stream replied");
    assert.strictEqual(replies[replies.length - 1]._auth,
      "Bearer test-token-2", "vercel stream bot2 token");
    console.log("vercel req.body getter bypassed, stream raw HMAC ✓");
  }

  // 已解析 object fallback：LINE 式跳脫（只 astral 國旗 \uXXXX＋
  // html-gson <>&='＋\/ 斜線）簽名的 Treecko 三隻原文，候選須命中
  // bot2 secret、希臘文輸出（2027-01-02 Düzce/Ílion matched=none 例）
  {
    const text =
      "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
      "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 33 · <:power:1516295294944280777> 947\n" +
      "<:moveset:1516296788250988604> Bullet Seed / Aerial Ace\n" +
      "Despawns <t:1798895039:R> (<t:1798895039:t>)\n" +
      "🇹🇷 Düzce, Turkey\n" +
      "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
      "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 30 · <:power:1516295294944280777> 902\n" +
      "<:moveset:1516296788250988604> Bullet Seed / Energy Ball\n" +
      "Despawns <t:1798894280:R> (<t:1798894280:t>) ⚠️\n" +
      "🇸🇦 Riyadh, Ar Riyad, Saudi Arabia\n" +
      "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
      "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 35 · <:power:1516295294944280777> 977\n" +
      "<:moveset:1516296788250988604> Pound / Energy Ball\n" +
      "Despawns <t:1798894254:R> (<t:1798894254:t>) ⚠️\n" +
      "🇬🇷 Ílion, Attiki, Greece\n" +
      "-# use </setup:1529535212516540512> to update filter\n" +
      "38.47787,27.0812";
    const obj = {
      destination: "Ubot2",
      events: [{
        type: "message", replyToken: "token-treecko-esc",
        timestamp: 1798893917000,
        source: { type: "user", userId: "Utreeckoesc" },
        message: { type: "text", id: "t1", text },
      }],
    };
    const escRaw = JSON.stringify(obj)
      .replace(/[\ud800-\udfff]/g, (ch) =>
        "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"))
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026").replace(/=/g, "\\u003d")
      .replace(/'/g, "\\u0027")
      .replace(/\//g, "\\/");
    assert.notStrictEqual(escRaw, JSON.stringify(obj),
      "escaped differs from stringify");
    const sig = crypto.createHmac("sha256", "test-secret-2")
      .update(escRaw).digest("base64");
    const before = replies.length;
    await postParsed(obj, sig);
    assert.strictEqual(replies.length, before + 1,
      "treecko escaped-sig replied once");
    const reply = replies[replies.length - 1];
    assert.strictEqual(reply._auth, "Bearer test-token-2",
      "treecko escaped-sig identified bot2");
    const texts = reply.messages.map((m) => m.text);
    assert.strictEqual(texts.length, 4, "warning + 3 spawns");
    assert.ok(texts[0].includes("38.47787,27.08120"),
      "warning lists unmatched coord: " + texts[0]);
    for (const t of texts.slice(1)) {
      assert.ok(t.includes("✨ #0252 木守宮 Τρίκο ♂ ☀️ 🌿"),
        "greek spawn: " + t);
      assert.ok(t.includes("Από："), "greek signature prefix");
      assert.ok(t.includes("座標未提供"), "unpaired");
    }
    console.log("treecko LINE-escaped sig bot2 Greek ✓");
  }

  // Node 預解析 body：LINE 原始 JSON 把 emoji/中文 \u 跳脫，
  // 序列化候選（unicode 跳脫）驗證對上 → 200
  {
    const obj = {
      destination: "Utest",
      events: [{
        type: "message", replyToken: "token-emoji-sig", timestamp: Date.now(),
        source: { type: "user", userId: "Uemoji" },
        message: { type: "text", id: "1", text: "說明" },
      }],
    };
    const rawEscaped = JSON.stringify(obj).replace(/[\u0080-\uffff]/g,
      (ch) => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));
    assert.ok(rawEscaped.includes("\\u8aaa"), "raw has \\u escapes");
    const sig = crypto.createHmac("sha256", "test-secret")
      .update(rawEscaped).digest("base64");
    const before = replies.length;
    res = await callHandler(postRequest(obj, sig));
    assert.strictEqual(res.statusCode, 200, "candidate emoji sig accepted");
    assert.strictEqual(replies.length, before + 1);
    assert.strictEqual(replies[replies.length - 1].replyToken, "token-emoji-sig");
    console.log("node candidate unicode-escaped signature ✓");

    // 署名 emoji 本體（🦀 surrogate pair 跳脫）同樣要過
    const obj2 = JSON.parse(JSON.stringify(obj));
    obj2.events[0].replyToken = "token-crab-sig";
    obj2.events[0].message.text = "🦀彩虹艾美術🦀";
    const raw2 = JSON.stringify(obj2).replace(/[\u0080-\uffff]/g,
      (ch) => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));
    const sig2 = crypto.createHmac("sha256", "test-secret")
      .update(raw2).digest("base64");
    res = await callHandler(postRequest(obj2, sig2));
    assert.strictEqual(res.statusCode, 200, "crab signature accepted");
    console.log("node candidate crab emoji signature ✓");

    // Avalugg 回歸：國旗 emoji＋<:IV:…> 的 <>＋招式 / 同時出現，
    // 原始 JSON 組合跳脫（unicode 大寫 hex＋html 大寫＋slash）也要驗過並解析；
    // 緯度只有 3 位小數（33.597）照常配對、輸出補到 5 位
    const avaluggEpoch = Math.floor(Date.now() / 1000) + 27 * 60;
    const avaluggText =
      "### Avalugg <:femalesign:1516319198350020819>\n" +
      "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 27 · <:power:1516295294944280777> 2467\n" +
      "<:moveset:1516296788250988604> Ice Fang / Crunch\n" +
      "Despawns <t:" + avaluggEpoch + ":R> (<t:" + avaluggEpoch + ":t>)\n" +
      "🇯🇵 Sasaguri, Fukuoka, Japan\n" +
      "33.597,130.54303";
    const obj3 = {
      destination: "Utest",
      events: [{
        type: "message",
        message: { type: "text", id: "1", text: avaluggText },
        timestamp: Date.now(),
        source: { type: "user", userId: "Uavalugg" },
        replyToken: "token-avalugg", mode: "active",
        webhookEventId: "01TEST", deliveryContext: { isRedelivery: false },
      }],
    };
    const raw3 = JSON.stringify(obj3)
      .replace(/[\u0080-\uffff]/g, (ch) =>
        "\\u" + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0"))
      .replace(/</g, "\\u003C").replace(/>/g, "\\u003E")
      .replace(/&/g, "\\u0026").replace(/\//g, "\\/");
    const sig3 = crypto.createHmac("sha256", "test-secret")
      .update(raw3).digest("base64");
    const before3 = replies.length;
    res = await callHandler(postRequest(obj3, sig3));
    assert.strictEqual(res.statusCode, 200, "Avalugg combined-escape accepted");
    assert.strictEqual(replies.length, before3 + 1, "Avalugg replied");
    const avaluggReply = replies[replies.length - 1];
    assert.strictEqual(avaluggReply.replyToken, "token-avalugg");
    const avaluggOut = avaluggReply.messages[0].text;
    console.log("--- Avalugg ---\n" + avaluggOut);
    assert.ok(avaluggOut.includes("#0713 冰岩怪"), "Avalugg zh");
    assert.ok(avaluggOut.includes("♀ ❄️"), "Avalugg gender+type");
    assert.ok(avaluggOut.includes("𝑪𝑷 2467   𝑳𝑽 27"), "Avalugg cp/lv");
    assert.ok(avaluggOut.includes("❄️冰凍牙 / 😈咬碎"), "Avalugg moves");
    assert.ok(avaluggOut.includes("🇯🇵 Sasaguri, Fukuoka"),
      "Avalugg place+utc");
    assert.ok(avaluggOut.includes("33.59700,130.54303"),
      "Avalugg coord 3dp lat padded to 5dp");
    console.log("node candidate Avalugg combined-escape signature ✓");
  }

  // 1) ### Discord 自訂表情格式
  const epoch = Math.floor(Date.now() / 1000) + 19 * 60 + 40;
  let reply = await postEvent(
    "### Lucario <:malesign:1516318602201141329> <:cloudy:1516326933728723075>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 35 · <:power:1516295294944280777> 2510\n" +
    "<:moveset:1516296788250988604> Bullet Punch / Shadow Ball\n" +
    "Despawns <t:" + epoch + ":R> (<t:" + epoch + ":t>)\n" +
    "🇺🇸 San Marcos, California, United States\n\n33.1434,-117.1661",
    "token-1"
  );
  assert.strictEqual(reply.replyToken, "token-1");
  assert.strictEqual(reply.messages.length, 1);
  let text = reply.messages[0].text;
  console.log("--- ### format ---\n" + text);
  assert.ok(text.includes("#0448 路卡利歐"), "species zh");
  assert.ok(text.includes("♂ ☁️"), "gender+weather");
  assert.ok(text.includes("🥊⚙️"), "type icons");
  assert.ok(text.includes("𝑰𝑽 💯 (𝑨15/𝑫15/𝑺15)"));
  assert.ok(text.includes("𝑪𝑷 2510   𝑳𝑽 35🈵"));
  assert.ok(text.includes("⚙️子彈拳 / 👻暗影球"));
  assert.ok(/⏰ 19 मिनट में गायब होगा ⏰/.test(text), "remaining");
  assert.ok(text.includes("🇺🇸 San Marcos, California"), "place+utc");
  assert.ok(/🇺🇸 San Marcos, California\n\d{2}:\d{2}𝑳𝑻  𝑼𝑻𝑪-8/.test(text), "UTC after local time");
  assert.ok(text.includes("फ़्रॉम：🌈彩虹巨星阿仁的經紀人🌈\n🐬鄭阿仁男神粉絲後援會🐬"));
  assert.ok(text.endsWith("33.14340,-117.16610"), "coords 5dp");

  // 2) :flag_xx: 緊湊格式 + PvP
  reply = await postEvent(
    ":flag_us: ***Mudkip*** <a:258:123><a:shiny:456> IV62 (A0/D14/S14) **CP485** **L17** ♂ HXL/WXXL (DSP in 26m) - *Richardson, Dallas County*\n" +
    "**Great League Rank 1**\n" +
    "Evolution: **Swampert L19.0 CP1498**\n" +
    "Cost: Stardust 8800, Candy 8, Candy XL 0\n\n32.933107,-96.749693",
    "token-2"
  );
  assert.strictEqual(reply.messages.length, 1);
  text = reply.messages[0].text;
  console.log("--- :flag_: format ---\n" + text);
  assert.ok(text.includes("#0258 水躍魚"));
  assert.ok(text.includes("𝑰𝑽 62% (𝑨0/𝑫14/𝑺14)"));
  assert.ok(text.includes("𝑪𝑷 485   𝑳𝑽 17"));
  assert.ok(text.includes("HXL/WXXL"));
  // PvP 定版格式：排名＋進化併一行、Cost 翻譯、地名縮為城市+州
  assert.ok(text.includes("GL#1 as 巨沼怪 स्वैम्पर्ट · 1498 @ L19"), "pvp format: " + text);
  assert.ok(!/^GL#1$/m.test(text), "no bare GL#1 line");
  assert.ok(!text.includes("進化：巨沼怪"), "evolution merged into pvp line");
  // 小小盃縮寫 LL（Pokemod 相片）與 LC（文字）都不能被吃掉
  for (const abbr of ["LL", "LC"]) {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const pvpParsed = parser.parseAll(
      "Delibird IV100 (A15/D15/S15) LVL31 CP953\n" + abbr + "#1 GL#1 UL#1\n22.63014,120.29028");
    const pvpOut = parser.formatSpawn(pvpParsed.spawns[0], "");
    assert.ok(pvpOut.includes(abbr + "#1"), abbr + " preserved: " + pvpOut);
  }
  // Pokedex100 Little cup League Rank + 無進化名 Evolution 行 → LC#1 · 499 @ L21.5
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const sq = parser.parseAll(
      ":flag_gb: ***Squirtle*** <a:07:396694651521728515><a:shiny:622469442395439135> IV64 (A0/D15/S14) **CP278** **L12** ♂ /WXS (DSP in 03m) - *Keele, Staffordshire*\n" +
      "**Little cup League Rank 1**\nEvolution: ** L21.5 CP499** \n" +
      "Cost: Stardust 38400, Candy 39, Candy XL 0\n\n53.016620,-2.268880");
    assert.ok(sq.spawns[0].extras.includes("LC#1 · 499 @ L21.5"),
      "Little cup League merged: " + JSON.stringify(sq.spawns[0].extras));
  }
  assert.ok(text.includes("成本：星星沙子 8800、糖果 8、糖果XL 0"), "cost zh: " + text);
  assert.ok(text.includes("⏰ 26 मिनट में गायब होगा ⏰"));
  // webhook 已接 assignCoordsVerified 反查驗證 → 顯示 Richardson, Texas
  assert.ok(text.includes("🇺🇸 Richardson, Texas"),
    "Richardson place line: " + text);
  assert.ok(text.endsWith("32.93311,-96.74969"));

  // 3) 暴力攻格式（無剩餘時間、性別代碼 01=♂、快查補國旗地名）
  reply = await postEvent(
    "Pokemon: Flamigo (973:3285:0:1)\nIV: 15/15/15\nLevel: 31\nCP: 2402\nSize: XXL\n\n" +
    "Location: 48.804369,2.116533\nTimestamp: 17:29:37\nNo cooldown",
    "token-3"
  );
  assert.strictEqual(reply.messages.length, 1);
  text = reply.messages[0].text;
  console.log("--- 暴力攻 format ---\n" + text);
  assert.ok(text.includes("#0973 纏紅鶴"), "flamigo zh: " + text);
  assert.ok(text.includes("♂"));
  assert.ok(text.includes("𝑰𝑽 💯 (𝑨15/𝑫15/𝑺15)"));
  assert.ok(text.includes("𝑪𝑷 2402   𝑳𝑽 31"));
  assert.ok(text.includes("XXL"));
  assert.ok(!text.includes("⏰"), "no remaining time");
  assert.ok(text.includes("🇫🇷") && text.includes("Versailles") &&
            text.includes("𝑼𝑻𝑪+1") && /\d\d:\d\d𝑳𝑻/.test(text),
    "polygonX fast reverse supplements flag/place: " + text);
  assert.ok(text.endsWith("48.80437,2.11653"));

  // 3b) 一次貼兩隻（座標集中在最後）→ 兩則訊息、座標依地理配對
  GEO["49.35278,6.72337"] = {
    display_name: "Dillingen, Saarland, Germany",
    address: {
      city: "Dillingen", state: "Saarland",
      country: "Germany", country_code: "de",
    },
  };
  reply = await postEvent(
    "### Lucario <:malesign:1516318602201141329>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 11 · <:power:1516295294944280777> 849\n" +
    "<:moveset:1516296788250988604> Bullet Punch / Thunder Punch\n" +
    "Despawns <t:" + epoch + ":R> (<t:" + epoch + ":t>)\n" +
    "🇺🇸 San Marcos, California, United States\n" +
    "### Lucario <:malesign:1516318602201141329> <:cloudy:1516326933728723075>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 35 · <:power:1516295294944280777> 2510\n" +
    "<:moveset:1516296788250988604> Bullet Punch / Shadow Ball\n" +
    "Despawns <t:" + epoch + ":R> (<t:" + epoch + ":t>)\n" +
    "🇩🇪 Dillingen, Saarland, Germany\n\n49.35278,6.72337\n33.1434,-117.1661",
    "token-multi"
  );
  assert.strictEqual(reply.messages.length, 2);
  assert.ok(reply.messages[0].text.includes("🇺🇸 San Marcos"));
  assert.ok(reply.messages[0].text.endsWith("33.14340,-117.16610"));
  assert.ok(reply.messages[1].text.includes("🇩🇪 Dillingen"));
  assert.ok(reply.messages[1].text.endsWith("49.35278,6.72337"));
  console.log("multi-spawn separate messages + geo pairing ✓");

  // 4) 不是報怪 → 靜默，說明不亂跳（2027-01-02 使用者定案：
  // 說明只認精確「說明」/help；閒聊、近似指令、兩隻機器人都靜默）
  for (const [text, bot] of [["你好", 1], ["你好", 2],
      ["說明一下", 1], ["說明！", 2], ["help me", 1], ["說明 🦀", 2]]) {
    const beforeR = replies.length, beforeP = pushes.length;
    await postEventAs(text, "token-4-" + bot + "-" + text, "Uchat" + bot, bot);
    assert.strictEqual(replies.length, beforeR,
      "unrecognized silent bot" + bot + ": " + text);
    assert.strictEqual(pushes.length, beforeP,
      "unrecognized no push bot" + bot + ": " + text);
  }
  assert.deepStrictEqual(_test.buildMessageBatches([], []), [],
    "empty parse -> no batches, no usage");
  assert.deepStrictEqual(
    _test.buildMessageBatches([], [], "提醒"),
    [[{ type: "text", text: "提醒" }]],
    "empty parse keeps prefix note only, no usage");
  // follow（加好友）兩隻都不自動跳說明
  for (const bot of [1, 2]) {
    const obj = {
      destination: bot === 2 ? "Ubot2" : "Ubot1",
      events: [{
        type: "follow", replyToken: "token-follow-" + bot,
        timestamp: Date.now(),
        source: { type: "user", userId: "Ufollow" + bot },
      }],
    };
    const sig = crypto.createHmac(
      "sha256", bot === 2 ? "test-secret-2" : "test-secret")
      .update(JSON.stringify(obj)).digest("base64");
    const beforeR = replies.length, beforeP = pushes.length;
    await postParsed(obj, sig);
    assert.strictEqual(replies.length, beforeR, "follow silent bot" + bot);
    assert.strictEqual(pushes.length, beforeP, "follow no push bot" + bot);
  }
  // 孤座標（等不到相片）靜默，不跳說明
  {
    process.env.PHOTO_COORD_ORPHAN_WAIT_MS = "50";
    const beforeR = replies.length, beforeP = pushes.length;
    await postEvent("25.03300,121.56500", "token-orphan-coord", "Uorphan");
    process.env.PHOTO_COORD_ORPHAN_WAIT_MS = "3000";
    assert.strictEqual(replies.length, beforeR, "orphan coord silent");
    assert.strictEqual(pushes.length, beforeP, "orphan coord no push");
  }
  console.log("unrecognized text silent, no usage ✓");

  // 5) 超過 5 筆 → 每批 5 則自動分批（5＋2），一隻一則不塞版
  const many = Array.from({ length: 7 }, (_, i) => "spawn" + i);
  const batches = _test.buildMessageBatches(many, []);
  assert.deepStrictEqual(batches.map((b) => b.length), [5, 2]);
  assert.strictEqual(batches[0][4].text, "spawn4");
  assert.strictEqual(batches[1][1].text, "spawn6");
  console.log(">5 spawns auto batches of 5 ✓");

  // 6) 署名引導登記：打「署名」→ 下一則存為署名（保留開頭空格）
  const spawnText =
    ":flag_us: ***Mudkip*** <a:258:123> IV62 (A0/D14/S14) **CP485** **L17** ♂ (DSP in 26m) - *Richardson, Dallas County*\n\n32.933107,-96.749693";
  reply = await postEvent("署名", "token-sig-1", "Usig");
  assert.ok(reply.messages[0].text.includes("請輸入你的署名"), "prompt");
  assert.ok(
    redisCalls.some(
      (a) => a[0] === "SET" && a[1] === "pending:Usig" && a[3] === "EX"
    ),
    "pending set with expiry"
  );
  reply = await postEvent("  🌟小明的署名🌟\n   🐠第二行🐠", "token-sig-2", "Usig");
  assert.ok(reply.messages[0].text.includes(
    "署名登記成功\n  फ़्रॉम：🌟小明的署名🌟\n   🐠第二行🐠"));
  assert.strictEqual(
    redisStore.get("sig:Usig"),
    "  🌟小明的署名🌟\n   🐠第二行🐠",
    "leading spaces preserved"
  );
  assert.ok(!redisStore.has("pending:Usig"), "pending cleared");
  console.log("signature guided registration ✓");

  // फ़्रॉम：前綴（全形冒號）：空署名不加、已加不重複、
  // 舊 फ़्रॉम 無冒號補冒號、半形冒號換全形、開頭空格保留在前綴之前
  assert.strictEqual(_test.formatSignature(""), "");
  assert.strictEqual(
    _test.formatSignature("彩虹🌈鄭阿仁"), "फ़्रॉम：彩虹🌈鄭阿仁");
  assert.strictEqual(_test.formatSignature("🌈鄭阿仁"), "फ़्रॉम：🌈鄭阿仁");
  assert.strictEqual(
    _test.formatSignature("फ़्रॉम🌈鄭阿仁"), "फ़्रॉम：🌈鄭阿仁");
  assert.strictEqual(
    _test.formatSignature("फ़्रॉम:🌈鄭阿仁"), "फ़्रॉम：🌈鄭阿仁");
  assert.strictEqual(
    _test.formatSignature("फ़्रॉम：🌈鄭阿仁"), "फ़्रॉम：🌈鄭阿仁");
  assert.strictEqual(
    _test.formatSignature("  फ़्रॉम🌈鄭阿仁"), "  फ़्रॉम：🌈鄭阿仁");
  assert.strictEqual(
    _test.formatSignature("  फ़्रॉम：🌈鄭阿仁"), "  फ़्रॉम：🌈鄭阿仁");
  assert.strictEqual(
    _test.formatSignature("\t🌈鄭阿仁\n第二行"),
    "\tफ़्रॉम：🌈鄭阿仁\n第二行");
  console.log("formatSignature फ़्रॉम prefix ✓");

  // 解析套用自訂署名；其他使用者仍是預設
  reply = await postEvent(spawnText, "token-sig-3", "Usig");
  assert.ok(reply.messages[0].text.includes("  फ़्रॉम：🌟小明的署名🌟\n   🐠第二行🐠"));
  assert.ok(!reply.messages[0].text.includes("彩虹巨星阿仁"));
  reply = await postEvent(spawnText, "token-sig-4", "Uother");
  assert.ok(reply.messages[0].text.includes("फ़्रॉम：🌈彩虹巨星阿仁的經紀人🌈"));
  console.log("custom signature applied per user ✓");

  // 我的署名 / 清除署名
  reply = await postEvent("我的署名", "token-sig-5", "Usig");
  assert.ok(reply.messages[0].text.includes("  फ़्रॉम：🌟小明的署名🌟"));
  reply = await postEvent("清除署名", "token-sig-6", "Usig");
  assert.ok(reply.messages[0].text.includes("已清除"));
  assert.ok(!redisStore.has("sig:Usig"));
  reply = await postEvent("我的署名", "token-sig-7", "Usig");
  assert.ok(reply.messages[0].text.includes("還沒登記"));
  assert.ok(reply.messages[0].text.includes("फ़्रॉम：🌈彩虹巨星阿仁的經紀人🌈"));
  console.log("我的署名/清除署名 ✓");

  // 取消登記
  await postEvent("署名", "token-sig-8", "Ucancel");
  reply = await postEvent("取消", "token-sig-9", "Ucancel");
  assert.ok(reply.messages[0].text.includes("已取消"));
  assert.ok(!redisStore.has("sig:Ucancel"));
  console.log("cancel registration ✓");

  // 不做第一種：「設定署名」開頭不登記
  {
    const beforeR = replies.length;
    await postEvent("設定署名\n🌟不該存🌟", "token-sig-10", "Unope");
    assert.strictEqual(replies.length, beforeR, "設定署名 silent, no usage");
  }
  assert.ok(!redisStore.has("sig:Unope"), "設定署名 not saved");
  console.log("設定署名指令不支援 ✓");

  // 說明 / help：精確指令才出，兩隻都一樣
  reply = await postEvent("說明", "token-help-1", "Utest");
  assert.ok(reply.messages[0].text.includes("署名指令"));
  reply = await postEvent("help", "token-help-2", "Utest");
  assert.ok(reply.messages[0].text.includes("署名指令"));
  reply = await postEventAs("說明", "token-help-3", "Utest2", 2);
  assert.ok(reply.messages[0].text.includes("署名指令"), "bot2 說明");
  reply = await postEventAs("HELP", "token-help-4", "Utest2", 2);
  assert.ok(reply.messages[0].text.includes("署名指令"), "bot2 HELP");
  console.log("說明/help exact only ✓");

  // 儲存未設定：登記不可用、解析用預設署名
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  reply = await postEvent("署名", "token-nostore-1", "Unostore");
  assert.ok(reply.messages[0].text.includes("請輸入你的署名"),
    "memory pending fallback prompts without redis");
  reply = await postEvent("🦀彩虹艾美術🦀", "token-nostore-1b", "Unostore");
  assert.ok(reply.messages[0].text.includes("署名登記成功"));
  assert.ok(reply.messages[0].text.includes("🦀彩虹艾美術🦀"));
  reply = await postEvent(spawnText, "token-nostore-2", "Unostore");
  assert.ok(reply.messages[0].text.includes("🦀彩虹艾美術🦀"),
    "memory signature applied");
  process.env.UPSTASH_REDIS_REST_URL = "https://redis.test";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-redis-token";
  console.log("storage missing graceful ✓");

  // 7) 一次貼 10 隻（每隻自己區塊帶座標）→ 平行反查驗證、
  //    第一隻 reply 5 隻、第二隻 push 5 隻，自動送完
  const epoch2 = Math.floor(Date.now() / 1000) + 20 * 60;
  const oneSpawn = (i) =>
    "### Lucario <:malesign:1516318602201141329>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 35 · <:power:1516295294944280777> " + (2400 + i) + "\n" +
    "<:moveset:1516296788250988604> Bullet Punch / Shadow Ball\n" +
    "Despawns <t:" + epoch2 + ":R> (<t:" + epoch2 + ":t>)\n" +
    "🇺🇸 San Marcos, California, United States\n\n" +
    (33.1 + i * 0.01).toFixed(5) + ",-117.16610";
  const tenSpawns = Array.from({ length: 10 }, (_, i) => oneSpawn(i)).join("\n\n");
  nominatimCalls = 0;
  nominatimDelayMs = 1000; // 每筆反查 1 秒、平行 4 路驗證不拖爆
  pushes.length = 0;
  let t0 = Date.now();
  reply = await postEvent(tenSpawns, "token-many-1", "Umany");
  let elapsed = Date.now() - t0;
  assert.strictEqual(reply.messages.length, 5, "bot1 reply first 5");
  assert.strictEqual(reply._auth, "Bearer test-token", "reply via bot1");
  assert.strictEqual(pushes.length, 1, "overflow push one batch");
  assert.strictEqual(pushes[0]._auth, "Bearer test-token-2",
    "overflow push via bot2");
  assert.strictEqual(pushes[0].to, "Umany");
  assert.strictEqual(pushes[0].messages.length, 5, "push last 5");
  assert.ok(reply.messages[0].text.includes("𝑪𝑷 2400"));
  assert.ok(pushes[0].messages[4].text.includes("𝑪𝑷 2409"),
    "10th spawn delivered");
  const delivered10 = reply.messages.concat(pushes[0].messages);
  assert.strictEqual(nominatimCalls, 10,
    "structural pairing now reverse-verifies each coord");
  assert.ok(elapsed < 10000, "parallel verify reply, took " + elapsed + "ms");
  assert.ok(delivered10
    .every((m) => !m.text.includes("座標未提供") && m.text.includes("San Marcos")),
    "10 structural all paired after verification");
  console.log("10 spawns structural, bot1 reply + bot2 push, " + elapsed + "ms ✓");

  // 8) 座標集中在最後（要反查配對）+ 反查很慢 → 平行+預算，不拖爆
  const concentrated =
    Array.from({ length: 10 }, (_, i) =>
      ":flag_us: ***Mudkip*** <a:258:123> IV62 (A0/D14/S14) **CP" + (400 + i) +
      "** **L17** ♂ (DSP in 26m) - *Richardson, Dallas County*"
    ).join("\n\n") + "\n\n" +
    Array.from({ length: 10 }, (_, i) =>
      (32.91 + i * 0.01).toFixed(5) + ",-96.74969"
    ).join("\n");
  _test.geoMemoryCache.clear();
  nominatimDelayMs = 1000; // 逐筆舊邏輯要 10*1s+9*1.1s≈20s
  pushes.length = 0;
  t0 = Date.now();
  reply = await postEvent(concentrated, "token-many-2", "Umany");
  elapsed = Date.now() - t0;
  assert.strictEqual(reply.messages.length, 5, "concentrated reply first 5");
  assert.strictEqual(pushes.length, 1, "concentrated overflow push");
  assert.strictEqual(pushes[0]._auth, "Bearer test-token-2");
  const concentratedDelivered =
    reply.messages.length + pushes[0].messages.length;
  assert.strictEqual(concentratedDelivered, 10, "concentrated all auto");
  assert.ok(elapsed < 8000, "parallel geocode, took " + elapsed + "ms");
  console.log("10 spawns concentrated coords parallel geocode, " + elapsed + "ms ✓");
  nominatimDelayMs = 0;

  // 9) reply token 失效 → 改 push，確保有回覆
  replyShouldFail = true;
  pushes.length = 0;
  await postEvent(spawnText, "token-expired", "Uexpired");
  assert.strictEqual(pushes.length, 1, "fallback push sent");
  assert.strictEqual(pushes[0].to, "Uexpired");
  assert.ok(pushes[0].messages[0].text.includes("#0258 水躍魚"));
  replyShouldFail = false;
  console.log("reply token expired -> push fallback ✓");

  // 10) Redis GET pending 失敗 → 記憶體 pending 備援，署名照樣登記成功
  await postEvent("署名", "token-crab-1", "Ucrab123456");
  redisGetPendingShouldFail = true;
  reply = await postEvent("🦀彩虹艾美術🦀", "token-crab-2", "Ucrab123456");
  redisGetPendingShouldFail = false;
  assert.ok(reply.messages[0].text.includes("署名登記成功"),
    "saved despite redis GET pending failure");
  assert.strictEqual(redisStore.get("sig:Ucrab123456"), "🦀彩虹艾美術🦀");
  console.log("redis pending GET fail -> memory fallback ✓");

  // 11) 署名登記時 reply token 失效 → 改 push 回覆成功訊息
  await postEvent("署名", "token-crab-3", "Ucrabpush1");
  replyShouldFail = true;
  pushes.length = 0;
  await postEvent("🦀彩虹艾美術🦀", "token-crab-4", "Ucrabpush1");
  replyShouldFail = false;
  assert.strictEqual(pushes.length, 1, "signature success pushed");
  assert.strictEqual(pushes[0].to, "Ucrabpush1");
  assert.ok(pushes[0].messages[0].text.includes("署名登記成功"));
  assert.ok(pushes[0].messages[0].text.includes("🦀彩虹艾美術🦀"));
  assert.strictEqual(redisStore.get("sig:Ucrabpush1"), "🦀彩虹艾美術🦀");
  console.log("signature reply fail -> push ✓");

  // 12) pending 署名時誤貼怪訊 → 不存署名、取消登記、照常解析
  redisStore.set("sig:Uguard", "🦀彩虹艾美術🦀");
  await postEvent("署名", "token-guard-1", "Uguard");
  assert.ok(redisStore.has("pending:Uguard"), "pending set before guard");
  reply = await postEvent(
    ":flag_fr: ***Glameow*** <a:431:501708826958102539>" +
      "<a:shiny:622469442395439135> IV100 (A15/D15/S15) **CP814** **L31** ♀ " +
      "(DSP in 27m42s) - *Gennevilliers, Arrondissement Of Nanterre*\n" +
      "45.907010,6.099614",
    "token-guard-2", "Uguard"
  );
  assert.strictEqual(reply.messages[0].text, "署名登記已取消（偵測到怪訊）");
  assert.ok(
    reply.messages.some((m) => m.text.includes("#0431 魅力喵")),
    "spawn parsed normally"
  );
  assert.ok(
    reply.messages.some((m) => m.text.includes("🦀彩虹艾美術🦀")),
    "existing signature applied to parsed spawn"
  );
  assert.ok(
    !reply.messages.some((m) => m.text.includes("署名登記成功")),
    "spawn not saved as signature"
  );
  assert.strictEqual(redisStore.get("sig:Uguard"), "🦀彩虹艾美術🦀",
    "signature unchanged");
  assert.ok(!redisStore.has("pending:Uguard"), "pending cleared by guard");
  console.log("pending + spawn paste -> parsed, signature unchanged ✓");

  // 13) pending + 一般署名（一行）→ 照常存
  await postEvent("署名", "token-guard-3", "Uguard2");
  reply = await postEvent("🦀彩虹艾美術🦀", "token-guard-4", "Uguard2");
  assert.ok(reply.messages[0].text.includes("署名登記成功"));
  assert.strictEqual(redisStore.get("sig:Uguard2"), "🦀彩虹艾美術🦀");
  console.log("pending + crab signature -> saved ✓");

  // 14) 全格式對照稽核（與網頁解析器/MEMORY 定版格式一致）
  const auditEpoch = Math.floor(Date.now() / 1000) + 20 * 60;
  const auditCases = [
    ["plain-text :femalesign:/Despawns 分鐘後",
      "Clefairy :femalesign: :IV~3: 100% (15/15/15) :level: 31 :power: 1007\n" +
      "Despawns 15 分鐘後\n🇫🇷 Sautron, Nantes, France\n47.3026,-1.65504",
      ["#0035 皮皮", "♀ 🧚", "𝑪𝑷 1007   𝑳𝑽 31", "🇫🇷 Sautron, Nantes",
       "47.30260,-1.65504"]],
    ["short-label boosted",
      "<a:sunny_boosted:662771816183627777> (Boosted)\n" +
      "<a:shroomish_normal:1547441406476423228> <a:shiny:633733496212422691> **Shroomish** <:female:633404938633871445> (<t:" + auditEpoch + ":R>)\n" +
      "<:Ms:666341610832920607> Bullet Seed / Grass Knot\n" +
      "**<:Iv:633407396655529994> 💯** (15/15/15) **<:Cp:633407396718444574> 752** **<:Lv:633407396793942026> 35**\n" +
      "🇺🇸 Midland, Texas, United States\n\n32.066997,-102.098387",
      ["#0285 蘑蘑菇", "♀ ☀️ 🌿", "𝑪𝑷 752   𝑳𝑽 35🈵", "🌿種子機關槍 / 🌿打草結",
       "🇺🇸 Midland, Texas", "32.06700,-102.09839"]],
    ["genderless lake trio ⚲",
      "### Mesprit <:windy:111>\n<:IV:333> 100% (15/15/15) · <:level:444> 6 · <:power:555> 504\n" +
      "<:moveset:666> Confusion / Blizzard\nDespawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
      "🇳🇱 s-Gravendeel, Zuid-Holland, Netherlands\n-# use </setup:123> to update filter\n\n51.76302,4.59465",
      ["#0481 艾姆利多 एम्स्प्रिट ⚲ 🪁 🔮", "🔮念力 / ❄️暴風雪",
       "🇳🇱 s-Gravendeel, Zuid-Holland"]],
    ["暴力攻 genderless 03",
      "Pokemon: Beldum (374:100:0:3)\nIV: 15/15/15\nLevel: 35\nCP: 700\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 17:29:37",
      ["#0374 鐵啞鈴", "⚲ ⚙️🔮", "𝑳𝑽 35🈵"]],
    // 暴力攻名稱在句點／空格／連字號處被截斷：用括號圖鑑編號補齊
    ["暴力攻 Mr. 截斷 (122)",
      "Pokemon: Mr. (122:1080:0:2)\nIV: 15/15/15\nLevel: 33\nCP: 2005\nSize: XXL\n\n" +
      "Location: 43.264761,5.370441\nTimestamp: 19:17:43\nNo cooldown",
      ["#0122 魔牆人偶", "♀ 🔮🧚", "𝑰𝑽 💯 (𝑨15/𝑫15/𝑺15)", "𝑪𝑷 2005   𝑳𝑽 33",
       "XXL", "43.26476,5.37044"]],
    ["暴力攻 Mr. Rime 完整＋截斷 (866)",
      "Pokemon: Mr. Rime (866:1:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Mr. (866:1:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0866 踏冰人偶", "♂ ❄️🔮"]],
    ["暴力攻 Mime Jr. 完整＋截斷 (439)",
      "Pokemon: Mime Jr. (439:1:0:2)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Mime (439:1:0:2)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0439 魔尼尼", "♀ 🔮🧚"]],
    ["暴力攻 Farfetch'd 撇號有無＋截斷 (83)",
      "Pokemon: Farfetch'd (83:1:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Farfetchd (83:1:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Farfetch (83:1:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0083 大蔥鴨", "♂ ⚪🪽"]],
    ["暴力攻 Sirfetch'd 撇號有無 (865)",
      "Pokemon: Sirfetch'd (865:1:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Sirfetchd (865:1:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0865 蔥遊兵", "♂ 🥊"]],
    ["暴力攻 Ho-Oh 完整＋截斷 (250)",
      "Pokemon: Ho-Oh (250:1:0:3)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Ho (250:1:0:3)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0250 鳳王", "⚲ 🔥🪽"]],
    ["暴力攻 Porygon-Z 完整＋截斷 (474)",
      "Pokemon: Porygon-Z (474:1:0:3)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Porygon (474:1:0:3)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0474 多邊獸Ｚ", "⚲ ⚪"]],
    ["暴力攻 Type: Null 完整＋截斷 (772)",
      "Pokemon: Type: Null (772:1:0:3)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Type (772:1:0:3)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0772 屬性：空", "⚲ ⚪"]],
    // 暴力攻X (dex:form:costume:gender) 形態／裝扮代碼（pogo-protos enum）
    ["暴力攻 form 1080 Mr Mime normal",
      "Pokemon: Mr. (122:1080:0:2)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0122 魔牆人偶", "♀ 🔮🧚"]],
    ["暴力攻 form 2339 Galarian Mr Mime",
      "Pokemon: Mr. (122:2339:0:2)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0122 伽勒爾魔牆人偶", "♀ ❄️🔮"]],
    ["暴力攻 form 3370 Wooper Paldea Winter2026 聖誕帽",
      "Pokemon: Wooper (194:3370:0:1)\nIV: 15/15/15\nLevel: 30\nCP: 577\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0194 帕底亞烏波（聖誕帽）", "♂ ☠️🌍"]],
    ["暴力攻 form 3371 Clodsire winter 聖誕帽",
      "Pokemon: Clodsire (980:3371:0:1)\nIV: 15/15/15\nLevel: 30\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0980 土王（聖誕帽）", "♂ ☠️🌍"]],
    ["暴力攻 form 3372/3373 Tangela/Tangrowth 聖誕花圈",
      "Pokemon: Tangela (114:3372:0:1)\nIV: 15/15/15\nLevel: 30\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Tangrowth (465:3373:0:1)\nIV: 15/15/15\nLevel: 30\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0114 蔓藤怪（聖誕花圈）", "#0465 巨蔓藤（聖誕花圈）"]],
    ["暴力攻 form 2671 Delibird 蝴蝶結",
      "Pokemon: Delibird (225:2671:0:2)\nIV: 15/15/15\nLevel: 30\nCP: 938\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0225 信使鳥（蝴蝶結）", "♀ ❄️🪽"]],
    ["暴力攻 form 2829/2830 Origin",
      "Pokemon: Dialga (483:2829:0:3)\nIV: 15/15/15\nLevel: 25\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43\n" +
      "Pokemon: Palkia (484:2830:0:3)\nIV: 15/15/15\nLevel: 25\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0483 帝牙盧卡（起源）", "⚲ ⚙️🐉", "#0484 帕路奇亞（起源）", "💧🐉"]],
    ["暴力攻 costume 1 Holiday 2016",
      "Pokemon: Pikachu (25:598:1:1)\nIV: 15/15/15\nLevel: 30\nCP: 938\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0025 皮卡丘（假日2016）", "♂ ⚡️"]],
    ["暴力攻 form 對不上物種不硬套",
      "Pokemon: Mr. Rime (866:1080:0:1)\nIV: 15/15/15\nLevel: 33\nCP: 2005\n\n" +
      "Location: 48.804369,2.116533\nTimestamp: 19:17:43",
      ["#0866 踏冰人偶", "♂ ❄️🔮"]],
    ["Galarian + PvP 無地區前綴進化",
      ":flag_gb: ***Galarian Zigzagoon*** <a:263:123> IV100 (A15/D15/S15) **CP400** **L20** ♂ (DSP in 25m) - *London*\n" +
      "**Great League Rank 1**\nEvolution: **Obstagoon L25.0 CP1500**\n\n51.5074,-0.1278",
      ["#0263 伽勒爾蛇紋熊", "😈⚪", "GL#1 as 堵攔熊", "🇬🇧 London"]],
    ["Hisuian",
      ":flag_jp: ***Hisuian Sneasel*** <a:215:123> IV100 (A15/D15/S15) **CP600** **L20** ♀ (DSP in 25m) - *Tokyo*\n" +
      "**Great League Rank 1**\nEvolution: **Sneasler L25.0 CP1500**\n\n35.6762,139.6503",
      ["#0215 洗翠狃拉", "🥊☠️", "GL#1 as 大狃拉", "🇯🇵 Tokyo"]],
    ["flower form",
      "### Flabebe (Red Flower) <:femalesign:111>\n<:IV:333> 100% (15/15/15) · <:level:444> 20 · <:power:555> 600\n" +
      "<:moveset:666> Vine Whip / Petal Blizzard\nDespawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
      "🇫🇷 Sautron, Nantes, France\n\n47.3026,-1.65504",
      ["#0669 花蓓蓓（紅花）", "🌿藤鞭 / 🌿落英繽紛"]],
    ["costume form",
      ":flag_us: ***Pikachu (Party Hat)*** <a:25:123> IV100 (A15/D15/S15) **CP600** **L20** ♂ (DSP in 25m) - *Richardson, Dallas County*\n\n32.933107,-96.749693",
      ["#0025 皮卡丘（派對帽）", "⚡️"]],
    ["Kathmandu UTC+5:45",
      "### Pikachu <:femalesign:111>\n<:IV:333> 100% (15/15/15) · <:level:444> 20 · <:power:555> 600\n" +
      "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n🇳🇵 Kathmandu, Nepal\n\n27.7172,85.324",
      ["🇳🇵 Kathmandu", "27.71720,85.32400"]],
    ["no coord",
      "### Pikachu <:malesign:111>\n<:IV:333> 100% (15/15/15) · <:level:444> 20 · <:power:555> 600\n" +
      "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n🇬🇧 London, United Kingdom",
      ["🇬🇧 London\n", "座標未提供"]],
    ["LVL emoji + 💯 + __place__ + role mention",
      "<a:206:1015931686896287785> **Dunsparce** <:Normal:700344260280451123> 💯 " +
      "<:LVL:296349416900657153> **35** <:CP:294904781762330624> **1568** ♀ " +
      "🇯🇵 __Toyonaka__ <:DSP:463725019311243284> <t:" + auditEpoch + ":R> ⛅️ " +
      "<@&279325081962807296>\n`34.755085, 135.436647`",
      ["✨ #0206 土龍弟弟", "♀ ⛅ ⚪", "𝑰𝑽 💯 (𝑨15/𝑫15/𝑺15)",
       "𝑪𝑷 1568   𝑳𝑽 35🈵", "🇯🇵 Toyonaka", "34.75509,135.43665"]],
    ["weather ball variant + form",
      "### Castform (Snowy) <:femalesign:111>\n<:IV:333> 100% (15/15/15) · <:level:444> 20 · <:power:555> 600\n" +
      "<:moveset:666> Powder Snow / Weather Ball Ice\nDespawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
      "🇬🇧 London, United Kingdom\n\n51.5074,-0.1278",
      ["飄浮泡泡（雪雲）", "❄️細雪 / ❄️氣象球（冰）"]],
  ];
  for (const [name, input, expects] of auditCases) {
    const r = await postEvent(input, "token-audit-" + name, "Uaudit");
    const out = r.messages.map((m) => m.text).join("\n");
    for (const e of expects) {
      assert.ok(out.includes(e), name + " missing: " + e + "\n" + out);
    }
    assert.ok(/\d{2}:\d{2}𝑳𝑻/.test(out) ||
      out.includes("座標未提供"), name + " local time");
    console.log("audit " + name + " ✓");
  }
  // 座標與國家矛盾（結構配對也不可硬配）：London 地名配美國座標
  reply = await postEvent(
    "### Pikachu <:malesign:111>\n<:IV:333> 100% (15/15/15) · <:level:444> 20 · <:power:555> 600\n" +
    "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
    "🇬🇧 London, United Kingdom\n\n33.1434,-117.1661",
    "token-audit-mismatch", "Uaudit"
  );
  text = reply.messages.map((m) => m.text).join("\n");
  assert.ok(text.includes("座標未提供"), "country mismatch not force-paired: " + text);
  assert.ok(text.includes("對不起來"), "mismatch note sent");
  assert.ok(!text.includes("𝑼𝑻𝑪-8"), "no wrong timezone");
  console.log("audit country-mismatch coord not force-paired ✓");

  // 座標黏在地名後（2026-12-27 Dratini 例）：United Kingdom53.18544,-2.30792
  // 反查落在鄰村 Brereton／Illidge Green（距 Holmes Chapel 約 3.3 公里），
  // 但同屬 Cheshire East、段對上 → 照配（### 格式、非 Pokedex100，
  // 不靠距離門檻、不用邊境例外）；address 缺 county 欄位、
  // Cheshire East 只在 display_name 裡也要認得。
  GEO["53.18544,-2.30792"] = {
    display_name: "Illidge Green, Brereton, Cheshire East, England, United Kingdom",
    address: {
      hamlet: "Illidge Green", village: "Brereton", state: "England",
      country: "United Kingdom", country_code: "gb",
    },
  };
  const dratiniGlued =
    "### Dratini <:femalesign:1516319198350020819>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 14 · <:power:1516295294944280777> 401\n" +
    "<:moveset:1516296788250988604> Dragon Breath / Twister\n" +
    "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
    "🇬🇧 Holmes Chapel, Cheshire East, United Kingdom53.18544,-2.30792";
  reply = await postEvent(dratiniGlued, "token-dratini-glued", "Udratini");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Dratini glued coord ---\n" + text);
  assert.ok(text.includes("#0147 迷你龍"), "Dratini zh: " + text);
  assert.ok(text.includes("♀ 🐉"), "Dratini gender+type");
  assert.ok(text.includes("𝑪𝑷 401   𝑳𝑽 14"), "Dratini cp/lv");
  assert.ok(text.includes("🐉龍息 / 🐉龍捲風"), "Dratini moves");
  assert.ok(/🇬🇧 Holmes Chapel, Cheshire East\n\d\d:\d\d𝑳𝑻  𝑼𝑻𝑪(\+1)?/.test(text), "Dratini place+utc: " + text);
  assert.ok(!text.includes("座標未提供"), "Dratini glued coord paired");
  assert.ok(!text.includes("對不起來"), "Dratini no mismatch note");
  assert.ok(reply.messages[0].text.endsWith("53.18544,-2.30792"),
    "Dratini coord last line");
  console.log("Dratini glued coord + Cheshire East segment paired ✓");

  // 黏座標不硬配：同樣黏法、座標卻在 Staffordshire（段全對不上、
  // 原文地點範圍框外）→ 嚴格拒配、標座標未提供＋提醒
  GEO["52.90000,-2.12000"] = {
    display_name: "Stone, Staffordshire, England, United Kingdom",
    address: {
      town: "Stone", county: "Staffordshire", state: "England",
      country: "United Kingdom", country_code: "gb",
    },
  };
  SEARCH.push(["Holmes Chapel", [{
    lat: "53.20248", lon: "-2.35766",
    display_name: "Holmes Chapel, Cheshire East, England, United Kingdom",
    boundingbox: ["53.19000", "53.21500", "-2.38000", "-2.33000"],
    name: "Holmes Chapel", addresstype: "village",
    address: { village: "Holmes Chapel", county: "Cheshire East",
      state: "England", country: "United Kingdom", country_code: "gb" },
  }]]);
  reply = await postEvent(
    dratiniGlued.replace("53.18544,-2.30792", "52.90000,-2.12000"),
    "token-dratini-glued-wrong", "Udratini2"
  );
  const dratiniWrongSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0147")) || "";
  text = reply.messages.map((m) => m.text).join("\n");
  assert.ok(dratiniWrongSpawn.includes("座標未提供"),
    "glued wrong-county coord not force-paired: " + text);
  assert.ok(!dratiniWrongSpawn.includes("52.90000,-2.12000"),
    "wrong coord not in spawn block");
  assert.ok(text.includes("對不起來"), "glued wrong-county mismatch note");
  console.log("Dratini glued wrong-county coord strict reject ✓");

  // 以色列希伯來音譯（2026-12-29 Audino 例）：原文 Petaẖ Tiqva, HaMerkaz，
  // 反查英文 Petah Tikva, Center District；正查原文地名查不到（無範圍框），
  // 座標在最後一隻之後（無結構證據）→ 靠音譯別名段對上照配，不靠距離。
  GEO["32.10949,34.89849"] = {
    display_name: "Airobotics, Modiin, Sgula Industrial zone, Sgula, " +
      "Petah Tikva, Petah Tikva Subdistrict, Center District, 4947900, Israel",
    address: {
      office: "Airobotics", road: "Modiin",
      industrial: "Sgula Industrial zone", suburb: "Sgula",
      town: "Petah Tikva", state_district: "Petah Tikva Subdistrict",
      state: "Center District", postcode: "4947900",
      country: "Israel", country_code: "il",
    },
  };
  const audinoBatch =
    "### Camerupt <:malesign:1516318602201141329>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 19 · <:power:1516295294944280777> 1190\n" +
    "<:moveset:1516296788250988604> Incinerate / Rock Tomb\n" +
    "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
    "🇯🇵 Fukuoka, Japan\n" +
    "### Sableye <:femalesign:1516319198350020819>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 21 · <:power:1516295294944280777> 885\n" +
    "<:moveset:1516296788250988604> Feint Attack / Power Gem\n" +
    "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
    "🇩🇪 Trier, Rheinland-Pfalz, Germany\n" +
    "### Audino <:femalesign:1516319198350020819> <:partly:1516326902585884732>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 31 · <:power:1516295294944280777> 1466\n" +
    "<:moveset:1516296788250988604> Pound / Disarming Voice\n" +
    "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
    "🇮🇱 Petaẖ Tiqva, HaMerkaz, Israel\n" +
    "32.10949,34.89849";
  reply = await postEvent(audinoBatch, "token-audino-petah", "Uaudino");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Audino Petaẖ Tiqva ---\n" + text);
  const audinoSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0531")) || "";
  assert.ok(audinoSpawn.includes("♀ ⛅ ⚪"), "Audino gender/weather/type");
  assert.ok(audinoSpawn.includes("𝑪𝑷 1466   𝑳𝑽 31"), "Audino cp/lv");
  assert.ok(/🇮🇱 Petaẖ Tiqva, HaMerkaz\n\d\d:\d\d𝑳𝑻  𝑼𝑻𝑪\+2/.test(audinoSpawn), "Audino place+utc: " + audinoSpawn);
  assert.ok(!audinoSpawn.includes("座標未提供"), "Audino coord paired");
  assert.ok(!text.includes("對不起來"), "Audino no mismatch note");
  assert.ok(audinoSpawn.endsWith("32.10949,34.89849"),
    "Audino coord last line");
  assert.ok(reply.messages[reply.messages.length - 1].text.includes("#0531"),
    "Audino paired spawn last");
  console.log("Audino Petaẖ Tiqva/HaMerkaz transliteration paired ✓");

  // 同批嚴格反例：座標換到 Jerusalem（城市與區段都對不上）→ 不硬配
  GEO["31.76830,35.21370"] = {
    display_name: "Jerusalem, Jerusalem District, Israel",
    address: {
      city: "Jerusalem", state: "Jerusalem District",
      country: "Israel", country_code: "il",
    },
  };
  reply = await postEvent(
    audinoBatch.replace("32.10949,34.89849", "31.76830,35.21370"),
    "token-audino-jerusalem", "Uaudino2"
  );
  text = reply.messages.map((m) => m.text).join("\n");
  const audinoWrongSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0531")) || "";
  assert.ok(audinoWrongSpawn.includes("座標未提供"),
    "Jerusalem coord not force-paired to Audino: " + text);
  assert.ok(!audinoWrongSpawn.includes("31.76830,35.21370"),
    "wrong coord not in Audino block");
  assert.ok(text.includes("對不起來"), "Audino mismatch note");
  console.log("Audino Jerusalem coord strict reject ✓");

  // 塞爾維亞行政前綴（2026-12-30 Ampharos 例）：原文
  // Filmski Grad, Grad Beograd, Serbia、座標 44.7317,20.43123
  // 反查在 Kneževac／Rakovica（同屬 City of Belgrade），
  // Filmski Grad 正查小框（lat 44.741–44.761）在座標北邊、座標在框外。
  // Grad Beograd 是「市＋地名」行政寫法，須對上反查 county
  // City of Belgrade（grad beograd→beograd→belgrade），
  // 靠郡段對上照配，不靠距離、不用邊境例外；顯示照原文。
  GEO["44.73170,20.43123"] = {
    display_name: "Кнежевац, Другог септембра, Kneževac, Rakovica, " +
      "Rakovica Urban Municipality, City of Belgrade, Central Serbia, " +
      "11136, Serbia",
    address: {
      road: "Другог септембра", quarter: "Kneževac", suburb: "Rakovica",
      city: "Rakovica Urban Municipality", county: "City of Belgrade",
      state: "Central Serbia", postcode: "11136",
      country: "Serbia", country_code: "rs",
    },
  };
  SEARCH.push(["Filmski Grad", [{
    lat: "44.7510004", lon: "20.4322005",
    display_name: "Filmski grad, Cerak, Belgrade (Čukarica), " +
      "Cukarica Urban Municipality, City of Belgrade, Central Serbia, " +
      "11135, Serbia",
    boundingbox: ["44.7410004", "44.7610004", "20.4222005", "20.4422005"],
    name: "Filmski grad",
    address: { suburb: "Filmski grad", city: "Belgrade",
      county: "City of Belgrade", state: "Central Serbia",
      country: "Serbia", country_code: "rs" },
  }]]);
  const ampharosBelgrade =
    "### Ampharos\n" +
    "🇷🇸 Filmski Grad, Grad Beograd, Serbia\n" +
    "44.7317,20.43123";
  reply = await postEvent(ampharosBelgrade, "token-ampharos-beograd",
    "Uampharos");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Ampharos Filmski Grad ---\n" + text);
  assert.ok(text.includes("#0181 電龍"), "Ampharos zh: " + text);
  assert.ok(/🇷🇸 Filmski Grad, Grad Beograd\n\d\d:\d\d𝑳𝑻  𝑼𝑻𝑪\+[12]/.test(text), "Ampharos place+utc: " + text);
  assert.ok(!text.includes("座標未提供"), "Ampharos coord paired");
  assert.ok(!text.includes("對不起來"), "Ampharos no mismatch note");
  assert.ok(reply.messages[0].text.endsWith("44.73170,20.43123"),
    "Ampharos coord last line, 5dp padded");
  console.log("Ampharos Filmski Grad/Grad Beograd paired ✓");

  // 同原文嚴格反例：座標換到 Novi Sad（同國、City of Novi Sad，
  // 段全對不上且在 Filmski Grad 正查框外）→ 不硬配
  GEO["45.26710,19.83350"] = {
    display_name: "Novi Sad, City of Novi Sad, South Bačka District, " +
      "Vojvodina, Serbia",
    address: {
      city: "Novi Sad", county: "City of Novi Sad",
      state: "Vojvodina", country: "Serbia", country_code: "rs",
    },
  };
  reply = await postEvent(
    ampharosBelgrade.replace("44.7317,20.43123", "45.2671,19.8335"),
    "token-ampharos-novi-sad", "Uampharos2"
  );
  text = reply.messages.map((m) => m.text).join("\n");
  const ampharosWrongSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0181")) || "";
  assert.ok(ampharosWrongSpawn.includes("座標未提供"),
    "Novi Sad coord not force-paired to Ampharos: " + text);
  assert.ok(!ampharosWrongSpawn.includes("45.26710,19.83350"),
    "wrong coord not in Ampharos block");
  assert.ok(text.includes("對不起來"), "Ampharos mismatch note");
  console.log("Ampharos Novi Sad coord strict reject ✓");

  // 南斯拉夫行政前綴同系統寫法＋段尾 Grad 不剝（Novi Grad≠Novi Sad）
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.strictEqual(parser.placeSegNorm("Grad Beograd"), "belgrade");
    assert.strictEqual(parser.placeSegNorm("Grad Sarajevo"), "sarajevo");
    assert.strictEqual(parser.placeSegNorm("Grad Skopje"), "skopje");
    assert.strictEqual(parser.placeSegNorm("Glavni grad Podgorica"),
      "podgorica");
    assert.strictEqual(parser.placeSegNorm("Mestna občina Ljubljana"),
      "ljubljana");
    assert.strictEqual(parser.placeSegNorm("Gradska opština Rakovica"),
      "rakovica");
    assert.strictEqual(parser.placeSegNorm("Filmski Grad"), "filmski grad");
    assert.ok(!parser.placeSegMatch("Novi Grad", "Novi Sad"),
      "trailing Grad is part of the name, Novi Grad must not match Novi Sad");
    console.log("South Slavic Grad/Opština admin prefix norm ✓");
  }

  // 英國村＋鎮父段框（2026-12-30 Dragonair 例）：原文
  // Lees, Oldham, United Kingdom、座標 53.51236,-2.08325
  // 反查在 Lincoln Close, Hurst Cross, Ashton-under-Lyne, Tameside,
  // Greater Manchester，Lees／Oldham 一段都對不上，且在 Lees 村
  // 節點小框（lat 53.518–53.558）南邊外側；只寫 Oldham 時座標
  // 本來就在 Oldham 鎮框內。組合正查確認 Lees 上層是 Oldham、
  // 父段 Oldham 鎮級小框包含座標、兩邊共享上層 Greater
  // Manchester → 照配（### 格式、非 Pokedex100 邊境例外），
  // 顯示照原文 Lees, Oldham。
  GEO["53.51236,-2.08325"] = {
    display_name: "Lincoln Close, Hurst Cross, Ashton-under-Lyne, " +
      "Tameside, Greater Manchester, England, OL6 8BS, United Kingdom",
    address: {
      road: "Lincoln Close", suburb: "Hurst Cross",
      town: "Ashton-under-Lyne", city: "Tameside",
      state_district: "Greater Manchester", state: "England",
      postcode: "OL6 8BS", country: "United Kingdom",
      country_code: "gb",
    },
  };
  SEARCH.push(["Lees", [{
    lat: "53.5382578", lon: "-2.0733461",
    display_name: "Lees, Oldham, Greater Manchester, England, " +
      "OL4 3BN, United Kingdom",
    boundingbox: ["53.5182578", "53.5582578", "-2.0933461", "-2.0533461"],
    name: "Lees", addresstype: "village",
    address: { village: "Lees", city: "Oldham",
      state_district: "Greater Manchester", state: "England",
      postcode: "OL4 3BN", country: "United Kingdom",
      country_code: "gb" },
  }]]);
  // Oldham 單獨正查（Nominatim 實查形狀）：Metropolitan Borough
  // 大框候選排在 town 小框前面，兩者地名段同分。舊邏輯同分取第一
  // 個 → 選到 borough 大框（lat 跨 0.133°、lon 跨 0.276°，超過父段
  // 救回的鎮級小框上限）→ Lees 座標被拒。必須偏好 town 小框。
  // borough 範圍取 Oldham Council 公布 extent
  // （lat 53.491139–53.624244、lon -2.185922–-1.909621）。
  SEARCH.push(["Oldham", [{
    lat: "53.5443", lon: "-2.1192",
    display_name: "Metropolitan Borough of Oldham, " +
      "Greater Manchester, England, United Kingdom",
    boundingbox: ["53.491139", "53.624244", "-2.185922", "-1.909621"],
    name: "Metropolitan Borough of Oldham", addresstype: "borough",
    address: { borough: "Oldham",
      state_district: "Greater Manchester", state: "England",
      country: "United Kingdom", country_code: "gb" },
  }, {
    lat: "53.5415797", lon: "-2.1147831",
    display_name: "Oldham, Greater Manchester, England, " +
      "OL1 1HE, United Kingdom",
    boundingbox: ["53.5015797", "53.5815797", "-2.1547831", "-2.0747831"],
    name: "Oldham", addresstype: "town",
    address: { town: "Oldham", state_district: "Greater Manchester",
      state: "England", postcode: "OL1 1HE",
      country: "United Kingdom", country_code: "gb" },
  }]]);
  // 舊版 fwd: 快取裡已存的 borough 大框（候選偏好修正前選錯的結果）：
  // 快取版本 bump 後不可再讀到它，否則修好候選排序也救不回來。
  redisStore.set("fwd:GB|Oldham", JSON.stringify({
    lat: 53.5443, lon: -2.1192,
    bbox: [53.491139, 53.624244, -2.185922, -1.909621],
    displayName: "Metropolitan Borough of Oldham, " +
      "Greater Manchester, England, United Kingdom",
    addresstype: "borough", countryCode: "GB",
  }));
  const dragonairLees =
    "### Dragonair\n" +
    "IV100 (A15/D15/S15)\nCP 1000 LV 35\n" +
    "🇬🇧 Lees, Oldham, United Kingdom\n" +
    "53.51236,-2.08325";
  reply = await postEvent(dragonairLees, "token-dragonair-lees", "Ulees");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Dragonair Lees, Oldham ---\n" + text);
  assert.ok(text.includes("#0148 哈克龍"), "Dragonair zh: " + text);
  assert.ok(/🇬🇧 Lees, Oldham\n\d\d:\d\d𝑳𝑻  𝑼𝑻𝑪(\+1)?/.test(text), "Dragonair place+utc: " + text);
  assert.ok(!text.includes("座標未提供"), "Dragonair coord paired");
  assert.ok(!text.includes("對不起來"), "Dragonair no mismatch note");
  assert.ok(reply.messages[0].text.endsWith("53.51236,-2.08325"),
    "Dragonair coord last line");
  console.log("Dragonair Lees/Oldham parent-town bbox paired ✓");
  // 正查結果寫入新版快取鍵，且選到的是 town 小框不是 borough 大框
  await new Promise((r) => setTimeout(r, 10));
  const fwdOldham = JSON.parse(redisStore.get("fwd3:GB|Oldham") || "null");
  assert.ok(fwdOldham && fwdOldham.addresstype === "town",
    "fwd3 cache holds Oldham town, not borough: " +
    JSON.stringify(fwdOldham));

  // 同原文嚴格反例：座標換到 Manchester 市中心（同屬 Greater
  // Manchester、共享上層段，但不在 Oldham 鎮框內）→ 不硬配，
  // 共享郡段本身不放行。
  GEO["53.48080,-2.24260"] = {
    display_name: "Manchester, Greater Manchester, England, " +
      "M2 5DB, United Kingdom",
    address: {
      city: "Manchester", state_district: "Greater Manchester",
      state: "England", postcode: "M2 5DB",
      country: "United Kingdom", country_code: "gb",
    },
  };
  reply = await postEvent(
    dragonairLees.replace("53.51236,-2.08325", "53.48080,-2.24260"),
    "token-dragonair-manchester", "Ulees2"
  );
  const dragonairWrongSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0148")) || "";
  text = reply.messages.map((m) => m.text).join("\n");
  assert.ok(dragonairWrongSpawn.includes("座標未提供"),
    "Manchester coord not force-paired to Dragonair: " + text);
  assert.ok(!dragonairWrongSpawn.includes("53.48080,-2.24260"),
    "wrong coord not in Dragonair block");
  assert.ok(text.includes("對不起來"), "Dragonair Manchester mismatch note");
  console.log("Dragonair Manchester coord strict reject ✓");

  // 多筆不串配：Lees 哈克龍（父段框救回）＋Ashton 皮卡丘
  // （段對上）各配各的座標，救回分數不搶段對上的座標。
  GEO["53.48654,-2.09869"] = {
    display_name: "Ashton-under-Lyne, Tameside, Greater Manchester, " +
      "England, OL6 7TZ, United Kingdom",
    address: {
      town: "Ashton-under-Lyne", city: "Tameside",
      state_district: "Greater Manchester", state: "England",
      postcode: "OL6 7TZ", country: "United Kingdom",
      country_code: "gb",
    },
  };
  reply = await postEvent(
    dragonairLees + "\n" +
    "### Pikachu\nIV100 (A15/D15/S15)\nCP 500 LV 35\n" +
    "🇬🇧 Ashton-under-Lyne, Tameside, United Kingdom\n" +
    "53.48654,-2.09869",
    "token-dragonair-lees-multi", "Ulees3"
  );
  const leesSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0148")) || "";
  const ashtonSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0025")) || "";
  assert.ok(leesSpawn.endsWith("53.51236,-2.08325"),
    "multi Lees keeps own coord: " + leesSpawn);
  assert.ok(ashtonSpawn.endsWith("53.48654,-2.09869"),
    "multi Ashton keeps own coord: " + ashtonSpawn);
  console.log("Dragonair Lees + Ashton multi no cross-pair ✓");

  // 荷蘭省名英文外名（2026-12-31 Blastoise 例）：原文
  // Gorredijk, Friesland, Netherlands、座標 52.97001,6.0695
  // 反查（accept-language=en）為 Oudehorne, Heerenveen, Frisia：
  // Gorredijk 段對不上、座標又在 Gorredijk 鎮框南緣外約 31 公尺，
  // 省段 Friesland（荷蘭文）／Fryslân（弗里斯蘭文）／Frisia
  // （英文外名，Nominatim en 寫法）是同一省 NL-FR，別名表缺
  // frisia 時省段也對不上 → 整筆嚴格拒配。補 frisia→friesland
  // 靠省段對上照配（既有州／省段規則），不靠距離／框外容忍救；
  // East／North Frisia（德國 Ost-/Nordfriesland）與 West
  // Friesland（北荷蘭地區）是不同地區、不可誤配。
  GEO["52.97001,6.06950"] = {
    display_name: "Tweede Compagnonsweg, Oudehorne, Heerenveen, " +
      "Frisia, Netherlands, 8413 RV, Netherlands",
    address: {
      road: "Tweede Compagnonsweg", village: "Oudehorne",
      municipality: "Heerenveen", state: "Frisia",
      "ISO3166-2-lvl4": "NL-FR", region: "Netherlands",
      postcode: "8413 RV", country: "Netherlands", country_code: "nl",
    },
  };
  SEARCH.push(["Gorredijk", [{
    lat: "53.0059606", lon: "6.0641634",
    display_name: "Gorredijk, Opsterland, Frisia, Netherlands",
    boundingbox: ["52.9702911", "53.0174436", "6.0310101", "6.0997221"],
    name: "Gorredijk", addresstype: "town",
    address: { town: "Gorredijk", municipality: "Opsterland",
      state: "Frisia", "ISO3166-2-lvl4": "NL-FR",
      country: "Netherlands", country_code: "nl" },
  }]]);
  SEARCH.push(["Friesland", [{
    lat: "53.0923689", lon: "5.7770430",
    display_name: "Frisia, Netherlands",
    boundingbox: ["52.7648052", "53.5397134", "4.8183758", "6.4276147"],
    name: "Frisia", addresstype: "state",
    address: { state: "Frisia", "ISO3166-2-lvl4": "NL-FR",
      country: "Netherlands", country_code: "nl" },
  }]]);
  const blastoiseGorredijk =
    "### Blastoise\n" +
    "IV100 (A15/D15/S15)\nCP 3000 LV 35\n" +
    "🇳🇱 Gorredijk, Friesland, Netherlands\n" +
    "52.97001,6.0695";
  reply = await postEvent(blastoiseGorredijk, "token-blastoise-gorredijk",
    "Ublastoise");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Blastoise Gorredijk, Friesland ---\n" + text);
  assert.ok(text.includes("#0009 水箭龜"), "Blastoise zh: " + text);
  assert.ok(/🇳🇱 Gorredijk, Friesland\n\d\d:\d\d𝑳𝑻  𝑼𝑻𝑪\+[12]/.test(text), "Blastoise place+utc: " + text);
  assert.ok(!text.includes("座標未提供"), "Blastoise coord paired");
  assert.ok(!text.includes("對不起來"), "Blastoise no mismatch note");
  assert.ok(reply.messages[0].text.endsWith("52.97001,6.06950"),
    "Blastoise coord last line, 5dp padded");
  console.log("Blastoise Gorredijk/Friesland=Frisia paired ✓");
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.strictEqual(parser.placeSegNorm("Frisia"), "friesland");
    assert.ok(parser.placeSegMatch("Friesland", "Frisia"));
    assert.ok(parser.placeSegMatch("Fryslân", "Frisia"));
    assert.ok(!parser.placeSegMatch("Friesland", "East Frisia"),
      "East Frisia is Germany, must not match Friesland province");
    assert.ok(!parser.placeSegMatch("Friesland", "North Frisia"),
      "North Frisia is Germany, must not match Friesland province");
    assert.ok(!parser.placeSegMatch("Friesland", "West Friesland"),
      "West Friesland is North Holland region, must not match");
    console.log("Frisia=Friesland alias, East/North/West guards ✓");
  }
  // 同原文嚴格反例：座標換到隔壁 Groningen 省（同國、省段也
  // 對不上、Gorredijk 鎮框外）→ 不硬配，省段別名不放行異省座標。
  GEO["53.21940,6.56650"] = {
    display_name: "Groningen, Groningen, Netherlands",
    address: {
      city: "Groningen", state: "Groningen",
      "ISO3166-2-lvl4": "NL-GR",
      country: "Netherlands", country_code: "nl",
    },
  };
  reply = await postEvent(
    blastoiseGorredijk.replace("52.97001,6.0695", "53.2194,6.5665"),
    "token-blastoise-groningen", "Ublastoise2"
  );
  text = reply.messages.map((m) => m.text).join("\n");
  const blastoiseWrongSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0009")) || "";
  assert.ok(blastoiseWrongSpawn.includes("座標未提供"),
    "Groningen coord not force-paired to Blastoise: " + text);
  assert.ok(!blastoiseWrongSpawn.includes("53.21940,6.56650"),
    "wrong coord not in Blastoise block");
  assert.ok(text.includes("對不起來"), "Blastoise mismatch note");
  console.log("Blastoise Groningen coord strict reject ✓");

  // 美國 CDP statistical 真邊界（2026-12-31 三隻例）：Totodile
  // Bonate Sotto（義大利）、Swablu Lancaster（PA）、Rookidee
  // Piney Green（NC）座標 34.78428,-77.35824 被 LINE 拒配。
  // 反查為 Country Club Road, Humphrey, Pumpkin Center, Onslow
  // County, North Carolina，Piney Green 段對不上；正查第一候選
  // statistical（Census CDP 真邊界，lat 34.7126670–34.7898920、
  // lon -77.3636050–-77.2742840）包住座標，第二候選 town 只是
  // 節點合成小框（lat 上限 34.7559959）包不住。statistical 未列
  // 候選層級（tier=5）時輸給 town → 框外嚴格拒配。修法只把
  // statistical 提升到與 city/town 同級、同分維持 Nominatim
  // 原順序取真邊界，不靠距離、不放寬段比對；Redis 正查快取
  // 同步 bump fwd3，舊 fwd2 存的 town 小框不再讀。
  GEO["45.66678,9.56139"] = {
    display_name: "Bonate Sotto, Bergamo, Lombardy, 24040, Italy",
    address: {
      village: "Bonate Sotto", county: "Bergamo", region: "Lombardy",
      country: "Italy", country_code: "it",
    },
  };
  GEO["40.03800,-76.30567"] = {
    display_name: "Lancaster, Lancaster County, Pennsylvania, " +
      "17575, United States",
    address: {
      city: "Lancaster", county: "Lancaster County",
      state: "Pennsylvania", "ISO3166-2-lvl4": "US-PA",
      country: "United States", country_code: "us",
    },
  };
  GEO["34.78428,-77.35824"] = {
    display_name: "Country Club Road, Humphrey, Pumpkin Center, " +
      "Onslow County, North Carolina, 28546, United States",
    address: {
      road: "Country Club Road", hamlet: "Humphrey",
      village: "Pumpkin Center", county: "Onslow County",
      state: "North Carolina", "ISO3166-2-lvl4": "US-NC",
      postcode: "28546", country: "United States", country_code: "us",
    },
  };
  SEARCH.push(["Piney Green", [
    {
      lat: "34.7515717", lon: "-77.3193772",
      display_name: "Piney Green, Pumpkin Center, Onslow County, " +
        "North Carolina, 28544, United States",
      boundingbox: ["34.7126670", "34.7898920",
        "-77.3636050", "-77.2742840"],
      name: "Piney Green", addresstype: "statistical",
      type: "statistical",
      address: { statistical: "Piney Green", village: "Pumpkin Center",
        county: "Onslow County", state: "North Carolina",
        "ISO3166-2-lvl4": "US-NC", postcode: "28544",
        country: "United States", country_code: "us" },
    },
    {
      lat: "34.7159959", lon: "-77.3202363",
      display_name: "Piney Green, Jacksonville, Onslow County, " +
        "North Carolina, 28544, United States",
      boundingbox: ["34.6759959", "34.7559959",
        "-77.3602363", "-77.2802363"],
      name: "Piney Green", addresstype: "town", type: "town",
      address: { town: "Piney Green", city: "Jacksonville",
        county: "Onslow County", state: "North Carolina",
        "ISO3166-2-lvl4": "US-NC", postcode: "28544",
        country: "United States", country_code: "us" },
    },
    {
      lat: "35.0934033", lon: "-78.4778620",
      display_name: "Piney Green, Sampson County, North Carolina, " +
        "United States",
      boundingbox: ["35.0734033", "35.1134033",
        "-78.4978620", "-78.4578620"],
      name: "Piney Green", addresstype: "hamlet", type: "hamlet",
      address: { hamlet: "Piney Green", county: "Sampson County",
        state: "North Carolina", "ISO3166-2-lvl4": "US-NC",
        country: "United States", country_code: "us" },
    },
  ]]);
  // 舊版 fwd2 快取裡已存的 town 合成小框（候選修正前選錯的結果）：
  // bump fwd3 後不可再讀，否則重貼還是被小框拒配。
  redisStore.set("fwd2:US|Piney Green", JSON.stringify({
    lat: 34.7159959, lon: -77.3202363,
    bbox: [34.6759959, 34.7559959, -77.3602363, -77.2802363],
    displayName: "Piney Green, Jacksonville, Onslow County, " +
      "North Carolina, 28544, United States",
    addresstype: "town", countryCode: "US",
  }));
  const threeSpawnsPiney =
    ":flag_it: ***Totodile*** 💯 IV100 (A15/D15/S15) CP 500 LV 20 " +
    "DSP in 10m - Bonate Sotto, Italy\n45.66678,9.56139\n" +
    ":flag_us: ***Swablu*** 💯 IV100 (A15/D15/S15) CP 500 LV 20 " +
    "DSP in 10m - Lancaster, United States\n40.03800,-76.30567\n" +
    ":flag_us: ***Rookidee*** 💯 IV100 (A15/D15/S15) CP 500 LV 20 " +
    "DSP in 10m - Piney Green, United States\n34.78428,-77.35824";
  reply = await postEvent(threeSpawnsPiney, "token-piney-green",
    "Upiney");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Totodile/Swablu/Rookidee Piney Green ---\n" + text);
  assert.ok(!text.includes("座標未提供"),
    "all three paired, none missing: " + text);
  assert.ok(!text.includes("對不起來"),
    "no mismatch note: " + text);
  const totodileSpawn = reply.messages.map((m) => m.text)
    .find((t) => t.includes("#0158")) || "";
  const swabluSpawn = reply.messages.map((m) => m.text)
    .find((t) => t.includes("#0333")) || "";
  const rookideeSpawn = reply.messages.map((m) => m.text)
    .find((t) => t.includes("#0821")) || "";
  assert.ok(totodileSpawn.includes("🇮🇹 Bonate Sotto") &&
    totodileSpawn.endsWith("45.66678,9.56139"),
    "Totodile keeps Bonate Sotto coord: " + totodileSpawn);
  assert.ok(swabluSpawn.includes("🇺🇸 Lancaster") &&
    swabluSpawn.endsWith("40.03800,-76.30567"),
    "Swablu keeps Lancaster coord: " + swabluSpawn);
  assert.ok(rookideeSpawn.includes("🇺🇸 Piney Green") &&
    rookideeSpawn.endsWith("34.78428,-77.35824"),
    "Rookidee paired inside statistical bbox: " + rookideeSpawn);
  const fwdPiney = JSON.parse(
    redisStore.get("fwd3:US|Piney Green") || "null");
  assert.ok(fwdPiney && fwdPiney.addresstype === "statistical",
    "fwd3 cache holds statistical boundary, not town node: " +
    JSON.stringify(fwdPiney));
  console.log("Rookidee Piney Green statistical bbox paired ✓");
  // 嚴格反例：同原文座標換到同郡 Jacksonville 市中心（statistical
  // 框西緣外、段也對不上）→ 不硬配，CDP 真邊界不放行框外座標。
  GEO["34.75167,-77.43024"] = {
    display_name: "Jacksonville, Onslow County, North Carolina, " +
      "28540, United States",
    address: {
      city: "Jacksonville", county: "Onslow County",
      state: "North Carolina", "ISO3166-2-lvl4": "US-NC",
      country: "United States", country_code: "us",
    },
  };
  reply = await postEvent(
    "### Rookidee\nIV100 (A15/D15/S15)\nCP 500 LV 20\n" +
    "🇺🇸 Piney Green, United States\n34.75167,-77.43024",
    "token-piney-jacksonville", "Upiney2"
  );
  text = reply.messages.map((m) => m.text).join("\n");
  const rookideeWrongSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0821")) || "";
  assert.ok(rookideeWrongSpawn.includes("座標未提供"),
    "Jacksonville coord not force-paired to Rookidee: " + text);
  assert.ok(!rookideeWrongSpawn.includes("34.75167,-77.43024"),
    "wrong coord not in Rookidee block");
  assert.ok(text.includes("對不起來"), "Rookidee mismatch note");
  console.log("Rookidee Jacksonville coord strict reject ✓");

  // 英格蘭 unitary 禮儀郡（2026-12-31 Mesprit 例）：原文
  // Water Eaton, Milton Keynes, United Kingdom、座標
  // 51.95202,-0.6987。反查在 Great Brickhill, Buckinghamshire，
  // Water Eaton／Milton Keynes 一段都對不上；組合正查 display
  // 為 Water Eaton, …, Milton Keynes, City of Milton Keynes
  // （county 欄是 unitary 本身、禮儀郡 Buckinghamshire 不出現），
  // 座標在 Water Eaton 合成小框（lat 51.9688–52.0088）與
  // Milton Keynes 城市框（lat 51.9699–52.1026，跨度
  // 0.133°×0.223° 超過父段小框上限）南緣外約 1.9 公里，
  // 父段框包含＋共享上層段都救不回。禮儀郡路徑：組合 display
  // 確認小地名在 City of Milton Keynes 下、反查 county 正是其
  // 禮儀郡 Buckinghamshire、座標貼著兩框邊緣 → 照配（### 格式、
  // 非 Pokedex100 邊境例外），顯示照原文 Water Eaton, Milton Keynes。
  GEO["51.95202,-0.69870"] = {
    display_name: "Three Locks Golf Club, Ivy Lane, Bragenham, " +
      "Great Brickhill, Buckinghamshire, England, MK17 9BH, " +
      "United Kingdom",
    address: {
      road: "Ivy Lane", suburb: "Great Brickhill",
      hamlet: "Bragenham", county: "Buckinghamshire",
      state: "England", postcode: "MK17 9BH",
      country: "United Kingdom", country_code: "gb",
    },
  };
  SEARCH.push(["Water Eaton", [{
    lat: "51.988816", lon: "-0.7218508",
    display_name: "Water Eaton, Bletchley and Fenny Stratford, " +
      "Fenny Stratford, Milton Keynes, City of Milton Keynes, " +
      "England, MK2 3RP, United Kingdom",
    boundingbox: ["51.968816", "52.008816", "-0.7418508", "-0.7018508"],
    name: "Water Eaton", addresstype: "suburb",
    address: { suburb: "Water Eaton", town: "Fenny Stratford",
      city: "Milton Keynes", county: "City of Milton Keynes",
      state: "England", postcode: "MK2 3RP",
      country: "United Kingdom", country_code: "gb" },
  }]]);
  SEARCH.push(["Milton Keynes", [{
    lat: "52.0406502", lon: "-0.7594092",
    display_name: "Milton Keynes, City of Milton Keynes, England, " +
      "United Kingdom",
    boundingbox: ["51.969853", "52.1025671", "-0.8630339", "-0.6402005"],
    name: "Milton Keynes", addresstype: "city",
    address: { city: "Milton Keynes", county: "City of Milton Keynes",
      state: "England", country: "United Kingdom",
      country_code: "gb" },
  }]]);
  const mespritWaterEaton =
    "### Mesprit\n" +
    "IV100 (A15/D15/S15)\nCP 1000 LV 35\n" +
    "🇬🇧 Water Eaton, Milton Keynes, United Kingdom\n" +
    "51.95202,-0.6987";
  reply = await postEvent(mespritWaterEaton, "token-mesprit-water-eaton",
    "Umesprit");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Mesprit Water Eaton, Milton Keynes ---\n" + text);
  assert.ok(text.includes("#0481 艾姆利多"), "Mesprit zh: " + text);
  assert.ok(/🇬🇧 Water Eaton, Milton Keynes\n\d\d:\d\d𝑳𝑻  𝑼𝑻𝑪(\+1)?/.test(text), "Mesprit place+utc: " + text);
  assert.ok(!text.includes("座標未提供"), "Mesprit coord paired");
  assert.ok(!text.includes("對不起來"), "Mesprit no mismatch note");
  assert.ok(reply.messages[0].text.endsWith("51.95202,-0.69870"),
    "Mesprit coord last line, 5dp padded");
  console.log("Mesprit Water Eaton/Milton Keynes ceremonial-county paired ✓");
  // 同原文嚴格反例一：座標換到同禮儀郡 Buckinghamshire 的
  // Aylesbury（貼不著 Water Eaton／Milton Keynes 框緣）→ 不硬配，
  // 禮儀郡段本身不放行同郡遠地座標。
  GEO["51.81560,-0.80840"] = {
    display_name: "Aylesbury, Buckinghamshire, England, United Kingdom",
    address: {
      town: "Aylesbury", county: "Buckinghamshire", state: "England",
      country: "United Kingdom", country_code: "gb",
    },
  };
  reply = await postEvent(
    mespritWaterEaton.replace("51.95202,-0.6987", "51.8156,-0.8084"),
    "token-mesprit-aylesbury", "Umesprit2"
  );
  text = reply.messages.map((m) => m.text).join("\n");
  const mespritWrongSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0481")) || "";
  assert.ok(mespritWrongSpawn.includes("座標未提供"),
    "Aylesbury coord not force-paired to Mesprit: " + text);
  assert.ok(!mespritWrongSpawn.includes("51.81560,-0.80840"),
    "wrong coord not in Mesprit block");
  assert.ok(text.includes("對不起來"), "Mesprit Aylesbury mismatch note");
  console.log("Mesprit Aylesbury same-county strict reject ✓");
  // 同原文嚴格反例二：座標同樣貼著框緣、但反查 county 是鄰郡
  // Northamptonshire（不是 Milton Keynes 的禮儀郡）→ 不硬配，
  // 貼框緣本身不放行。
  GEO["51.95500,-0.69500"] = {
    display_name: "Farthinghoe, Northamptonshire, England, United Kingdom",
    address: {
      village: "Farthinghoe", county: "Northamptonshire",
      state: "England", country: "United Kingdom", country_code: "gb",
    },
  };
  reply = await postEvent(
    mespritWaterEaton.replace("51.95202,-0.6987", "51.955,-0.695"),
    "token-mesprit-northants", "Umesprit3"
  );
  text = reply.messages.map((m) => m.text).join("\n");
  const mespritWrongSpawn2 = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0481")) || "";
  assert.ok(mespritWrongSpawn2.includes("座標未提供"),
    "Northamptonshire coord not force-paired to Mesprit: " + text);
  assert.ok(text.includes("對不起來"), "Mesprit Northants mismatch note");
  console.log("Mesprit neighbouring-county strict reject ✓");
  // 多筆不串配：Mesprit（禮儀郡救回）＋London 皮卡丘（段對上）
  // 各配各的座標，救回分數不搶段對上的座標。
  reply = await postEvent(
    mespritWaterEaton + "\n" +
    "### Pikachu\nIV100 (A15/D15/S15)\nCP 500 LV 35\n" +
    "🇬🇧 London, United Kingdom\n" +
    "51.5074,-0.1278",
    "token-mesprit-multi", "Umesprit4"
  );
  const mespritSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0481")) || "";
  const londonSpawn = reply.messages
    .map((m) => m.text).find((t) => t.includes("#0025")) || "";
  assert.ok(mespritSpawn.endsWith("51.95202,-0.69870"),
    "multi Mesprit keeps own coord: " + mespritSpawn);
  assert.ok(londonSpawn.endsWith("51.50740,-0.12780"),
    "multi London keeps own coord: " + londonSpawn);
  console.log("Mesprit Water Eaton + London multi no cross-pair ✓");

  // 小地名貼框緣（2027-01-02 Treecko 四隻例）：Matsubushi 實際在
  // Saitama、鄰 Chiba，原文寫 Matsubushi, Chiba；座標
  // 35.97003,139.81958 在 Matsubushi 北界（bbox 緯度上限
  // 35.968933）外約 0.0011°、反查鄰市 Kasukabe, Saitama，
  // Matsubushi／Chiba 一段都對不上。另一組座標在韓國釜山。
  // 期望：只有 Matsubushi 配到日本座標，其餘三隻未配、釜山座標
  // 列提醒，警告在最上、配到的在最後。
  GEO["35.15302,129.12798"] = {
    display_name: "Busan, South Korea",
    address: { city: "Busan", state: "Busan",
      country: "South Korea", country_code: "kr" },
  };
  GEO["35.97003,139.81958"] = {
    display_name: "Kasukabe, Saitama, Japan",
    address: { city: "Kasukabe", state: "Saitama",
      country: "Japan", country_code: "jp" },
  };
  SEARCH.push(["Shimogamo", [{
    lat: "34.7", lon: "133.9",
    display_name: "Shimogamo, Okayama, Japan",
    boundingbox: ["34.6", "34.8", "133.8", "134.0"],
    name: "Shimogamo", addresstype: "suburb",
    address: { suburb: "Shimogamo", state: "Okayama",
      country: "Japan", country_code: "jp" },
  }]]);
  SEARCH.push(["Suga-inadazutsumi", [{
    lat: "35.7", lon: "139.7",
    display_name: "Suga-inadazutsumi, Tokyo, Japan",
    boundingbox: ["35.6", "35.8", "139.6", "139.8"],
    name: "Suga-inadazutsumi", addresstype: "suburb",
    address: { suburb: "Suga-inadazutsumi", state: "Tokyo",
      country: "Japan", country_code: "jp" },
  }]]);
  SEARCH.push(["Ōsaki", [{
    lat: "38.57", lon: "140.95",
    display_name: "Ōsaki, Miyagi, Japan",
    boundingbox: ["38.4", "38.7", "140.8", "141.1"],
    name: "Ōsaki", addresstype: "city",
    address: { city: "Ōsaki", state: "Miyagi",
      country: "Japan", country_code: "jp" },
  }]]);
  SEARCH.push(["Matsubushi", [{
    lat: "35.93641", lon: "139.82555",
    display_name: "Matsubushi, Kitakatsushika District, Saitama, Japan",
    boundingbox: ["35.906132", "35.968933", "139.802505", "139.849396"],
    name: "Matsubushi", addresstype: "town",
    address: { town: "Matsubushi", county: "Kitakatsushika District",
      state: "Saitama", country: "Japan", country_code: "jp" },
  }]]);
  const treeckoMatsubushi =
    "### Treecko <:malesign:1516318602201141329>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 2 · <:power:1516295294944280777> 46 · 📏 XXS\n" +
    "<:moveset:1516296788250988604> Pound / Grass Knot\n" +
    "Despawns <t:1798868714:R> (<t:1798868714:t>) ⚠️\n" +
    "🇯🇵 Shimogamo, Okayama, Japan\n" +
    "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 32 · <:power:1516295294944280777> 932 · 📏 XXL\n" +
    "<:moveset:1516296788250988604> Bullet Seed / Energy Ball\n" +
    "Despawns <t:1798868147:R> (<t:1798868147:t>)\n" +
    "🇯🇵 Suga-inadazutsumi, Tokyo, Japan\n" +
    "-# use </setup:1529535212516540512> to update filter\n" +
    "35.15302,129.12798\n\n" +
    "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 25 · <:power:1516295294944280777> 752 · 📏 XXS\n" +
    "<:moveset:1516296788250988604> Pound / Aerial Ace\n" +
    "Despawns <t:1798868892:R> (<t:1798868892:t>)\n" +
    "🇯🇵 Matsubushi, Chiba, Japan\n" +
    "### Treecko <:malesign:1516318602201141329>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 13 · <:power:1516295294944280777> 391 · 📏 XXS\n" +
    "<:moveset:1516296788250988604> Pound / Aerial Ace\n" +
    "Despawns <t:1798868011:R> (<t:1798868011:t>)\n" +
    "🇯🇵 Ōsaki, Miyagi, Japan\n" +
    "-# use </setup:1529535212516540512> to update filter\n" +
    "35.97003,139.81958";
  reply = await postEvent(treeckoMatsubushi,
    "token-treecko-matsubushi", "Umatsubushi");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Treecko Matsubushi, Chiba ---\n" + text);
  assert.strictEqual(reply.messages.length, 5,
    "warning + 4 spawns: " + text);
  assert.ok(reply.messages[0].text.includes("35.15302,129.12798") &&
    reply.messages[0].text.includes("對不起來"),
    "Busan coord warned first: " + text);
  assert.ok(!reply.messages[0].text.includes("35.97003,139.81958"),
    "paired coord not warned: " + text);
  const matsubushiSpawn = reply.messages[reply.messages.length - 1].text;
  assert.ok(matsubushiSpawn.includes("🇯🇵 Matsubushi, Chiba"),
    "Matsubushi place+utc last: " + text);
  assert.ok(matsubushiSpawn.endsWith("35.97003,139.81958"),
    "Matsubushi coord paired: " + text);
  for (const place of ["Shimogamo, Okayama",
       "Suga-inadazutsumi, Tokyo", "Ōsaki, Miyagi"]) {
    const spawn = reply.messages.map((m) => m.text)
      .find((t) => t.includes(place)) || "";
    assert.ok(spawn.includes("座標未提供"),
      place + " stays unpaired: " + text);
  }
  console.log("Treecko Matsubushi/Chiba edge paired, Busan rejected ✓");
  // 嚴格反例：日本座標再往北移、貼不著 Matsubushi 框緣
  // （框外約 0.016°）→ 四隻全不配，兩組座標都列提醒。
  GEO["35.98503,139.81958"] = GEO["35.97003,139.81958"];
  reply = await postEvent(
    treeckoMatsubushi.replace("35.97003,139.81958",
      "35.98503,139.81958"),
    "token-treecko-matsubushi-far", "Umatsubushi2");
  text = reply.messages.map((m) => m.text).join("\n");
  const matsubushiFarSpawn = reply.messages.map((m) => m.text)
    .find((t) => t.includes("Matsubushi, Chiba")) || "";
  assert.ok(matsubushiFarSpawn.includes("座標未提供"),
    "far Kasukabe coord not force-paired: " + text);
  assert.ok(reply.messages[0].text.includes("35.98503,139.81958"),
    "far coord warned: " + text);
  console.log("Treecko Matsubushi far coord strict reject ✓");
  // 組合正查只回父段 Chiba 時，改查小地名 Matsubushi 本身照配；
  // 反查上層段改成 Tokyo（與正查 Saitama 對不上）照拒。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const geoOf = (city, state) => ({
      countryCode: "JP", country: "Japan", city, state,
      displayName: city + ", " + state + ", Japan",
      hierarchy: [{ name: city, rank: 3, kind: "city" },
        { name: state, rank: 6, kind: "state" }],
      names: [{ name: city, kind: "city", weight: 20000 },
        { name: state, kind: "state", weight: 5000 }],
    });
    const townPoint = {
      lat: 35.93641, lon: 139.82555,
      bbox: [35.906132, 35.968933, 139.802505, 139.849396],
      displayName: "Matsubushi, Kitakatsushika District, Saitama, Japan",
      addresstype: "town", countryCode: "JP",
    };
    const runCase = async (reverseState) => {
      // 反查記憶體快取以座標為鍵：反例換一組仍貼框緣的座標，
      // 免得吃到上一案 Kasukabe, Saitama 的快取 geo
      const input = reverseState === "Saitama" ? treeckoMatsubushi
        : treeckoMatsubushi.replace("35.97003,139.81958",
            "35.97013,139.81958");
      const parsed = parser.parseAll(input,
        Date.UTC(2027, 0, 2, 4, 34, 57));
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords, {
          reverseGeocode: async (co) => co.lon < 130
            ? { countryCode: "KR", country: "South Korea",
                city: "Busan", state: "Busan",
                displayName: "Busan, South Korea",
                hierarchy: [{ name: "Busan", rank: 3, kind: "city" }],
                names: [{ name: "Busan", kind: "city", weight: 20000 }] }
            : geoOf("Kasukabe", reverseState),
          forwardGeocode: async (q) => {
            if (q === "Matsubushi") return townPoint;
            if (q === "Matsubushi, Chiba") return {
              lat: 35.6, lon: 140.1,
              bbox: [35.45, 35.75, 140.0, 140.3],
              displayName: "Chiba, Chiba, Japan",
              addresstype: "city", countryCode: "JP",
            };
            return null;
          },
        });
      return { parsed, mismatched };
    };
    const okCase = await runCase("Saitama");
    assert.ok(okCase.parsed.spawns[2].coord &&
      parser.formatCoord(okCase.parsed.spawns[2].coord) ===
        "35.97003,139.81958",
      "locality-only forward fallback pairs Matsubushi");
    assert.deepStrictEqual(
      okCase.mismatched.map((c) => parser.formatCoord(c)),
      ["35.15302,129.12798"], "only Busan mismatched");
    const badCase = await runCase("Tokyo");
    assert.ok(!badCase.parsed.spawns[2].coord,
      "upper segment mismatch stays unpaired");
    console.log("Matsubushi locality fallback + upper-segment guard ✓");
  }

  // Dubay 轉寫（2027-01-02 Treecko 兩隻例）：原文 Umm Al Sheif,
  // Dubay，座標在杜拜但反查小地名不同、城市寫 Dubai；dubay 須
  // 對上 dubai 才配得到。Valencia, California 不可被同一座標配走，
  // 未配在前、配到的在最後。遠的 UAE 座標（Abu Dhabi）照拒。
  GEO["25.10792,55.21060"] = {
    display_name: "Al Safa, Dubai, United Arab Emirates",
    address: { suburb: "Al Safa", city: "Dubai", state: "Dubai",
      country: "United Arab Emirates", country_code: "ae" },
  };
  GEO["24.45390,54.37730"] = {
    display_name: "Abu Dhabi, United Arab Emirates",
    address: { city: "Abu Dhabi", state: "Abu Dhabi",
      country: "United Arab Emirates", country_code: "ae" },
  };
  const treeckoDubay =
    "### Treecko <:malesign:1516318602201141329>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 30 · <:power:1516295294944280777> 902\n" +
    "<:moveset:1516296788250988604> Bullet Seed / Grass Knot\n" +
    "Despawns <t:1798891047:R> (<t:1798891047:t>)\n" +
    "🇺🇸 Valencia, California, United States\n" +
    "### Treecko <:malesign:1516318602201141329>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 30 · <:power:1516295294944280777> 902\n" +
    "<:moveset:1516296788250988604> Pound / Aerial Ace\n" +
    "Despawns <t:1798890611:R> (<t:1798890611:t>)\n" +
    "🇦🇪 Umm Al Sheif, Dubay, United Arab Emirates\n" +
    "-# use </setup:1529535212516540512> to update filter\n" +
    "25.10792,55.2106";
  reply = await postEvent(treeckoDubay,
    "token-treecko-dubay", "Udubay");
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Treecko Valencia + Umm Al Sheif, Dubay ---\n" + text);
  assert.strictEqual(reply.messages.length, 2,
    "no warning, 2 spawns: " + text);
  assert.ok(reply.messages[0].text.includes("🇺🇸 Valencia, California") &&
    reply.messages[0].text.includes("座標未提供"),
    "Valencia unpaired first: " + text);
  assert.ok(reply.messages[1].text.includes(
      "🇦🇪 Umm Al Sheif, Dubay") &&
    reply.messages[1].text.endsWith("25.10792,55.21060"),
    "Dubay paired last: " + text);
  console.log("Treecko Dubay alias paired, Valencia unpaired ✓");
  reply = await postEvent(
    treeckoDubay.replace("25.10792,55.2106", "24.4539,54.3773"),
    "token-treecko-dubay-far", "Udubay2");
  text = reply.messages.map((m) => m.text).join("\n");
  const dubayFarSpawn = reply.messages.map((m) => m.text)
    .find((t) => t.includes("Umm Al Sheif, Dubay")) || "";
  assert.ok(dubayFarSpawn.includes("座標未提供"),
    "Abu Dhabi coord not force-paired to Dubay: " + text);
  assert.ok(reply.messages[0].text.includes("24.45390,54.37730"),
    "far UAE coord warned first: " + text);
  console.log("Treecko Dubay far UAE coord strict reject ✓");

  // ### Discord 自訂表情三隻（2027-01-02 使用者例，貼第二隻沒反應）：
  // Düzce, Turkey／Riyadh, Ar Riyad, Saudi Arabia／Ílion, Attiki,
  // Greece，尾座標 38.47787,27.0812 在 İzmir（土耳其），跟三隻
  // 地名段全對不上（同國 Düzce 也不可硬配）→ 警告在最上列座標、
  // 三隻全「座標未提供」照原文順序、剩餘分鐘照 epoch 算。
  // 貼第二隻（bot2 簽名／token）也要有輸出，不可靜默沒回。
  GEO["38.47787,27.08120"] = {
    display_name: "Konak, İzmir, Aegean Region, Türkiye",
    address: { suburb: "Konak", city: "İzmir", state: "İzmir",
      region: "Aegean Region", country: "Türkiye", country_code: "tr" },
  };
  SEARCH.push(["Düzce", [{
    lat: "40.8438", lon: "31.1565",
    display_name: "Düzce, Düzce Province, Türkiye",
    boundingbox: ["40.75", "40.95", "31.05", "31.30"],
    name: "Düzce", addresstype: "city",
    address: { city: "Düzce", state: "Düzce Province",
      country: "Türkiye", country_code: "tr" },
  }]]);
  SEARCH.push(["Riyadh", [{
    lat: "24.7136", lon: "46.6753",
    display_name: "Riyadh, Riyadh Province, Saudi Arabia",
    boundingbox: ["24.45", "24.95", "46.45", "46.95"],
    name: "Riyadh", addresstype: "city",
    address: { city: "Riyadh", state: "Riyadh Province",
      country: "Saudi Arabia", country_code: "sa" },
  }]]);
  SEARCH.push(["Ílion", [{
    lat: "38.0333", lon: "23.7000",
    display_name: "Ílion, Attica, Greece",
    boundingbox: ["38.00", "38.06", "23.67", "23.73"],
    name: "Ílion", addresstype: "city",
    address: { city: "Ílion", state: "Attica",
      country: "Greece", country_code: "gr" },
  }]]);
  SEARCH.push(["Attiki", [{
    lat: "38.05", lon: "23.85",
    display_name: "Attica, Greece",
    boundingbox: ["37.75", "38.35", "23.35", "24.05"],
    name: "Attica", addresstype: "state",
    address: { state: "Attica", country: "Greece", country_code: "gr" },
  }]]);
  const treeckoHash3 =
    "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 33 · <:power:1516295294944280777> 947\n" +
    "<:moveset:1516296788250988604> Bullet Seed / Aerial Ace\n" +
    "Despawns <t:1798895039:R> (<t:1798895039:t>)\n" +
    "🇹🇷 Düzce, Turkey\n" +
    "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 30 · <:power:1516295294944280777> 902\n" +
    "<:moveset:1516296788250988604> Bullet Seed / Energy Ball\n" +
    "Despawns <t:1798894280:R> (<t:1798894280:t>) ⚠️\n" +
    "🇸🇦 Riyadh, Ar Riyad, Saudi Arabia\n" +
    "### Treecko <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 35 · <:power:1516295294944280777> 977\n" +
    "<:moveset:1516296788250988604> Pound / Energy Ball\n" +
    "Despawns <t:1798894254:R> (<t:1798894254:t>) ⚠️\n" +
    "🇬🇷 Ílion, Attiki, Greece\n" +
    "-# use </setup:1529535212516540512> to update filter\n" +
    "38.47787,27.0812";
  // 貼怪當下 2027-01-02 20:45:15 台灣時間：剩 18／6／5 分鐘
  reply = await postEventAs(treeckoHash3,
    "token-treecko-hash3-bot2", "Uhash3", 2, 1798893915000);
  text = reply.messages.map((m) => m.text).join("\n");
  console.log("--- Treecko ### x3 bot2 ---\n" + text);
  assert.strictEqual(reply._auth, "Bearer test-token-2",
    "bot2 reply token: " + text);
  assert.strictEqual(reply.messages.length, 4,
    "warning + 3 spawns: " + text);
  assert.ok(reply.messages[0].text.includes("對不起來") &&
    reply.messages[0].text.includes("38.47787,27.08120"),
    "Izmir coord warned first: " + text);
  const hash3Expect = [
    ["𝑪𝑷 947   𝑳𝑽 33", "🌿種子機關槍 / 🪽燕返",
     "⏳ Εξαφανίζεται σε 18 λεπτά", "🇹🇷 Düzce"],
    ["𝑪𝑷 902   𝑳𝑽 30", "🌿種子機關槍 / 🌿能量球",
     "⏳ Εξαφανίζεται σε 6 λεπτά", "🇸🇦 Riyadh"],
    ["𝑪𝑷 977   𝑳𝑽 35🈵", "⚪拍擊 / 🌿能量球",
     "⏳ Εξαφανίζεται σε 5 λεπτά", "🇬🇷 Ílion, Attiki"],
  ];
  hash3Expect.forEach((parts, i) => {
    const spawn = reply.messages[i + 1].text;
    assert.ok(spawn.includes("✨ #0252 木守宮 Τρίκο ♂ ☀️ 🌿"),
      "hash3 bot2 Greek head " + i + ": " + spawn);
    assert.ok(spawn.includes(
      "Από：🌈彩虹巨星阿仁的經紀人🌈\n🐬鄭阿仁男神粉絲後援會🐬"),
      "hash3 bot2 Greek signature prefix " + i + ": " + spawn);
    assert.ok(!/[\u0900-\u097F]/.test(spawn),
      "hash3 bot2 no Devanagari " + i + ": " + spawn);
    for (const part of parts) {
      assert.ok(spawn.includes(part),
        "hash3 spawn " + i + " has " + part + ": " + spawn);
    }
    assert.ok(spawn.endsWith("座標未提供"),
      "hash3 spawn " + i + " unpaired: " + spawn);
    assert.ok(!spawn.includes("38.47787"),
      "hash3 spawn " + i + " no force-paired coord: " + spawn);
  });
  console.log("Treecko ### x3 bot2 Greek warning + 3 unpaired ✓");
  // 同一組貼第一隻：天城文完全不變（物種／剩餘／署名前綴）
  reply = await postEventAs(treeckoHash3,
    "token-treecko-hash3-bot1", "Uhash3", 1, 1798893915000);
  text = reply.messages.map((m) => m.text).join("\n");
  assert.strictEqual(reply._auth, "Bearer test-token", "bot1 token");
  assert.strictEqual(reply.messages.length, 4, "bot1 warning + 3: " + text);
  assert.ok(text.includes("✨ #0252 木守宮 ट्रीको ♂ ☀️ 🌿"),
    "bot1 Devanagari head: " + text);
  assert.ok(text.includes("⏰ 18 मिनट में गायब होगा ⏰"),
    "bot1 Devanagari remaining: " + text);
  assert.ok(text.includes("फ़्रॉम：🌈彩虹巨星阿仁的經紀人🌈"),
    "bot1 Devanagari signature: " + text);
  assert.ok(!text.includes("Τρίκο") && !text.includes("Από："),
    "bot1 no Greek: " + text);
  console.log("Treecko ### x3 bot1 Devanagari unchanged ✓");
  // 第二隻 PvP／進化名希臘文＋自訂署名 Από：；第一隻同輸入天城文
  {
    const mudkipPvp =
      ":flag_us: ***Mudkip*** IV62 (A0/D14/S14) **CP485** **L17** ♂ (DSP in 26m) - *Richardson, Dallas County*\n" +
      "**Great League Rank 1**\n" +
      "Evolution: **Swampert L19.0 CP1498**\n\n32.933107,-96.749693";
    reply = await postEventAs(mudkipPvp,
      "token-mudkip-pvp-bot2", "Upvp2", 2);
    text = reply.messages[0].text;
    assert.ok(text.includes("#0258 水躍魚 Μάντκιπ"),
      "bot2 Greek species: " + text);
    assert.ok(text.includes("GL#1 as 巨沼怪 Σουάμπερτ · 1498 @ L19"),
      "bot2 Greek PvP evolution: " + text);
    assert.ok(text.includes("⏳ Εξαφανίζεται σε 26 λεπτά"),
      "bot2 Greek remaining: " + text);
    assert.ok(text.includes("Από：🌈彩虹巨星阿仁的經紀人🌈"),
      "bot2 Greek signature: " + text);
    reply = await postEventAs(mudkipPvp,
      "token-mudkip-pvp-bot1", "Upvp1", 1);
    text = reply.messages[0].text;
    assert.ok(text.includes("GL#1 as 巨沼怪 स्वैम्पर्ट · 1498 @ L19"),
      "bot1 PvP Devanagari unchanged: " + text);
    assert.ok(text.includes("फ़्रॉम：🌈彩虹巨星阿仁的經紀人🌈"),
      "bot1 signature unchanged: " + text);
    // 自訂署名：第二隻登記成功與解析都用 Από：，不疊 फ़्रॉम：
    await postEventAs("署名", "token-sig-el-prompt", "Usigel", 2);
    reply = await postEventAs("🦀彩虹艾美術🦀",
      "token-sig-el-save", "Usigel", 2);
    assert.ok(reply.messages[0].text.includes(
      "署名登記成功\nΑπό：🦀彩虹艾美術🦀"),
      "bot2 custom signature Greek prefix: " +
        reply.messages[0].text);
    reply = await postEventAs(mudkipPvp,
      "token-mudkip-pvp-bot2-sig", "Usigel", 2);
    text = reply.messages[0].text;
    assert.ok(text.includes("Από：🦀彩虹艾美術🦀") &&
      !text.includes("फ़्रॉम"),
      "bot2 custom signature in spawn: " + text);
    // 三湖神固定希臘文＋圓陸鯊舊格式
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.strictEqual(parser.greek("Uxie"), "Γιούξι");
    assert.strictEqual(parser.greek("Mesprit"), "Μέσπριτ");
    assert.strictEqual(parser.greek("Azelf"), "Άζελφ");
    assert.strictEqual(parser.greek("Gible"), "Γκιμπλ");
    assert.strictEqual(parser.greek("Treecko"), "Τρίκο");
    console.log("bot2 Greek PvP/custom signature, bot1 unchanged ✓");
  }

  // LVL 格式多筆：逐筆分開、等級/CP/地名/座標不串
  reply = await postEvent(
    "<a:206:1015931686896287785> **Dunsparce** <:Normal:700344260280451123> 💯 " +
    "<:LVL:296349416900657153> **35** <:CP:294904781762330624> **1568** ♀ " +
    "🇯🇵 __Toyonaka__ <:DSP:463725019311243284> <t:" + auditEpoch + ":R> ⛅️ " +
    "<@&279325081962807296>\n`34.755085, 135.436647`\n" +
    "<a:25:123> **Pikachu** <:Electric:456> 💯 <:LVL:296349416900657153> **20** " +
    "<:CP:294904781762330624> **600** ♂ 🇯🇵 __Osaka__ <:DSP:463725019311243284> " +
    "<t:" + auditEpoch + ":R> <@&279325081962807296>\n`34.6937, 135.5023`",
    "token-audit-lvl-multi", "Uaudit"
  );
  assert.strictEqual(reply.messages.length, 2, "LVL format splits into 2");
  assert.ok(reply.messages[0].text.includes("𝑪𝑷 1568   𝑳𝑽 35🈵"));
  assert.ok(reply.messages[0].text.includes("🇯🇵 Toyonaka"));
  assert.ok(reply.messages[0].text.includes("34.75509,135.43665"));
  assert.ok(reply.messages[1].text.includes("#0025 皮卡丘"));
  assert.ok(reply.messages[1].text.includes("𝑪𝑷 600   𝑳𝑽 20"));
  assert.ok(reply.messages[1].text.includes("🇯🇵 Osaka"));
  assert.ok(reply.messages[1].text.includes("34.69370,135.50230"));
  assert.ok(!reply.messages[1].text.includes("⛅"), "weather not crossed");
  console.log("audit LVL format multi-spawn ✓");

  // 3 隻只有 1 組座標集中在最後、緯度只有 2 位小數（36.12，尾零被截）
  // → 座標要配到中間的 Forest Hills, Tennessee 沙奈朵，
  //   日本／法國叉字蝠標「座標未提供」，不可因為小數位數不足整組座標被吃掉
  reply = await postEvent(
    "### Crobat <:femalesign:1516319198350020819> <:cloudy:1516326933728723075>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 28 · <:power:1516295294944280777> 2117\n" +
    "<:moveset:1516296788250988604> Gust / Cross Poison\n" +
    "Despawns <t:" + (auditEpoch + 600) + ":R> (<t:" + (auditEpoch + 600) + ":t>)\n" +
    "🇯🇵 Hitoto, Ishikawa, Japan\n" +
    "### Gardevoir <:femalesign:1516319198350020819> <:cloudy:1516326933728723075>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 21 · <:power:1516295294944280777> 1856\n" +
    "<:moveset:1516296788250988604> Charge Beam / Psychic\n" +
    "Despawns <t:" + auditEpoch + ":R> (<t:" + auditEpoch + ":t>)\n" +
    "🇺🇸 Forest Hills, Tennessee, United States\n" +
    "### Crobat <:malesign:1516318602201141329> <:cloudy:1516326933728723075>\n" +
    "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 29 · <:power:1516295294944280777> 2193\n" +
    "<:moveset:1516296788250988604> Bite / Poison Fang\n" +
    "Despawns <t:" + (auditEpoch - 600) + ":R> (<t:" + (auditEpoch - 600) + ":t>)\n" +
    "🇫🇷 Saint-Chamas, Bouches-du-Rhône, France\n" +
    "36.12,-86.83956",
    "token-audit-short-lat", "Uaudit"
  );
  assert.strictEqual(reply.messages.length, 3, "short-lat batch splits into 3");
  assert.ok(reply.messages[0].text.includes("#0169 叉字蝠"), "1st is Crobat");
  assert.ok(reply.messages[0].text.includes("🇯🇵 Hitoto, Ishikawa"), "1st place Japan");
  assert.ok(reply.messages[0].text.includes("座標未提供"), "1st no coord");
  assert.ok(!reply.messages[0].text.includes("36.12000"), "1st not given TN coord");
  // 輸出排序：沒配到的兩隻叉字蝠在上（原文序），配到的沙奈朵在最下面
  assert.ok(reply.messages[1].text.includes("#0169 叉字蝠"), "2nd is Crobat");
  assert.ok(reply.messages[1].text.includes("🇫🇷 Saint-Chamas"), "2nd place France");
  assert.ok(reply.messages[1].text.includes("座標未提供"), "2nd no coord");
  assert.ok(!reply.messages[1].text.includes("36.12000"), "2nd not given TN coord");
  assert.ok(reply.messages[2].text.includes("#0282 沙奈朵"), "3rd is Gardevoir");
  assert.ok(reply.messages[2].text.includes("🇺🇸 Forest Hills, Tennessee"),
    "3rd place Tennessee: " + reply.messages[2].text);
  assert.ok(reply.messages[2].text.includes("36.12000,-86.83956"),
    "3rd paired with 36.12 coord: " + reply.messages[2].text);
  assert.ok(!reply.messages[2].text.includes("座標未提供"), "3rd coord not missing");
  assert.ok(!reply.messages.some((m) => m.text.includes("對不起來")),
    "no mismatch note for paired coord");
  console.log("audit 2-decimal lat coord pairs to middle spawn ✓");

  // 15) reply-only：emoji 署名、候選全不中但有 destination
  //     → 用 reply 回覆、reply 成功後才存署名、不 push
  await postEvent("署名", "token-ro-1", "Ureplyonly");
  pushes.length = 0;
  reply = await postUnmatched("🦀彩虹艾美術🦀", "token-ro-2", "Ureplyonly");
  assert.strictEqual(reply.replyToken, "token-ro-2");
  assert.ok(reply.messages[0].text.includes("署名登記成功"),
    "reply-only signature success reply");
  assert.ok(reply.messages[0].text.includes("🦀彩虹艾美術🦀"));
  assert.strictEqual(redisStore.get("sig:Ureplyonly"), "🦀彩虹艾美術🦀",
    "reply-only signature saved after reply");
  assert.ok(!redisStore.has("pending:Ureplyonly"), "pending cleared");
  assert.strictEqual(pushes.length, 0, "reply-only never pushes");
  console.log("reply-only emoji signature saved via reply ✓");

  // 16) 偽造 payload：候選不中＋reply token 無效（reply 失敗）
  //     → 署名不寫入、不 push
  await postEvent("署名", "token-spoof-1", "Uspoof");
  replyShouldFail = true;
  pushes.length = 0;
  await postUnmatched("🦀偽造署名🦀", "token-spoof-2", "Uspoof");
  replyShouldFail = false;
  assert.ok(!redisStore.has("sig:Uspoof"), "spoof signature not saved");
  assert.ok(!_test.signatureMemory.has("Uspoof"),
    "spoof signature not in memory");
  assert.strictEqual(pushes.length, 0, "spoof never pushes");
  console.log("spoof reply failure -> signature not saved ✓");

  // 17) reply-only 多隻怪：第一批 reply 成功（真實性證明）後，
  //     後續由第二隻 push 自動送完
  pushes.length = 0;
  reply = await postUnmatched(tenSpawns, "token-ro-many", "Ureplyonly");
  assert.strictEqual(reply.messages.length, 5, "reply-only first 5");
  assert.strictEqual(pushes.length, 1, "reply-only overflow push after reply");
  assert.strictEqual(pushes[0]._auth, "Bearer test-token-2");
  assert.ok(pushes[0].messages[4].text.includes("𝑪𝑷 2409"),
    "reply-only 10th spawn delivered");
  console.log("reply-only multi-spawn auto overflow all ✓");

  // 18) 偽造多隻怪：候選不中＋reply 失敗 → 絕不 push 補送
  replyShouldFail = true;
  pushes.length = 0;
  await postUnmatched(tenSpawns, "token-ro-spoof-many", "Uspoofmany");
  replyShouldFail = false;
  assert.strictEqual(pushes.length, 0, "spoof multi never pushes");
  console.log("spoof multi-spawn reply failure -> no push ✓");

  // 19) 招式前加屬性圖示：火/水、中文混合、未知招式不加
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const mk = (mv) => parser.formatSpawn(parser.parseAll(
      "### Charizard\n<:IV:1> 100% (15/15/15) · <:level:1> 35 · <:power:1> 2889\n" +
      "<:moveset:1> " + mv + "\n🇯🇵 Tokyo, Japan\n35.67620,139.65030").spawns[0], "");
    assert.ok(mk("Flamethrower / Water Gun").includes("🔥噴射火焰 / 💧水槍"), "move type icons");
    assert.ok(mk("細雪 / Weather Ball Ice").includes("❄️細雪 / ❄️氣象球（冰）"), "mixed move icons");
    assert.ok(mk("Strange Steam / Charm").includes("🧚神奇蒸汽 / 🧚撒嬌"), "strange steam zh");
    assert.ok(mk("Mud Shot / Unknown Move Xyz").includes("🌍泥巴射擊 / Unknown Move Xyz"), "unknown move no icon");
    console.log("move type icons ✓");
  }

  // 20) 德國邦名別名：原文 Rheinland-Pfalz、反查 Rhineland-Palatinate
  //     （座標在萊茵河對岸 Remagen，城市段對不上，只剩邦名可核對）
  //     → 座標配給德國波士可多拉，法國叉字蝠標「座標未提供」，不硬配
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const text =
      "### Aggron <:femalesign:1> <:partly:2>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
      "<:moveset:6> Dragon Tail / Brick Break\n" +
      "🇩🇪 Linz am Rhein, Rheinland-Pfalz, Germany\n" +
      "### Crobat <:malesign:7> <:cloudy:8>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
      "<:moveset:6> Gust / Cross Poison\n" +
      "🇫🇷 Bonneville, Haute-Savoie, France\n" +
      "50.55746,7.26856";
    const parsed = parser.parseAll(text);
    parsed.coords[0].geo = {
      countryCode: "DE", country: "Germany", state: "Rhineland-Palatinate",
      stateCode: "RP", city: "Remagen", road: "Weinbergstraße",
      names: [
        { name: "Weinbergstraße", kind: "road", weight: 9000 },
        { name: "Kripp", kind: "sub", weight: 8000 },
        { name: "Remagen", kind: "city", weight: 7000 },
        { name: "Landkreis Ahrweiler", kind: "county", weight: 5000 },
        { name: "Rhineland-Palatinate", kind: "state", weight: 4000 },
      ],
    };
    const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
    assert.strictEqual(mismatched.length, 0, "German state alias coord not mismatched");
    assert.ok(parsed.spawns[0].coord, "Aggron paired via Rheinland-Pfalz alias");
    assert.strictEqual(parsed.spawns[0].coord.lat, 50.55746);
    assert.ok(!parsed.spawns[1].coord, "Crobat not force-paired German coord");
    parsed.spawns.forEach((s) => parser.reconcileSpawnGeo(s));
    assert.ok(parser.formatSpawn(parsed.spawns[0], "").includes("50.55746,7.26856"),
      "Aggron output has coord");
    assert.ok(parser.formatSpawn(parsed.spawns[1], "").includes("座標未提供"),
      "Crobat output coord missing");
    console.log("German state alias pairing (Linz am Rhein) ✓");
  }

  // 21) 各國地名別名：原文當地名（Wien／München／Praha／Warszawa／
  //     Lisboa／Roma）、反查英文名（Vienna／Munich／Prague／Warsaw／
  //     Lisbon／Rome），小地名段故意對不上、只剩城市別名可核對
  //     → 座標配給該國那隻，法國叉字蝠標「座標未提供」，不硬配；
  //     國家對不上的座標仍拒絕配對
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const cases = [
      // [原文地名行, 座標, geo countryCode, geo names]
      ["🇦🇹 Kagran, Wien, Austria", "48.24000,16.43000", "AT",
        [["Floridsdorf", "sub"], ["Vienna", "city"]]],
      ["🇩🇪 Schwabing, München, Germany", "48.16000,11.58000", "DE",
        [["Maxvorstadt", "sub"], ["Munich", "city"]]],
      ["🇨🇿 Žižkov, Praha, Czechia", "50.08000,14.45000", "CZ",
        [["Vinohrady", "sub"], ["Prague", "city"]]],
      ["🇵🇱 Praga, Warszawa, Poland", "52.26000,21.03000", "PL",
        [["Mokotów", "sub"], ["Warsaw", "city"]]],
      ["🇵🇹 Alfama, Lisboa, Portugal", "38.71000,-9.12000", "PT",
        [["Belem", "sub"], ["Lisbon", "city"]]],
      ["🇮🇹 Trastevere, Roma, Italy", "41.88000,12.47000", "IT",
        [["Testaccio", "sub"], ["Rome", "city"]]],
    ];
    for (const [place, coord, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        "<:moveset:6> Dragon Tail / Brick Break\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "<:moveset:6> Gust / Cross Poison\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        coord;
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[1][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 7000 : 8000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via alias");
      assert.ok(!parsed.spawns[1].coord, place + " Crobat not force-paired");
    }
    // 國家對不上仍拒絕：Wien 原文 + 德國 Munich 座標 → 不配、列 mismatched
    {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        "<:moveset:6> Dragon Tail / Brick Break\n" +
        "🇦🇹 Kagran, Wien, Austria\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "<:moveset:6> Gust / Cross Poison\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "48.16000,11.58000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: "DE", country: "Germany", state: "Bavaria",
        stateCode: "BY", city: "Munich", road: "",
        names: [
          { name: "Maxvorstadt", kind: "sub", weight: 8000 },
          { name: "Munich", kind: "city", weight: 7000 },
          { name: "Bavaria", kind: "state", weight: 4000 },
        ],
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1, "country-mismatch coord rejected");
      assert.ok(!parsed.spawns[0].coord && !parsed.spawns[1].coord,
        "country-mismatch coord not force-paired");
    }
    console.log("Place alias pairing all countries (Wien/München/Praha/Warszawa/Lisboa/Roma) ✓");
  }

  // 22. 多語言小街道對照：縮寫/複合字/各語言街道類型都能配對
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const cases = [
      // [原文地名行, 國家碼, 反查 names（街道故意用另一種寫法）]
      ["🇩🇪 Weinberg Str., Linz am Rhein, Germany", "DE",
        [["Weinbergstraße", "road"], ["Remagen", "city"]]],
      ["🇩🇪 Hauptstrasse, Berlin, Germany", "DE",
        [["Hauptstraße", "road"], ["Potsdam", "city"]]],
      ["🇫🇷 R. de la Paix, Paris, France", "FR",
        [["Rue de la Paix", "road"], ["Boulogne", "city"]]],
      ["🇪🇸 Calle Mayor, Madrid, Spain", "ES",
        [["C. Mayor", "road"], ["Getafe", "city"]]],
      ["🇮🇹 Via Roma, Milano, Italy", "IT",
        [["V. Roma", "road"], ["Monza", "city"]]],
      ["🇳🇱 Kerk Straat, Amsterdam, Netherlands", "NL",
        [["Kerkstraat", "road"], ["Haarlem", "city"]]],
      ["🇦🇹 Sankt Peter, Graz, Austria", "AT",
        [["Saint Peter", "sub"], ["Linz", "city"]]],
      ["🇩🇰 København, Denmark", "DK",
        [["Copenhagen", "city"], ["Zealand", "state"]]],
      ["🇵🇱 Łódź, Poland", "PL",
        [["Lodz", "city"], ["Lodz Voivodeship", "state"]]],
      ["🇩🇪 Nürnberg, Bayern, Germany", "DE",
        [["Nuremberg", "city"], ["Bavaria", "state"]]],
    ];
    for (const [place, cc, names] of cases) {
      const other = cc === "FR"
        ? "🇩🇪 Linz am Rhein, Rheinland-Pfalz, Germany"
        : "🇫🇷 Bonneville, Haute-Savoie, France";
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        "<:moveset:6> Dragon Tail / Brick Break\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "<:moveset:6> Gust / Cross Poison\n" +
        other + "\n" +
        "50.55746,7.26856";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[names.length - 1][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "road" ? 9000 : 7000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via street alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Multilingual street alias pairing ✓");
  }

  // 23. 捷克 kraj 別名 + 行政後綴剝除：Středočeský = Central Bohemian Region
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const text =
      "### Crobat <:femalesign:1> <:windy:2>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 10 · <:power:5> 756\n" +
      "<:moveset:6> Air Slash / Shadow Ball\n" +
      "🇬🇧 Elgin, Moray, United Kingdom\n" +
      "### Blaziken <:malesign:7> <:cloudy:8>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 2644\n" +
      "<:moveset:6> Fire Spin / Brave Bird\n" +
      "🇨🇿 Unhošť, Středočeský, Czech Republic\n" +
      "50.07687,14.17625";
    const parsed = parser.parseAll(text);
    parsed.coords[0].geo = {
      countryCode: "CZ", country: "Czechia", state: "Central Bohemian Region",
      stateCode: "", city: "Červený Újezd", road: "10134",
      names: [
        { name: "10134", kind: "road", weight: 9000 },
        { name: "Červený Újezd", kind: "sub", weight: 8000 },
        { name: "okres Praha-západ", kind: "county", weight: 5000 },
        { name: "Central Bohemian Region", kind: "state", weight: 4000 },
      ],
    };
    const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
    assert.strictEqual(mismatched.length, 0, "Unhost coord not mismatched");
    assert.ok(parsed.spawns[1].coord, "Blaziken paired via Stredocesky alias");
    assert.ok(!parsed.spawns[0].coord, "Crobat not force-paired");
    const out = parser.formatSpawn(parsed.spawns[1], "sig");
    assert.ok(out.includes("50.07687,14.17625"), "Blaziken output has coord");
    assert.ok(parser.formatSpawn(parsed.spawns[0], "sig").includes("座標未提供"),
      "Crobat output coord missing");
    console.log("Czech kraj alias pairing (Unhošť/Středočeský) ✓");
  }

  // 24. 美國地名對照：St 位置判斷、Ft/Mt/Pt、城市別名、行政後綴、夏威夷
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const cases = [
      ["🇺🇸 St. Louis, Missouri, United States", "US",
        [["Saint Louis", "city"], ["Missouri", "state"]]],
      ["🇺🇸 Saint Paul, Minnesota, United States", "US",
        [["St. Paul", "city"], ["Minnesota", "state"]]],
      ["🇺🇸 Ft. Worth, Texas, United States", "US",
        [["Fort Worth", "city"], ["Texas", "state"]]],
      ["🇺🇸 Mt. Vernon, New York, United States", "US",
        [["Mount Vernon", "city"], ["New York", "state"]]],
      ["🇺🇸 St. Pete, Florida, United States", "US",
        [["Saint Petersburg", "city"], ["Florida", "state"]]],
      ["🇺🇸 NYC, New York, United States", "US",
        [["New York", "city"], ["New York", "state"]]],
      ["🇺🇸 Washington DC, United States", "US",
        [["District of Columbia", "state"], ["Capitol Hill", "sub"]]],
      ["🇺🇸 Kansas City, Missouri, United States", "US",
        [["Kansas", "city"], ["Missouri", "state"]]],
      ["🇺🇸 Main St, Springfield, Illinois, United States", "US",
        [["Main Street", "road"], ["Decatur", "city"]]],
      ["🇺🇸 St. Mary St, Boston, Massachusetts, United States", "US",
        [["Saint Mary Street", "road"], ["Cambridge", "city"]]],
      ["🇺🇸 Honolulu, Hawaiʻi, United States", "US",
        [["Honolulu", "city"], ["Hawaii", "state"]]],
      ["🇺🇸 Kailua, Oʻahu, United States", "US",
        [["Kailua", "city"], ["Oahu", "state"]]],
      ["🇺🇸 Sault Ste. Marie, Michigan, United States", "US",
        [["Sault Saint Marie", "city"], ["Michigan", "state"]]],
      ["🇺🇸 Pt. Arthur, Texas, United States", "US",
        [["Port Arthur", "city"], ["Texas", "state"]]],
      ["🇺🇸 San José, California, United States", "US",
        [["San Jose", "city"], ["California", "state"]]],
      ["🇺🇸 Agana, Guam", "GU",
        [["Hagatna", "city"], ["Guam", "state"]]],
      // SF 別名 value 須為正規化後 saint francisco（San->saint）
      ["🇺🇸 SF, California, United States", "US",
        [["San Francisco", "city"], ["California", "state"]]],
      ["🇺🇸 San Francisco, California, United States", "US",
        [["SF", "city"], ["California", "state"]]],
      // City of 前綴剝掉後 st 回段首判斷為 saint，兩邊互配
      ["🇺🇸 City of St. Louis, Missouri, United States", "US",
        [["Saint Louis", "city"], ["Missouri", "state"]]],
      ["🇺🇸 St. Louis, Missouri, United States", "US",
        [["City of St. Louis", "city"], ["Missouri", "state"]]],
      ["🇺🇸 Town of St. Mary, Montana, United States", "US",
        [["Saint Mary", "city"], ["Montana", "state"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        "<:moveset:6> Dragon Tail / Brick Break\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "<:moveset:6> Gust / Cross Poison\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "50.55746,7.26856";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "road" ? 9000 : 7000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via US alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("US place alias pairing (St/Ft/Mt/Pt/NYC/DC/Hawaii) ✓");
  }

  // 25. 太平洋島國／領地對照（Pokedex100 頻道寫法）
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const cases = [
      ["🇫🇯 Suva, Rewa, Fiji", "FJ",
        [["Suva", "city"], ["Central Division", "state"]]],
      ["🇻🇺 Vila, Efate, Vanuatu", "VU",
        [["Port Vila", "city"], ["Shefa", "state"]]],
      ["🇻🇺 Luganville, Santo, Vanuatu", "VU",
        [["Luganville", "city"], ["Espiritu Santo", "state"]]],
      ["🇸🇧 Honiara, Guadalcanal, Solomon Islands", "SB",
        [["Honiara", "city"], ["Guadalcanal", "state"]]],
      ["🇵🇬 Moresby, NCD, Papua New Guinea", "PG",
        [["Port Moresby", "city"], ["National Capital District", "state"]]],
      ["🇵🇬 Hagen, Western Highlands, Papua New Guinea", "PG",
        [["Mount Hagen", "city"], ["Western Highlands", "state"]]],
      ["🇼🇸 Apia, Tuamasaga, Samoa", "WS",
        [["Apia", "city"], ["Tuamasaga", "state"]]],
      ["🇼🇸 Salelologa, Savai'i, Samoa", "WS",
        [["Salelologa", "city"], ["Savaii", "state"]]],
      ["🇦🇸 Pago Pago, Tutuila, American Samoa", "AS",
        [["Pago Pago", "city"], ["Tutuila", "state"]]],
      ["🇹🇴 Nukualofa, Tongatapu, Tonga", "TO",
        [["Nuku'alofa", "city"], ["Tongatapu", "state"]]],
      ["🇰🇮 London, Kiritimati, Kiribati", "KI",
        [["London", "city"], ["Christmas Island", "state"]]],
      ["🇰🇮 Tabuaeran, Kiribati", "KI",
        [["Fanning Island", "city"]]],
      ["🇹🇻 Funafuti, Tuvalu", "TV",
        [["Fongafale", "sub"], ["Funafuti Atoll", "state"]]],
      ["🇳🇷 Yaren, Nauru", "NR",
        [["Yaren", "city"], ["Yaren District", "state"]]],
      ["🇵🇼 Koror, Palau", "PW",
        [["Koror", "city"], ["Koror", "state"]]],
      ["🇲🇭 DUD, Majuro, Marshall Islands", "MH",
        [["Delap-Uliga-Djarrit", "city"], ["Majuro", "state"]]],
      ["🇫🇲 Palikir, Pohnpei, Micronesia", "FM",
        [["Palikir", "city"], ["Ponape", "state"]]],
      ["🇫🇲 Weno, Truk, Micronesia", "FM",
        [["Weno", "city"], ["Chuuk", "state"]]],
      ["🇳🇨 Noumea, Province Sud, New Caledonia", "NC",
        [["Nouméa", "city"], ["South Province", "state"]]],
      ["🇵🇫 Papeete, Tahiti, French Polynesia", "PF",
        [["Papeete", "city"], ["Tahiti", "state"]]],
      ["🇵🇫 Maharepa, Mo'orea, French Polynesia", "PF",
        [["Maharepa", "city"], ["Moorea", "state"]]],
      ["🇬🇺 Hågat, Guam", "GU",
        [["Agat", "city"], ["Guam", "state"]]],
      ["🇲🇵 Garapan, Saipan, Northern Mariana Islands", "MP",
        [["Garapan", "city"], ["Saipan", "state"]]],
      ["🇨🇰 Avarua, Rarotonga, Cook Islands", "CK",
        [["Avarua", "city"], ["Rarotonga", "state"]]],
      ["🇨🇽 Flying Fish Cove, Christmas Island", "CX",
        [["Flying Fish Cove", "city"], ["Christmas Island", "state"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        "<:moveset:6> Dragon Tail / Brick Break\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "<:moveset:6> Gust / Cross Poison\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "-18.14161,178.44149";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "road" ? 9000 : 7000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via Pacific alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    // 同名歧義靠國家把關：Kiritimati 的 London 不可配英國座標、
    // Christmas Island (KI) 不可配 Christmas Island (CX) 座標
    for (const [place, cc, names] of [
      ["🇰🇮 London, Kiritimati, Kiribati", "GB",
        [["London", "city"], ["England", "state"]]],
      ["🇰🇮 London, Christmas Island, Kiribati", "CX",
        [["Flying Fish Cove", "city"], ["Christmas Island", "state"]]],
    ]) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        "<:moveset:6> Dragon Tail / Brick Break\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "<:moveset:6> Gust / Cross Poison\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "1.98710,-157.47710";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: 7000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1, place + " mismatched coord reported");
      assert.ok(!parsed.spawns[0].coord, place + " not force-paired across countries");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Pacific island alias pairing (FJ/VU/SB/PG/WS/TO/KI/TV/NR/PW/MH/FM/NC/PF/GU/MP/CK/CX) ✓");
  }

  // 26. 紐西蘭＋澳洲對照（毛利語／原住民雙名、州縮寫、島嶼）
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const cases = [
      ["🇳🇿 Tāmaki Makaurau, New Zealand", "NZ",
        [["Auckland", "city"], ["Auckland Region", "state"]]],
      ["🇳🇿 Kirikiriroa, Waikato, New Zealand", "NZ",
        [["Hamilton", "city"], ["Waikato", "state"]]],
      ["🇳🇿 Ōtautahi, Waitaha, New Zealand", "NZ",
        [["Christchurch", "city"], ["Canterbury", "state"]]],
      ["🇳🇿 Pōneke, Te Whanganui-a-Tara, New Zealand", "NZ",
        [["Wellington", "city"], ["Wellington Region", "state"]]],
      ["🇳🇿 Whangarei, Te Tai Tokerau, New Zealand", "NZ",
        [["Whangārei", "city"], ["Northland", "state"]]],
      ["🇳🇿 Wanganui, Manawatu-Wanganui, New Zealand", "NZ",
        [["Whanganui", "city"], ["Manawatū-Whanganui", "state"]]],
      ["🇳🇿 Rakiura, Southland, New Zealand", "NZ",
        [["Stewart Island", "city"], ["Southland", "state"]]],
      ["🇳🇿 Te Waipounamu, New Zealand", "NZ",
        [["South Island", "state"]]],
      ["🇳🇿 Whakaari, Bay of Plenty, New Zealand", "NZ",
        [["White Island", "city"], ["Bay of Plenty", "state"]]],
      ["🇦🇺 Naarm, VIC, Australia", "AU",
        [["Melbourne", "city"], ["Victoria", "state"]]],
      ["🇦🇺 Meanjin, QLD, Australia", "AU",
        [["Brisbane", "city"], ["Queensland", "state"]]],
      ["🇦🇺 Boorloo, WA, Australia", "AU",
        [["Perth", "city"], ["Western Australia", "state"]]],
      ["🇦🇺 Tarndanya, SA, Australia", "AU",
        [["Adelaide", "city"], ["South Australia", "state"]]],
      ["🇦🇺 Nipaluna, TAS, Australia", "AU",
        [["Hobart", "city"], ["Tasmania", "state"]]],
      ["🇦🇺 Garramilla, NT, Australia", "AU",
        [["Darwin", "city"], ["Northern Territory", "state"]]],
      ["🇦🇺 Canberra, ACT, Australia", "AU",
        [["Canberra", "city"], ["Australian Capital Territory", "state"]]],
      ["🇦🇺 Sydney, NSW, Australia", "AU",
        [["Sydney", "city"], ["New South Wales", "state"]]],
      ["🇦🇺 Wadjemup, Western Australia, Australia", "AU",
        [["Rottnest Island", "city"], ["Western Australia", "state"]]],
      ["🇦🇺 Lutruwita, Australia", "AU",
        [["Tasmania", "state"]]],
      // WA 撞名不破壞美國：Seattle, WA 仍配華盛頓州座標
      ["🇺🇸 Seattle, WA, United States", "US",
        [["Seattle", "city"], ["Washington", "state"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        "<:moveset:6> Dragon Tail / Brick Break\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "<:moveset:6> Gust / Cross Poison\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "-33.86880,151.20930";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "road" ? 9000 : 7000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via NZ/AU alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("NZ/AU alias pairing (Māori/indigenous dual names, AU state abbr, islands) ✓");
  }

  // 27. 地理段對不上不硬配（不看距離）：原文 Borriglione, Nice、
  //     座標在 Gers → 座標未提供、不給 UTC/local、座標列 mismatched。
  //     鄰鎮（Versailles 原文、座標鄰鎮）段對不上又在範圍框外一樣不配；
  //     座標落在原文地點範圍框內（地理包含）照配；
  //     州段對上（Unhošť/Linz）不查正查照配；查不到照舊配；
  //     兩隻鄰近城市逆序集中座標各依城市段配各的；
  //     多隻結構配對平行驗證不拖爆；暴力攻無地名不驗證。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const ekans =
      ":flag_fr: ***Ekans*** <a:23:396694664734048256>" +
      "<a:shiny:622469442395439135> IV100 (A15/D15/S15) **CP795** **L30** " +
      "♀ (DSP in 23m30s) - *Borriglione, Nice*\n43.630838,1.038845";
    {
      const parsed = parser.parseAll(ekans);
      searchCalls = 0;
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(searchCalls, 1, "forward geocode Nice once");
      assert.ok(!parsed.spawns[0].coord, "Ekans far coord not paired");
      assert.strictEqual(mismatched.length, 1, "Ekans coord mismatched");
      assert.strictEqual(mismatched[0].lat, 43.630838);
      const out = parser.formatSpawn(parsed.spawns[0], "sig");
      assert.ok(out.includes("座標未提供"), "Ekans output coord missing");
      assert.ok(!out.includes("𝑼𝑻𝑪"), "Ekans no UTC for far coord");
      assert.ok(!out.includes("𝑳𝒐𝒄𝒂𝒍"), "Ekans no local time for far coord");
      assert.ok(!out.includes("43.63084"), "Ekans output no far coord");
    }
    // ### 格式同例也擋
    {
      const parsed = parser.parseAll(
        "### Ekans <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 30 · <:power:5> 795\n" +
        "🇫🇷 Borriglione, Nice, France\n43.630838,1.038845");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.ok(!parsed.spawns[0].coord, "### Ekans far coord not paired");
      assert.strictEqual(mismatched.length, 1, "### Ekans mismatched");
    }
    // 鄰鎮不配：Versailles 原文、座標在鄰鎮 Saint-Cyr-l'École，
    // 地理段一段對不上又在 Versailles 範圍框外（鄰近也一樣，
    // 地理訊息錯了就是錯了，不用距離門檻放行）
    {
      const parsed = parser.parseAll(
        "### Ekans <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 30 · <:power:5> 795\n" +
        "🇫🇷 Versailles, France\n48.81000,2.05000");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1, "Versailles neighbor mismatched");
      assert.ok(!parsed.spawns[0].coord, "Versailles neighbor coord not paired");
      const out = parser.formatSpawn(parsed.spawns[0], "sig");
      assert.ok(out.includes("座標未提供"), "Versailles neighbor coord missing");
    }
    // 範圍框包含照配：座標在 Versailles 範圍框內、反查段雖對不上
    // （小地名寫法不同），地理包含就是證據
    {
      const parsed = parser.parseAll(
        "### Ekans <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 30 · <:power:5> 795\n" +
        "🇫🇷 Versailles, France\n48.82000,2.12000");
      parsed.coords[0].geo = {
        countryCode: "FR", country: "France", state: "", stateCode: "",
        city: "Saint-Cyr-l'École", road: "",
        names: [{ name: "Saint-Cyr-l'École", kind: "city", weight: 7000 },
                { name: "Yvelines", kind: "county", weight: 4000 }],
      };
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, "inside bbox not mismatched");
      assert.ok(parsed.spawns[0].coord, "inside bbox coord paired");
    }
    // 國界邊反查跳鄰國照配：Herzogenrath, Nordrhein-Westfalen 原文、
    // 座標反查成 Kerkrade, Limburg, Netherlands（國家矛盾＋段全對不上），
    // 但座標在 Herzogenrath 正查範圍框內 → 配，國旗照原文 🇩🇪 不變 🇳🇱
    {
      const parsed = parser.parseAll(
        "### Lucario <:femalesign:1516319198350020819> <:cloudy:1516326933728723075>\n" +
        "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 35 · <:power:1516295294944280777> 2510\n" +
        "<:moveset:1516296788250988604> Bullet Punch / Shadow Ball\n" +
        "Despawns <t:1797780143:R> (<t:1797780143:t>)\n" +
        "🇩🇪 Herzogenrath, Nordrhein-Westfalen, Germany\n" +
        "50.90165,6.08151");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, "Herzogenrath border not mismatched");
      assert.ok(parsed.spawns[0].coord, "Herzogenrath border coord paired");
      assert.strictEqual(parsed.coords[0].geo.countryCode, "NL",
        "Herzogenrath reverse snapped to NL");
      parser.reconcileSpawnGeo(parsed.spawns[0]);
      const out = parser.formatSpawn(parsed.spawns[0], "sig");
      assert.ok(out.includes("🇩🇪 Herzogenrath, Nordrhein-Westfalen"),
        "Herzogenrath flag stays DE: " + out);
      assert.ok(!out.includes("🇳🇱"), "Herzogenrath no NL flag");
      assert.ok(out.includes("50.90165,6.08151"), "Herzogenrath coord shown");
      assert.ok(!out.includes("座標未提供"), "Herzogenrath coord not missing");
    }
    // 國家/省份寫錯照拒：Sultanbeyli, Kocaeli＋Gloucester 兩隻、
    // 座標在 Tuzla, Istanbul，正查 Sultanbeyli, Kocaeli 無結果、
    // 段對不上 → 兩隻都不配、座標列 mismatched（不因邊界救回亂配）
    {
      const parsed = parser.parseAll(
        "### Incineroar <:malesign:1516318602201141329> <:sunny:1516326870264844358>\n" +
        "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 23 · <:power:1516295294944280777> 1969\n" +
        "<:moveset:1516296788250988604> Fire Fang / Darkest Lariat\n" +
        "Despawns <t:1797780616:R> (<t:1797780616:t>)\n" +
        "🇹🇷 Sultanbeyli, Kocaeli, Turkey\n" +
        "### Crobat <:femalesign:1516319198350020819> <:windy:1516327107171455146>\n" +
        "<:IV:1516296225471729727> 100% (15/15/15) · <:level:1516295705927487548> 8 · <:power:1516295294944280777> 596\n" +
        "<:moveset:1516296788250988604> Gust / Shadow Ball\n" +
        "Despawns <t:1797778357:R> (<t:1797778357:t>)\n" +
        "🇬🇧 Gloucester, Gloucestershire, United Kingdom\n" +
        "40.87946,29.31737");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1, "Sultanbeyli/Tuzla mismatched");
      assert.ok(!parsed.spawns[0].coord, "Sultanbeyli coord not paired");
      assert.ok(!parsed.spawns[1].coord, "Gloucester coord not paired");
    }
    // 跨城不配：Taoyuan 原文、座標在 Taipei（地理段對不上、
    // 在 Taoyuan 範圍框外；鄰近城市不用距離門檻判斷）
    {
      const parsed = parser.parseAll(
        "### Ekans <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 30 · <:power:5> 795\n" +
        "🇹🇼 Taoyuan, Taiwan\n25.03300,121.56500");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1, "Taoyuan/Taipei mismatched");
      assert.ok(!parsed.spawns[0].coord, "Taoyuan source Taipei coord not paired");
      const out = parser.formatSpawn(parsed.spawns[0], "sig");
      assert.ok(out.includes("座標未提供"), "Taoyuan/Taipei coord missing");
      assert.ok(!out.includes("𝑼𝑻𝑪"), "Taoyuan/Taipei no UTC");
    }
    // 地名一段對不上、範圍框外也不配（Cergy）
    {
      const parsed = parser.parseAll(
        "### Ekans <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 30 · <:power:5> 795\n" +
        "🇫🇷 Versailles, France\n48.95000,2.00000");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1, "Cergy no-match mismatched");
      assert.ok(!parsed.spawns[0].coord, "Cergy no-match coord not paired");
    }
    // 兩隻鄰近城市、座標集中逆序：Taoyuan／Taipei 各依城市段
    // 配各的座標，不因鄰近就串配
    {
      const parsed = parser.parseAll(
        "### Ekans <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 30 · <:power:5> 795\n" +
        "🇹🇼 Taoyuan, Taiwan\n" +
        "### Ekans <:malesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 31 · <:power:5> 820\n" +
        "🇹🇼 Taipei, Taiwan\n\n25.03300,121.56500\n24.99300,121.30100");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, "Taoyuan/Taipei pair none mismatched");
      assert.strictEqual(parsed.spawns[0].coord.lat, 24.993,
        "Taoyuan spawn gets Taoyuan coord");
      assert.strictEqual(parsed.spawns[1].coord.lat, 25.033,
        "Taipei spawn gets Taipei coord");
    }
    // 州段對上不打正查：Unhošť（Středočeský）／Linz（Rheinland-Pfalz）
    for (const [place, cc, names] of [
      ["🇨🇿 Unhošť, Středočeský, Czech Republic", "CZ",
        [["Červený Újezd", "sub"], ["Central Bohemian Region", "state"]]],
      ["🇩🇪 Linz am Rhein, Rheinland-Pfalz, Germany", "DE",
        [["Remagen", "city"], ["Rhineland-Palatinate", "state"]]],
    ]) {
      const parsed = parser.parseAll(
        "### Blaziken <:malesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 2644\n" +
        place + "\n50.07687,14.17625");
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: names[1][0], stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({ name, kind, weight: 5000 })),
      };
      searchCalls = 0;
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(searchCalls, 0, place + " state match skips forward");
      assert.strictEqual(mismatched.length, 0, place + " not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via state segment");
    }
    // 只寫州名：Texas 原文、州內遠地座標州段對上照配
    {
      const parsed = parser.parseAll(
        ":flag_us: ***Ekans*** <a:23:1> IV100 (A15/D15/S15) **CP795** " +
        "**L30** ♀ (DSP in 23m) - *Texas*\n31.76190,-106.48500");
      parsed.coords[0].geo = {
        countryCode: "US", country: "United States", state: "Texas",
        stateCode: "TX", city: "El Paso", road: "",
        names: [{ name: "El Paso", kind: "city", weight: 7000 },
                { name: "Texas", kind: "state", weight: 5000 }],
      };
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, "Texas-only not mismatched");
      assert.ok(parsed.spawns[0].coord, "Texas-only far in-state paired");
    }
    // 查不到照舊配：反查失敗、正查失敗都不誤殺
    {
      nominatimFail = true;
      const parsed = parser.parseAll(ekans);
      // 座標改一組沒快取的，避免 reverseGeoCache 命中
      parsed.coords[0].lat = 43.640838;
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      nominatimFail = false;
      assert.strictEqual(mismatched.length, 0, "reverse fail not mismatched");
      assert.ok(parsed.spawns[0].coord, "reverse fail keeps pairing");
    }
    {
      searchFail = true;
      // 換未快取的地名（Nice 正查結果已進 forwardGeoCache）
      const parsed = parser.parseAll(ekans.replace("Nice", "Cannes"));
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      searchFail = false;
      assert.strictEqual(mismatched.length, 0, "forward fail not mismatched");
      assert.ok(parsed.spawns[0].coord, "forward fail keeps structural pairing");
    }
    // 多隻結構配對平行驗證：10 隻反查各 300ms、平行 4 路不拖爆，
    // 同地名正查去重只打一次（城市段對上照配）
    {
      const epoch3 = Math.floor(Date.now() / 1000) + 20 * 60;
      const ten = Array.from({ length: 10 }, (_, i) =>
        "### Lucario <:malesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> " + (2400 + i) + "\n" +
        "Despawns <t:" + epoch3 + ":R> (<t:" + epoch3 + ":t>)\n" +
        "🇺🇸 San Marcos, California, United States\n\n" +
        (33.20 + i * 0.01).toFixed(5) + ",-117.16610").join("\n\n");
      const parsed = parser.parseAll(ten);
      nominatimDelayMs = 300;
      searchCalls = 0;
      const t1 = Date.now();
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords, { budgetMs: 20000 });
      const took = Date.now() - t1;
      nominatimDelayMs = 0;
      assert.strictEqual(mismatched.length, 0, "10 structural none mismatched");
      assert.ok(parsed.spawns.every((s) => s.coord), "10 structural all paired");
      assert.ok(searchCalls <= 1, "same place forward deduped, got " + searchCalls);
      assert.ok(took < 3000, "10 structural verify fast, took " + took + "ms");
    }
    // 暴力攻無原文地名：不驗證、不打正查，座標照配補地名
    {
      const parsed = parser.parseAll(
        "Pokemon: Flamigo (973:3285:0:1)\nIV: 15/15/15\nLevel: 31\n" +
        "CP: 2402\nSize: XXL\n\nLocation: 48.804369,2.116533\n" +
        "Timestamp: 17:29:37\nNo cooldown");
      searchCalls = 0;
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(searchCalls, 0, "no-place spawn skips forward");
      assert.strictEqual(mismatched.length, 0, "no-place not mismatched");
      assert.ok(parsed.spawns[0].coord, "no-place coord paired");
    }
    console.log("Geo segment mismatch rejected (Ekans/Versailles/Taoyuan), bbox/state/offline kept ✓");
  }


  // 28) Ekans 同國遠地座標經 webhook handler：不硬配、座標未提供、無 UTC
  {
    _test.geoMemoryCache.delete("43.63090,1.03890");
    _test.forwardMemoryCache.clear();
    redisStore.delete("geo:43.63090,1.03890");
    for (const k of [...redisStore.keys()]) {
      if (k.startsWith("fwd")) redisStore.delete(k);
    }
    nominatimCalls = 0;
    searchCalls = 0;
    const reply = await postEvent(
      ":flag_fr: ***Ekans*** <a:23:396694664734048256>" +
      "<a:shiny:622469442395439135> IV100 (A15/D15/S15) **CP795** " +
      "**L30** ♀ (DSP in 23m30s) - *Nice*\n43.630900,1.038900",
      "token-ekans-webhook", "Uekans");
    const all = reply.messages.map((m) => m.text).join("\n");
    assert.ok(all.includes("#0023 阿柏蛇"), "Ekans parsed: " + all);
    assert.ok(all.includes("座標未提供"), "Ekans webhook coord missing: " + all);
    assert.ok(!all.includes("43.63090,1.03890\n") || all.includes("沒有硬配"),
      "Ekans coord only in mismatch note");
    assert.ok(reply.messages[0].text.includes("沒有硬配"),
      "Ekans mismatch warning first: " + reply.messages[0].text);
    assert.ok(!reply.messages[1].text.includes("𝑼𝑻𝑪"),
      "Ekans webhook no UTC: " + reply.messages[1].text);
    assert.ok(!reply.messages[1].text.includes("𝑳𝒐𝒄𝒂𝒍"),
      "Ekans webhook no local time");
    assert.ok(reply.messages[1].text.endsWith("座標未提供"),
      "Ekans webhook last line missing coord");
    assert.strictEqual(nominatimCalls, 1, "Ekans reverse once");
    assert.strictEqual(searchCalls, 1, "Ekans forward Nice once");
    console.log("Ekans Nice/Gers rejected through webhook ✓");
  }

  // 28b) Pokedex100 邊境 20 公里救回（2027-01-02 使用者改）：
  //      僅限只貼一隻 Pokedex100 格式，座標在原文地點正查中心／
  //      範圍框 20 公里內但段對不上（跨隔壁城市／郡）直接配、
  //      不另送提醒；貼兩隻以上、其他格式、超過 20 公里照舊嚴格拒配。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const swadloon =
      ":flag_us: ***Swadloon*** <a:541:622083814436372511> " +
      "IV100 (A15/D15/S15) **CP1194** **L31** ♀ (DSP in 28m25s) - " +
      "*Weddington, Union County*\n35.072652,-80.763599";
    const tangela =
      ":flag_us: ***Tangela*** <a:114:396695210093969416>" +
      "<a:shiny:622469442395439135> IV100 (A15/D15/S15) **CP2078** " +
      "**L35** ♂ (DSP in 24m) - *Dove Cove, Houston County* - " +
      "**Local time: 22:48**\n32.600764,-83.741079";
    // 單隻 Weddington：反查 Charlotte/Mecklenburg 段全對不上，
    // 正查中心約 5.6 公里（框緣約 1.4 公里）→ 配，顯示照原文
    {
      const parsed = parser.parseAll(swadloon);
      assert.strictEqual(parsed.spawns.length, 1, "Swadloon single");
      assert.ok(parsed.spawns[0].pokedex100, "Swadloon pokedex100 tagged");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, "Weddington border not mismatched");
      assert.ok(parsed.spawns[0].coord, "Weddington border coord paired");
      assert.strictEqual(parsed.spawns[0].pokedexBorderRescued, true,
        "Weddington border rescue flagged");
      assert.ok(parsed.spawns[0].pokedexBorderRescueKm <= 20,
        "Weddington rescue km recorded");
      const km = parser.pokedexBorderRescueKm(
        parsed.spawns[0], parsed.coords[0], parsed.spawns, parsed.coords);
      assert.ok(km !== null && km <= 20, "Weddington within 20km, got " + km);
      parser.reconcileSpawnGeo(parsed.spawns[0]);
      const out = parser.formatSpawn(parsed.spawns[0], "sig");
      assert.ok(out.includes("🇺🇸 Weddington"), "Weddington shown: " + out);
      assert.ok(out.includes("35.07265,-80.76360"), "Weddington coord shown");
      assert.ok(!out.includes("座標未提供"), "Weddington coord not missing");
    }
    // 單隻 Dove Cove：反查 Fort Valley/Peach 段全對不上，
    // 正查中心約 3.7 公里 → 配
    {
      const parsed = parser.parseAll(tangela);
      assert.strictEqual(parsed.spawns.length, 1, "Tangela single");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, "Dove Cove border not mismatched");
      assert.ok(parsed.spawns[0].coord, "Dove Cove border coord paired");
      assert.strictEqual(parsed.spawns[0].pokedexBorderRescued, true,
        "Dove Cove border rescue flagged");
      parser.reconcileSpawnGeo(parsed.spawns[0]);
      const out = parser.formatSpawn(parsed.spawns[0], "sig");
      assert.ok(out.includes("🇺🇸 Dove Cove"), "Dove Cove shown: " + out);
      assert.ok(out.includes("32.60076,-83.74108"), "Dove Cove coord shown");
    }
    // 單隻 10–20 公里：距 Weddington 範圍框約 15.6 公里 → 直接配
    {
      const parsed = parser.parseAll(swadloon.replace(
        "35.072652,-80.763599", "35.200000,-80.760900"));
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0,
        "Weddington 10-20km not mismatched");
      assert.ok(parsed.spawns[0].coord, "Weddington 10-20km coord paired");
      assert.ok(parsed.spawns[0].pokedexBorderRescueKm > 10 &&
        parsed.spawns[0].pokedexBorderRescueKm <= 20,
        "Weddington rescue km 10-20, got " +
        parsed.spawns[0].pokedexBorderRescueKm);
    }
    // 單隻超過 20 公里：距範圍框約 22.2 公里 → 照舊嚴格拒配
    {
      const parsed = parser.parseAll(swadloon.replace(
        "35.072652,-80.763599", "35.260000,-80.760900"));
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1,
        "Weddington >20km mismatched");
      assert.ok(!parsed.spawns[0].coord, "Weddington >20km not paired");
      assert.ok(!parsed.spawns[0].pokedexBorderRescued,
        "Weddington >20km no rescue flag");
    }
    // Pokedex100 貼兩隻：同一組 Weddington 座標不救回、嚴格拒配
    {
      const parsed = parser.parseAll(swadloon + "\n" + tangela);
      assert.strictEqual(parsed.spawns.length, 2, "two pokedex100 spawns");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.ok(!parsed.spawns[0].coord,
        "multi pokedex100 Weddington not rescued");
      assert.ok(!parsed.spawns[1].coord,
        "multi pokedex100 Dove Cove not rescued");
      assert.strictEqual(mismatched.length, 2,
        "multi pokedex100 both coords mismatched");
      assert.ok(!parsed.spawns[0].pokedexBorderRescued &&
        !parsed.spawns[1].pokedexBorderRescued,
        "multi pokedex100 no rescue flag");
    }
    // 其他格式（###）單隻同地點同座標：不救回、嚴格拒配
    {
      const parsed = parser.parseAll(
        "### Swadloon <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 31 · <:power:5> 1194\n" +
        "🇺🇸 Weddington, Union County, United States\n" +
        "35.072652,-80.763599");
      assert.ok(!parsed.spawns[0].pokedex100, "### format not pokedex100");
      const mismatched = await parser.assignCoordsVerified(
        parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 1, "### Weddington mismatched");
      assert.ok(!parsed.spawns[0].coord, "### Weddington coord not paired");
      assert.ok(!parsed.spawns[0].pokedexBorderRescued,
        "### format no rescue flag");
    }
    // 超過 20 公里：Ekans Nice/Gers 單隻 Pokedex100 照拒（27 已驗），
    // 這裡再驗救回距離函數回 null
    {
      const parsed = parser.parseAll(
        ":flag_fr: ***Ekans*** <a:23:1> IV100 (A15/D15/S15) **CP795** " +
        "**L30** ♀ (DSP in 23m) - *Borriglione, Nice*\n43.630838,1.038845");
      await parser.assignCoordsVerified(parsed.spawns, parsed.coords);
      assert.ok(!parsed.spawns[0].coord, "Ekans >20km not rescued");
      assert.ok(!parsed.spawns[0].pokedexBorderRescued,
        "Ekans >20km no rescue flag");
      assert.strictEqual(parser.pokedexBorderRescueKm(
        parsed.spawns[0], parsed.coords[0], parsed.spawns, parsed.coords),
        null, "Ekans rescue km null");
    }
    // 經 webhook handler：單隻 Swadloon 配上座標、給 UTC
    {
      _test.geoMemoryCache.delete("35.07265,-80.76360");
      _test.forwardMemoryCache.clear();
      redisStore.delete("geo:35.07265,-80.76360");
      for (const k of [...redisStore.keys()]) {
        if (k.startsWith("fwd")) redisStore.delete(k);
      }
      const reply = await postEvent(swadloon, "token-weddington", "Uwedd");
      const all = reply.messages.map((m) => m.text).join("\n");
      assert.ok(all.includes("🇺🇸 Weddington"), "webhook Weddington: " + all);
      assert.ok(all.includes("35.07265,-80.76360"),
        "webhook Weddington coord: " + all);
      assert.ok(!all.includes("座標未提供"),
        "webhook Weddington coord not missing: " + all);
      assert.ok(reply.messages[0].text.includes("𝑼𝑻𝑪-5"),
        "webhook Weddington UTC-5: " + reply.messages[0].text);
      // 2027-01-02 使用者定：邊境救回直接配，不另送提醒
      assert.strictEqual(reply.messages.length, 1,
        "border rescue sends spawn only, no reminder");
      assert.ok(!all.includes("邊境配對") &&
        !all.includes("飛過去前請先查看確認"),
        "border rescue no reminder text");
    }
    // 正常配對的單隻 Pokedex100：不提醒、只回一則
    {
      const reply = await postEvent(
        ":flag_us: ***Mudkip*** <a:258:123> IV62 (A0/D14/S14) " +
        "**CP485** **L17** ♂ (DSP in 26m) - *Richardson, Dallas County*\n" +
        "32.933107,-96.749693", "token-normal-pokedex", "Unormal");
      assert.strictEqual(reply.messages.length, 1,
        "normal pokedex100 single: one message");
      assert.ok(!reply.messages[0].text.includes("邊境配對"),
        "normal pokedex100 no border note");
    }
    // 每批 5 則上限：6 筆解析 → 第一批 5 筆、第二批 1 筆
    {
      const six = Array.from({ length: 6 }, (_, i) => "spawn" + i);
      const batches = _test.buildMessageBatches(six, [], null);
      assert.deepStrictEqual(batches.map((b) => b.length), [5, 1],
        "spawns overflow batches");
      assert.strictEqual(batches[0][0].text, "spawn0");
      assert.strictEqual(batches[0][4].text, "spawn4");
      assert.strictEqual(batches[1][0].text, "spawn5");
    }
    console.log("Pokedex100 single border 20km rescue no reminder, multi/other/>20km strict ✓");
  }

  // 29) 每個國家地名寫法核對（2026-12-20）：當地名／舊名／縮寫
  //     對上座標反查英文名，逐區代表例；別名表完整性（無重複、
  //     無別名鏈、key 都查得到）也一併驗。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const alias = parser.placeSegAlias;
    assert.ok(Object.keys(alias).length >= 18600,
      "alias table expanded, got " + Object.keys(alias).length);
    for (const [k, v] of Object.entries(alias)) {
      assert.strictEqual(parser.placeSegNorm(k), v,
        "alias key reachable " + k + " -> " + v);
      assert.ok(!alias[v] || alias[v] === v,
        "no alias chain " + k + " -> " + v + " -> " + alias[v]);
    }
    const cases = [
      // 歐洲
      ["🇷🇸 Beograd, Serbia", "RS", [["Belgrade", "city"]]],
      ["🇸🇰 Pressburg, Slovakia", "SK", [["Bratislava", "city"]]],
      ["🇸🇮 Laibach, Slovenia", "SI", [["Ljubljana", "city"]]],
      ["🇧🇾 Homyel, Belarus", "BY", [["Gomel", "city"]]],
      ["🇧🇪 Oostende, Belgium", "BE", [["Ostend", "city"]]],
      ["🇧🇬 Bourgas, Bulgaria", "BG", [["Burgas", "city"]]],
      ["🇭🇷 Fiume, Croatia", "HR", [["Rijeka", "city"]]],
      ["🇨🇾 Lefkosia, Cyprus", "CY", [["Nicosia", "city"]]],
      ["🇨🇿 Brünn, Czech Republic", "CZ", [["Brno", "city"]]],
      ["🇩🇰 Elsinore, Denmark", "DK", [["Helsingør", "city"]]],
      ["🇪🇪 Reval, Estonia", "EE", [["Tallinn", "city"]]],
      ["🇫🇮 Esbo, Finland", "FI", [["Espoo", "city"]]],
      ["🇫🇷 Strassburg, France", "FR", [["Strasbourg", "city"]]],
      ["🇩🇪 Brunswick, Germany", "DE", [["Braunschweig", "city"]]],
      ["🇬🇷 Patras, Greece", "GR", [["Patra", "city"]]],
      ["🇭🇺 Fünfkirchen, Hungary", "HU", [["Pécs", "city"]]],
      ["🇮🇪 Corcaigh, Ireland", "IE", [["Cork", "city"]]],
      ["🇽🇰 Prishtina, Kosovo", "XK", [["Pristina", "city"]]],
      ["🇱🇻 Libau, Latvia", "LV", [["Liepāja", "city"]]],
      ["🇱🇹 Wilno, Lithuania", "LT", [["Vilnius", "city"]]],
      ["🇲🇩 Kishinev, Moldova", "MD", [["Chisinau", "city"]]],
      ["🇲🇪 Titograd, Montenegro", "ME", [["Podgorica", "city"]]],
      ["🇲🇰 Üsküp, North Macedonia", "MK", [["Skopje", "city"]]],
      ["🇳🇴 Christiania, Norway", "NO", [["Oslo", "city"]]],
      ["🇵🇱 Bromberg, Poland", "PL", [["Bydgoszcz", "city"]]],
      ["🇷🇴 Kronstadt, Romania", "RO", [["Brașov", "city"]]],
      ["🇷🇺 Königsberg, Russia", "RU", [["Kaliningrad", "city"]]],
      ["🇪🇸 Bilbo, Spain", "ES", [["Bilbao", "city"]]],
      ["🇸🇪 Scania, Sweden", "SE", [["Skåne", "state"]]],
      ["🇨🇭 Bâle, Switzerland", "CH", [["Basel", "city"]]],
      ["🇺🇦 Krivoy Rog, Ukraine", "UA", [["Kryvyi Rih", "city"]]],
      ["🇦🇲 Erevan, Armenia", "AM", [["Yerevan", "city"]]],
      ["🇦🇿 Baki, Azerbaijan", "AZ", [["Baku", "city"]]],
      ["🇦🇱 Durazzo, Albania", "AL", [["Durrës", "city"]]],
      // 亞洲
      ["🇧🇩 Dacca, Bangladesh", "BD", [["Dhaka", "city"]]],
      ["🇹🇭 Korat, Thailand", "TH", [["Nakhon Ratchasima", "city"]]],
      ["🇮🇩 Semarang, Jawa Tengah, Indonesia", "ID",
        [["Semarang", "city"], ["Central Java", "state"]]],
      ["🇨🇳 Amoy, Fujian, China", "CN",
        [["Xiamen", "city"], ["Fujian", "state"]]],
      ["🇮🇳 Vizag, India", "IN", [["Visakhapatnam", "city"]]],
      ["🇰🇿 Alma-Ata, Kazakhstan", "KZ", [["Almaty", "city"]]],
      ["🇰🇬 Frunze, Kyrgyzstan", "KG", [["Bishkek", "city"]]],
      ["🇲🇾 Melaka, Malaysia", "MY", [["Malacca", "city"]]],
      ["🇲🇲 Moulmein, Myanmar", "MM", [["Mawlamyine", "city"]]],
      ["🇰🇷 Inchon, South Korea", "KR", [["Incheon", "city"]]],
      ["🇹🇼 Quemoy, Taiwan", "TW", [["Kinmen", "city"]]],
      ["🇹🇯 Stalinabad, Tajikistan", "TJ", [["Dushanbe", "city"]]],
      ["🇹🇲 Ashkhabad, Turkmenistan", "TM", [["Ashgabat", "city"]]],
      ["🇺🇿 Karshi, Uzbekistan", "UZ", [["Qarshi", "city"]]],
      ["🇵🇰 Lyallpur, Pakistan", "PK", [["Faisalabad", "city"]]],
      ["🇰🇭 Kampong Som, Cambodia", "KH", [["Sihanoukville", "city"]]],
      // 中東
      ["🇪🇬 Al Qahira, Egypt", "EG", [["Cairo", "city"]]],
      ["🇮🇷 Esfahan, Iran", "IR", [["Isfahan", "city"]]],
      ["🇮🇶 Arbil, Iraq", "IQ", [["Erbil", "city"]]],
      ["🇮🇱 Akko, Israel", "IL", [["Acre", "city"]]],
      ["🇱🇧 Beyrouth, Lebanon", "LB", [["Beirut", "city"]]],
      ["🇸🇦 Makkah, Saudi Arabia", "SA", [["Mecca", "city"]]],
      ["🇸🇾 Dimashq, Syria", "SY", [["Damascus", "city"]]],
      ["🇹🇷 Antioch, Turkey", "TR", [["Antakya", "city"]]],
      ["🇾🇪 Al Hudaydah, Yemen", "YE", [["Hodeidah", "city"]]],
      // 非洲
      ["🇩🇿 Wahran, Algeria", "DZ", [["Oran", "city"]]],
      ["🇦🇴 Nova Lisboa, Angola", "AO", [["Huambo", "city"]]],
      ["🇨🇩 Leopoldville, DR Congo", "CD", [["Kinshasa", "city"]]],
      ["🇪🇹 Nazret, Ethiopia", "ET", [["Adama", "city"]]],
      ["🇨🇮 Abidjan, Côte d'Ivoire", "CI", [["Abidjan", "city"]]],
      ["🇱🇾 Tarablus, Libya", "LY", [["Tripoli", "city"]]],
      ["🇲🇬 Tamatave, Madagascar", "MG", [["Toamasina", "city"]]],
      ["🇲🇱 Tombouctou, Mali", "ML", [["Timbuktu", "city"]]],
      ["🇲🇦 Dar el Beida, Morocco", "MA", [["Casablanca", "city"]]],
      ["🇲🇿 Lourenço Marques, Mozambique", "MZ", [["Maputo", "city"]]],
      ["🇿🇦 Kaapstad, South Africa", "ZA", [["Cape Town", "city"]]],
      ["🇿🇼 Umtali, Zimbabwe", "ZW", [["Mutare", "city"]]],
      ["🇬🇲 Bathurst, Gambia", "GM", [["Banjul", "city"]]],
      ["🇸🇴 Xamar, Somalia", "SO", [["Mogadishu", "city"]]],
      // 美洲
      ["🇲🇽 Toluca, Estado de México, Mexico", "MX",
        [["Toluca", "city"], ["State of Mexico", "state"]]],
      ["🇨🇺 La Habana, Cuba", "CU", [["Havana", "city"]]],
      ["🇬🇹 Xela, Guatemala", "GT", [["Quetzaltenango", "city"]]],
      ["🇵🇪 Cuzco, Peru", "PE", [["Cusco", "city"]]],
      ["🇨🇦 Terre-Neuve-et-Labrador, Canada", "CA",
        [["Newfoundland and Labrador", "state"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    // 2026-12-27 補足：& 形式、郡縮寫、方向倒置、亞洲舊拼、國家名換旗
    for (const [variant, canonical] of [
      ["Tyne & Wear", "Tyne and Wear"], ["East Cheshire", "Cheshire East"],
      ["Northants", "Northamptonshire"], ["Wilts", "Wiltshire"],
      ["Brighton & Hove", "Brighton and Hove"], ["Contae Chorcaí", "Cork"],
      ["Siaoliuciou", "Xiaoliuqiu"], ["Hachiodi", "Hachioji"],
      ["Cholla", "Jeolla"], ["Johore", "Johor"], ["Acheh", "Aceh"],
      ["Edomex", "State of Mexico"], ["Habana", "Havana"],
      ["Waltair", "Visakhapatnam"], ["Dahomey", "Benin"],
      ["Funabasi", "Funabashi"], ["Chureki", "Zhongli"],
      ["Salonika", "Thessaloniki"], ["Basses-Alpes", "Alpes-de-Haute-Provence"],
      ["Eschikagou", "Chicago"], ["Dansalan", "Marawi"],
    ]) assert.strictEqual(parser.placeSegNorm(variant),
      parser.placeSegNorm(canonical), variant + " = " + canonical);
    for (const [place, flag, city] of [
      ["Tehran, Iran", "🇮🇷", "Tehran"], ["Taipa, Macau", "🇲🇴", "Taipa"],
      ["Andorra la Vella, Andorra", "🇦🇩", "Andorra la Vella"],
      ["Mbabane, Eswatini", "🇸🇿", "Mbabane"],
      ["München, Deutschland", "🇩🇪", "München"],
      ["Holland, Michigan, United States", "🇺🇸", "Holland, Michigan"],
    ]) {
      const parsed = parser.parseAll(
        "### Pikachu <:malesign:1>\n<:IV:1> 100% (15/15/15) · " +
        "<:level:1> 35 · <:power:1> 938\n" + place + "35.00000,51.00000");
      assert.strictEqual(parsed.spawns[0].flag, flag, place + " flag");
      assert.strictEqual(parsed.spawns[0].city, city, place + " city kept");
    }
    for (const [a, b] of [["AnnArbor", "Ann Arbor"],
      ["Tyne & Wear", "Tyne and Wear"], ["East Cheshire", "Cheshire East"],
      ["PetalingJaya", "Petaling Jaya"], ["Bosnia Herzegovina", "Bosnia and Herzegovina"]])
      assert.ok(parser.placeSegMatch(a, b), a + " ~ " + b);
    assert.ok(!parser.placeSegMatch("Holmes Chapel", "Brereton"),
      "different villages still not match");
    console.log("Place alias pairing every country (Europe/Asia/Middle East/Africa/Americas) ✓");
  }

  // 30) 形態括號不是城市＋座標位置任意：
  //     Geodude Sugar Grove IL／Smoliv Chesapeake VA／
  //     Shellos (East Sea) Buzō Saitama，座標在最後集中逆序、
  //     最前面集中、交錯在每隻下面、自帶但配錯、混合位置，
  //     都依地理段配對，城市不被 East Sea 蓋掉。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const GEO3 = {
      "41.76900,-88.45200": ["US", [["Sugar Grove", "city"],
        ["Kane County", "county"], ["Illinois", "state"]]],
      "36.76800,-76.28700": ["US", [["Chesapeake", "city"],
        ["Virginia", "state"]]],
      "35.90000,139.60000": ["JP", [["Buzō", "city"], ["Saitama", "state"]]],
    };
    const spawnsText = [
      "### Geodude <:malesign:1>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 1000\n" +
      "<:moveset:6> Rock Throw / Stone Edge\n" +
      "🇺🇸 Sugar Grove, Illinois, United States",
      "### Smoliv <:femalesign:1>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 900\n" +
      "<:moveset:6> Tackle / Energy Ball\n" +
      "🇺🇸 Chesapeake, Virginia, United States",
      "### Shellos (East Sea) <:femalesign:1>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 800\n" +
      "<:moveset:6> Mud Slap / Water Pulse\n" +
      "🇯🇵 Buzō, Saitama, Japan",
    ];
    const C = ["41.76900,-88.45200", "36.76800,-76.28700", "35.90000,139.60000"];
    const variants = {
      // 座標集中在最後、逆序
      end: spawnsText.join("\n") + "\n\n" + [C[2], C[1], C[0]].join("\n"),
      // 座標集中在最前面、逆序（不可變成假的一筆）
      front: [C[2], C[1], C[0]].join("\n") + "\n" + spawnsText.join("\n"),
      // 交錯：每隻下面自己的座標
      interleaved: spawnsText.map((s, i) => s + "\n" + C[i]).join("\n"),
      // 自帶但配錯：Geodude 下面放 Chesapeake、Smoliv 下面放
      // Sugar Grove，位置不可信任，依地理段換回來
      swapped: spawnsText[0] + "\n" + C[1] + "\n" +
               spawnsText[1] + "\n" + C[0] + "\n" +
               spawnsText[2] + "\n" + C[2],
      // 混合：一組在最前、一組在怪之間、一組在最後
      mixed: C[2] + "\n" + spawnsText[0] + "\n" + C[0] + "\n" +
             spawnsText[1] + "\n" + spawnsText[2] + "\n" + C[1],
      // 座標集中在中間（第一隻之後）
      middle: spawnsText[0] + "\n\n" + [C[1], C[2], C[0]].join("\n") +
              "\n" + spawnsText[1] + "\n" + spawnsText[2],
    };
    for (const [name, text] of Object.entries(variants)) {
      const parsed = parser.parseAll(text);
      assert.strictEqual(parsed.spawns.length, 3,
        name + " three spawns, no phantom");
      assert.deepStrictEqual(parsed.spawns.map((s) => s.city),
        ["Sugar Grove, Illinois", "Chesapeake, Virginia", "Buzō, Saitama"],
        name + " cities (East Sea is form, not city)");
      assert.strictEqual(parsed.coords.length, 3, name + " three coords");
      for (const co of parsed.coords) {
        const key = co.lat.toFixed(5) + "," + co.lon.toFixed(5);
        const [cc, names] = GEO3[key];
        co.geo = {
          countryCode: cc, country: "", state: "", stateCode: "",
          city: names[0][0], road: "",
          names: names.map(([n, kind]) => ({
            name: n, kind, weight: kind === "city" ? 20000 : 5000,
          })),
        };
      }
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, name + " none mismatched");
      assert.strictEqual(parsed.spawns[0].coord.lat, 41.769,
        name + " Geodude gets Sugar Grove coord");
      assert.strictEqual(parsed.spawns[1].coord.lat, 36.768,
        name + " Smoliv gets Chesapeake coord");
      assert.strictEqual(parsed.spawns[2].coord.lat, 35.9,
        name + " Shellos gets Buzo coord");
      const out = parser.formatSpawn(parsed.spawns[2], "sig");
      assert.ok(out.includes("無殼海兔（東海）"), name + " Shellos form kept: " + out);
      assert.ok(out.includes("Buzō, Saitama"), name + " Shellos place: " + out);
    }
    // 其他括號形態也不當城市
    for (const [heading, place] of [
      ["### Burmy (Plant Cloak) <:femalesign:1>", "🇯🇵 Toyonaka, Osaka, Japan"],
      ["### Giratina (Origin Forme) <:malesign:1>", "🇺🇸 Bedford, Texas, United States"],
      ["### Rotom (Heat) ⚲", "🇬🇧 London, United Kingdom"],
      ["### Vivillon (Continental) <:femalesign:1>", "🇫🇷 Versailles, France"],
      ["### Pumpkaboo (Super) <:femalesign:1>", "🇺🇸 Midland, Texas, United States"],
      ["### Shellos (West Sea) <:malesign:1>", "🇯🇵 Toyonaka, Osaka, Japan"],
      ["### Gastrodon (East Sea) <:femalesign:1>", "🇯🇵 Buzō, Saitama, Japan"],
    ]) {
      const parsed = parser.parseAll(
        heading + "\n<:IV:3> 100% (15/15/15) · <:level:4> 35 · " +
        "<:power:5> 1000\n" + place + "\n10.00000,20.00000");
      assert.ok(parsed.spawns[0].city &&
        !/cloak|forme|heat|continental|super|sea/i.test(parsed.spawns[0].city),
        heading + " form not city, got " + parsed.spawns[0].city);
    }
    console.log("Form parentheses not city + coords front/middle/end/interleaved/swapped/mixed ✓");
  }

  // 座標四捨五入五位：十進位字串進位，不受浮點誤差
  // （0.040635 的 toFixed(5) 誤給 0.04063，正確 0.04064）
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.strictEqual(parser.roundCoord5("0.040635"), "0.04064");
    assert.strictEqual(parser.roundCoord5("51.560969"), "51.56097");
    assert.strictEqual(parser.roundCoord5("-0.040635"), "-0.04064");
    assert.strictEqual(parser.roundCoord5("-88.443305"), "-88.44331");
    assert.strictEqual(parser.roundCoord5("36.12"), "36.12000");
    assert.strictEqual(parser.roundCoord5("36"), "36.00000");
    assert.strictEqual(parser.roundCoord5("-88"), "-88.00000");
    assert.strictEqual(parser.roundCoord5("41.80768"), "41.80768");
    assert.strictEqual(parser.roundCoord5("89.999995"), "90.00000");
    assert.strictEqual(parser.roundCoord5("-0.000001"), "0.00000");
    // 暴力攻X 原例整筆輸出
    const parsed = parser.parseAll(
      "Pokemon: Poochyena (261:1367:0:2)\nIV: 15/15/15\nLevel: 30\n" +
      "CP: 581\nSize: XXL\n\nLocation: 51.560969,0.040635\n" +
      "Timestamp: 20:37:34\nNo cooldown");
    assert.strictEqual(parsed.coords.length, 1, "Poochyena coord parsed");
    parser.assignCoords(parsed.spawns, parsed.coords);
    const out = parser.formatSpawn(parsed.spawns[0], "sig");
    assert.ok(out.endsWith("51.56097,0.04064"),
      "Poochyena coord half-up 5dp: " + out);
    console.log("Coordinate half-up rounding 5dp (decimal string) ✓");
  }

  // Encounter Ping 標頭（使用者名稱＋標題）不是怪，不可自成假的一筆推走座標
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const parsed = parser.parseAll(
      "tam102378\nEncounter Ping!\n" +
      "Pokemon: Gastly (92:1038:0:1)\nIV: 15/15/15\nLevel: 35\nCP: 1141\n\n" +
      "Location: 22.583682,88.353947\nTimestamp: 21:25:13\nCooldown end: 23:12:11\n" +
      "圖片\ntam102378\nEncounter Ping!\n" +
      "Pokemon: Delibird (225:2671:0:1)\nIV: 15/15/15\nLevel: 35\nCP: 1016\n\n" +
      "Location: 27.665703,-97.340136\nTimestamp: 21:25:14\nCooldown end: 23:12:11");
    assert.strictEqual(parsed.spawns.length, 2,
      "Encounter Ping headers make no bogus spawn: " + parsed.spawns.length);
    parser.assignCoords(parsed.spawns, parsed.coords);
    const gastly = parser.formatSpawn(parsed.spawns[0], "sig");
    const delibird = parser.formatSpawn(parsed.spawns[1], "sig");
    assert.ok(gastly.includes("#0092 鬼斯") && gastly.endsWith("22.58368,88.35395"),
      "Gastly keeps own coord: " + gastly);
    assert.ok(delibird.includes("#0225 信使鳥（蝴蝶結）") &&
      delibird.endsWith("27.66570,-97.34014"),
      "Delibird keeps own coord: " + delibird);
    console.log("Encounter Ping header strip ✓");
  }

  // 暴力攻X 快查國旗（2027-01-02 使用者定案）：33 筆
  // RainbowPogo999 Encounter Ping! 4 路平行首查、總等待上限
  // 7 秒，查到補國旗地名、查不到只剩 UTC／Local time，
  // 不進備援／節流恢復輪次；成功進快取、失敗不進快取。
  // 混合批次有地名怪照舊嚴格配對；相片等其他無地名格式
  // 照舊進恢復輪次，暴力攻失敗不拖住它。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const nzGeo = { countryCode: "NZ", country: "New Zealand",
      city: "Whangarei",
      hierarchy: [{ name: "Kauri", rank: 1, kind: "locality" },
                  { name: "Whangarei", rank: 3, kind: "city" }],
      names: [{ name: "Kauri", kind: "sub", weight: 30000 },
              { name: "Whangarei", kind: "city", weight: 20000 }],
      displayName: "Kauri, Whangarei, New Zealand" };
    const mk33 = (lat0, lon0) => Array.from({ length: 33 }, (_, i) =>
      "RainbowPogo999\nEncounter Ping!\n" +
      "Pokemon: Treecko (252:1349:0:1)\nIV: 100% (15/15/15)\n" +
      "Level: " + (1 + (i % 35)) + "\nCP: " + (100 + i) +
      "\nLocation: " + (lat0 + i * 0.001).toFixed(6) + "," +
      (lon0 + i * 0.001).toFixed(6) +
      "\nTimestamp: 09:31:00\nNo cooldown").join("\n");
    const text33 = mk33(-36.646849, 173.313065);
    const parsed33 = parser.parseAll(text33);
    assert.strictEqual(parsed33.spawns.length, 33, "33 polygonX spawns");
    assert.strictEqual(parsed33.coords.length, 33, "33 polygonX coords");
    assert.ok(parsed33.spawns.every((sp) => sp.polygonX),
      "33 polygonX detected");
    let reverseCalls = 0, recoveryCalls = 0, inFlight = 0, maxInFlight = 0;
    const t33 = Date.now();
    const mismatched33 = await parser.assignCoordsVerified(
      parsed33.spawns, parsed33.coords, {
        reverseGeocode: async () => {
          const n = ++reverseCalls;
          maxInFlight = Math.max(maxInFlight, ++inFlight);
          await new Promise((r) => setTimeout(r, 20));
          inFlight--;
          return n <= 20 ? nzGeo : null; // 前 20 成功、後 13 快速失敗
        },
        reverseGeocodeFallback: async () => { recoveryCalls++; return nzGeo; },
        forwardGeocode: async () => { recoveryCalls++; return null; },
      });
    assert.strictEqual(reverseCalls, 33,
      "33 polygonX first attempts only, no retries");
    assert.strictEqual(maxInFlight, 4,
      "33 polygonX concurrency 4");
    assert.strictEqual(recoveryCalls, 0,
      "33 polygonX zero fallback/forward recovery calls");
    assert.strictEqual(mismatched33.length, 0, "33 polygonX none mismatched");
    assert.ok(Date.now() - t33 < 1000,
      "33 polygonX fast-fail batch fast, took " + (Date.now() - t33) + "ms");
    parsed33.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    const outputs33 = parsed33.spawns.map((sp) =>
      parser.formatSpawn(sp, "sig"));
    outputs33.forEach((out, i) => {
      if (i < 20) {
        assert.ok(out.includes("🇳🇿 Kauri, Whangarei"),
          "polygonX " + i + " flag/place supplemented: " + out);
      } else {
        assert.ok(!/[\u{1F1E6}-\u{1F1FF}]{2}/u.test(out) &&
                  out.includes("𝑼𝑻𝑪+13") &&
                  /\d\d:\d\d𝑳𝑻/.test(out),
          "polygonX " + i + " failed lookup, UTC/local only: " + out);
      }
    });
    assert.ok(outputs33[0].endsWith("-36.64685,173.31307"),
      "polygonX coord kept: " + outputs33[0]);

    // 快取：同批再貼，成功 20 筆命中快取不重查，失敗 13 筆
    // 不進快取、只再首查一次（仍不進恢復）
    const again33 = parser.parseAll(text33);
    let againCalls = 0;
    await parser.assignCoordsVerified(again33.spawns, again33.coords, {
      reverseGeocode: async () => { againCalls++; return null; },
      reverseGeocodeFallback: async () => { recoveryCalls++; return nzGeo; },
      forwardGeocode: async () => { recoveryCalls++; return null; },
    });
    assert.strictEqual(againCalls, 13,
      "cached successes not requeried, failures first-attempt only");
    assert.strictEqual(recoveryCalls, 0, "still zero recovery calls");
    again33.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    assert.ok(parser.formatSpawn(again33.spawns[0], "sig")
      .includes("🇳🇿 Kauri, Whangarei"), "cached flag/place retained");

    // 全成功：33 筆全有國旗
    const ok33 = parser.parseAll(mk33(-36.500000, 173.200000));
    let okCalls = 0;
    await parser.assignCoordsVerified(ok33.spawns, ok33.coords, {
      reverseGeocode: async () => { okCalls++; return nzGeo; },
      reverseGeocodeFallback: async () => { recoveryCalls++; return null; },
      forwardGeocode: async () => { recoveryCalls++; return null; },
    });
    assert.strictEqual(okCalls, 33, "all-success 33 first attempts");
    ok33.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    assert.ok(ok33.spawns.every((sp) =>
      parser.formatSpawn(sp, "sig").includes("🇳🇿 Kauri, Whangarei")),
      "all-success 33 all flag/place");

    // 混合結構批次：暴力攻快查補國旗，有地名怪照舊反查嚴格配對
    const mixedPx = parser.parseAll(
      "RainbowPogo999\nEncounter Ping!\n" +
      "Pokemon: Treecko (252:1349:0:1)\nIV: 100% (15/15/15)\n" +
      "Level: 31\nCP: 812\nLocation: -36.64000,173.31000\n" +
      "Timestamp: 09:31:00\nNo cooldown\n" +
      "### Lucario <:malesign:1>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 2400\n" +
      "🇺🇸 San Marcos, California, United States\n33.52000,-117.16610");
    const mixedReverse = [];
    await parser.assignCoordsVerified(mixedPx.spawns, mixedPx.coords, {
      reverseGeocode: async (co) => {
        mixedReverse.push(parser.formatCoord(co));
        if (co.lat < 0) return nzGeo;
        return { countryCode: "US", country: "United States",
                 city: "San Marcos", state: "California", stateCode: "CA",
                 names: [{ name: "San Marcos", kind: "city", weight: 7000 },
                         { name: "California", kind: "state", weight: 5000 }],
                 displayName: "San Marcos, California, United States" };
      },
      reverseGeocodeFallback: async () => null,
      forwardGeocode: async () => null,
    });
    assert.deepStrictEqual(mixedReverse.sort(),
      ["-36.64000,173.31000", "33.52000,-117.16610"],
      "mixed batch polygonX + named both reverse-geocoded");
    mixedPx.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    assert.ok(parser.formatSpawn(mixedPx.spawns[0], "sig")
      .includes("🇳🇿 Kauri, Whangarei"), "mixed polygonX flag/place");
    assert.ok(parser.formatSpawn(mixedPx.spawns[1], "sig")
      .includes("🇺🇸 San Marcos"), "mixed named flag/place retained");

    // 混合暴力攻（失敗）＋其他無地名（首查失敗→備援恢復）：
    // 備援只打其他無地名那組，暴力攻不進恢復、不拖住它
    const mixedRec = parser.parseAll(
      "RainbowPogo999\nEncounter Ping!\n" +
      "Pokemon: Treecko (252:1349:0:1)\nIV: 100% (15/15/15)\n" +
      "Level: 31\nCP: 812\nLocation: -36.63000,173.30000\n" +
      "Timestamp: 09:31:00\nNo cooldown\n" +
      "Treecko IV100 (A15/D15/S15)\nLevel: 31\nCP: 812\n" +
      "Location: -36.62000,173.29000");
    const fallbackCoords = [];
    await parser.assignCoordsVerified(mixedRec.spawns, mixedRec.coords, {
      reverseGeocode: async () => null,
      reverseGeocodeFallback: async (co) => {
        fallbackCoords.push(parser.formatCoord(co));
        return nzGeo;
      },
      forwardGeocode: async () => null,
      geoRetryDelayMs: 0, reversePacingMs: 0,
    });
    assert.deepStrictEqual(fallbackCoords, ["-36.62000,173.29000"],
      "recovery only for non-polygonX no-place coord");
    mixedRec.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    assert.ok(!parser.formatSpawn(mixedRec.spawns[0], "sig").includes("🇳🇿"),
      "mixed polygonX failure no flag, no recovery");
    assert.ok(parser.formatSpawn(mixedRec.spawns[1], "sig")
      .includes("🇳🇿 Kauri, Whangarei"),
      "other no-place recovered flag/place");

    // 其他無地名格式（非暴力攻）照舊反查補國旗地名
    const other = parser.parseAll(
      "Treecko IV100 (A15/D15/S15)\nLevel: 31\nCP: 812\n" +
      "Location: -36.61000,173.28000");
    assert.ok(!other.spawns[0].polygonX, "plain no-place not polygonX");
    let otherCalls = 0;
    await parser.assignCoordsVerified(other.spawns, other.coords, {
      reverseGeocode: async () => { otherCalls++; return nzGeo; },
      reverseGeocodeFallback: async () => null,
      forwardGeocode: async () => null,
    });
    assert.strictEqual(otherCalls, 1, "other no-place still reverse-geocodes");
    parser.reconcileSpawnGeo(other.spawns[0]);
    assert.ok(parser.formatSpawn(other.spawns[0], "sig")
      .includes("🇳🇿 Kauri, Whangarei"),
      "other no-place flag/place supplemented");
    console.log("PolygonX fast-flag 33 partial/all/cache + mixed recovery ✓");
  }

  // PokeHub 頻道：Get VIP／🅟🅞🅚🅔🅗🅤🅑／Click on __Reveal__ for
  // Coordinates 是尾巴殘留，__Reveal__ 不可搶在國旗地點行前當城市；
  // 名稱行尾 (XXL) 是體型另出一行，不是小火馬（XXL）形態
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const parsed = parser.parseAll(
      "<a:shiny:633733496212422691> <a:ponyta_normal:1547438124118839386> ****Ponyta**** <:female:633404938633871445> (XXL)\n" +
      "<a:LV:782460026840547358> **29** | <a:CP:782460147397820467> **1406** | <a:IV:782460084726398996> **💯%** (15/15/15)\n" +
      "<:Ms:782473489138974760> Ember / Flame Wheel\n" +
      "<:Dsp:782473534458036224> <t:1798173579:R> (<t:1798173579:T>)\n" +
      "🇺🇸 New Territory, United States\n" +
      "**Get VIP** ⭐ <https://www.patreon.com/pokehub>\n" +
      "<a:___:782554009750863882><a:___:782554009750863882><a:___:782554009750863882> 🅟🅞🅚🅔🅗🅤🅑 <a:___:782554009750863882><a:___:782554009750863882><a:___:782554009750863882>\n" +
      "⬇️ **Click on __Reveal__ for Coordinates**\n" +
      "29.599824,-95.684708",
      1798173579 * 1000 - 24.5 * 60000);
    assert.strictEqual(parsed.spawns.length, 1,
      "PokeHub one spawn: " + parsed.spawns.length);
    assert.strictEqual(parsed.spawns[0].city, "New Territory",
      "PokeHub place not Reveal: " + parsed.spawns[0].city);
    assert.strictEqual(parsed.spawns[0].flag, "🇺🇸",
      "PokeHub flag US: " + parsed.spawns[0].flag);
    const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
    assert.strictEqual(mismatched.length, 0,
      "PokeHub coord paired: " + JSON.stringify(mismatched));
    const out = parser.formatSpawn(parsed.spawns[0], "sig");
    assert.ok(out.includes("✨ #0077 小火馬 पोनीटा ♀ 🔥"),
      "PokeHub Ponyta head, no XXL form: " + out);
    assert.ok(!out.includes("小火馬（XXL）") && /^XXL$/m.test(out),
      "PokeHub XXL own line: " + out);
    assert.ok(out.includes("🔥火花 / 🔥火焰輪") &&
      out.includes("⏰ 24 मिनट में गायब होगा ⏰"),
      "PokeHub moves/minutes: " + out);
    assert.ok(out.includes("🇺🇸 New Territory") &&
      !/Reveal|Get VIP|POKEHUB|🅟/i.test(out),
      "PokeHub residue not place/output: " + out);
    assert.ok(out.endsWith("29.59982,-95.68471"),
      "PokeHub coord 5dp: " + out);
    console.log("PokeHub Reveal residue + place + XXL ✓");
  }

  // 解析紀錄：怪訊解析有 log＋Redis parse-log，署名登記不記
  {
    const logs = [];
    const origLog = console.log;
    console.log = (...a) => logs.push(a.join(" "));
    try {
      await postEvent(
        "Pokemon: Poochyena (261:1367:0:2)\nIV: 15/15/15\nLevel: 30\n" +
        "CP: 581\nSize: XXL\n\nLocation: 48.804369,2.116533\n" +
        "Timestamp: 20:37:34\nNo cooldown",
        "tok-parselog", "Uparseloguser");
      await new Promise((r) => setTimeout(r, 50)); // Redis 非阻塞寫入
      const parseLogs = logs.filter((l) => l.startsWith("[parse-log] "));
      assert.strictEqual(parseLogs.length, 1, "one parse-log emitted");
      const entry = JSON.parse(parseLogs[0].slice("[parse-log] ".length));
      assert.ok(entry.input.includes("Poochyena"), "parse-log input kept");
      assert.ok(Array.isArray(entry.output) &&
        entry.output[0].includes("土狼犬"), "parse-log output kept");
      assert.ok(!entry.user.includes("parseloguser"), "user masked");
      const stored = redisStore.get("parse-log") || [];
      assert.ok(stored.length >= 1 &&
        stored[0].includes("Poochyena"), "redis parse-log stored");
      assert.ok(redisCalls.some((a) => a[0] === "LTRIM" &&
        a[1] === "parse-log"), "redis parse-log trimmed to 100");
      // 署名登記不進 parse-log
      logs.length = 0;
      await postEvent("署名", "tok-siglog1", "Usigloguser");
      await postEvent("🦀秘密署名🦀", "tok-siglog2", "Usigloguser");
      await new Promise((r) => setTimeout(r, 50));
      assert.ok(!logs.some((l) => l.startsWith("[parse-log]") &&
        l.includes("秘密署名")), "signature not in parse-log");
      assert.ok(!(redisStore.get("parse-log") || [])
        .some((s) => s.includes("秘密署名")), "signature not in redis log");
    } finally {
      console.log = origLog;
    }
    console.log("parse-log emitted + redis stored, signature not logged ✓");
  }


  // 31) 地理表達深查補齊：行政區當地名／外語城市名／島嶼／
  //     主要語言國名／縮寫暱稱，代表例逐類驗配對。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const cases = [
      // 行政區當地名
      ["🇫🇷 Annecy, Haute-Savoie, France", "FR", [["Annecy", "city"], ["Upper Savoy", "state"]]],
      ["🇺🇦 Lviv, Lvivska, Ukraine", "UA", [["Lviv", "city"]]],
      ["🇷🇺 Yakutsk, Yakutiya, Russia", "RU", [["Yakutsk", "city"], ["Sakha", "state"]]],
      ["🇰🇿 Karaganda, Qaraghandy, Kazakhstan", "KZ", [["Karaganda", "city"]]],
      ["🇺🇿 Tashkent, Toshkent, Uzbekistan", "UZ", [["Tashkent", "city"]]],
      ["🇪🇬 Giza, Al Jizah, Egypt", "EG", [["Giza", "city"]]],
      ["🇿🇦 Bloemfontein, Vrystaat, South Africa", "ZA", [["Bloemfontein", "city"], ["Free State", "state"]]],
      ["🇮🇳 Guwahati, Asom, India", "IN", [["Guwahati", "city"], ["Assam", "state"]]],
      ["🇯🇵 Chiba, Tiba, Japan", "JP", [["Chiba", "city"]]],
      ["🇮🇩 Makassar, Celebes, Indonesia", "ID", [["Makassar", "city"], ["Sulawesi", "state"]]],
      ["🇲🇲 Pathein, Irrawaddy, Myanmar", "MM", [["Pathein", "city"], ["Ayeyarwady", "state"]]],
      ["🇨🇱 Temuco, La Araucanía, Chile", "CL", [["Temuco", "city"], ["Araucania", "state"]]],
      ["🇨🇦 Vancouver, BC, Canada", "CA", [["Vancouver", "city"], ["British Columbia", "state"]]],
      // 外語城市名
      ["🇮🇹 Mailand, Italien", "IT", [["Milan", "city"]]],
      ["🇵🇹 Lissabon, Portugal", "PT", [["Lisbon", "city"]]],
      ["🇵🇱 Warschau, Polen", "PL", [["Warsaw", "city"]]],
      ["🇫🇷 Nizza, Frankreich", "FR", [["Nice", "city"]]],
      ["🇬🇧 Londres, Royaume Uni", "GB", [["London", "city"]]],
      ["🇬🇧 Londres, Reino Unido", "GB", [["London", "city"]]],
      ["🇬🇧 Londra, Regno Unito", "GB", [["London", "city"]]],
      ["🇬🇧 Londen, Verenigd Koninkrijk", "GB", [["London", "city"]]],
      ["🇷🇺 Moscou, Russie", "RU", [["Moscow", "city"]]],
      ["🇨🇳 Pékin, Chine", "CN", [["Beijing", "city"]]],
      ["🇯🇵 Tokio, Japan", "JP", [["Tokyo", "city"]]],
      ["🇹🇷 Konstantinopel, Türkei", "TR", [["Istanbul", "city"]]],
      ["🇪🇬 Kairo, Ägypten", "EG", [["Cairo", "city"]]],
      ["🇲🇽 Mexiko Stadt, Mexiko", "MX", [["Mexico City", "city"]]],
      // 島嶼／群島
      ["🇪🇸 Palma, Mallorca, España", "ES", [["Palma", "city"], ["Majorca", "state"]]],
      ["🇬🇷 Heraklion, Kriti, Greece", "GR", [["Heraklion", "city"], ["Crete", "state"]]],
      ["🇨🇻 Praia, Cabo Verde", "CV", [["Praia", "city"], ["Cape Verde", "state"]]],
      ["🇫🇰 Stanley, Malvinas", "FK", [["Stanley", "city"], ["Falkland Islands", "state"]]],
      ["🇲🇻 Malé, Dhivehi Raajje", "MV", [["Male", "city"], ["Maldives", "state"]]],
      ["🇹🇿 Zanzibar, Unguja, Tanzania", "TZ", [["Zanzibar", "city"]]],
      ["🇵🇷 San Juan, Borinquen", "PR", [["San Juan", "city"], ["Puerto Rico", "state"]]],
      ["🇮🇸 Reykjavík, Islandia", "IS", [["Reykjavik", "city"], ["Iceland", "state"]]],
      // 縮寫暱稱
      ["🇺🇸 NOLA, USA", "US", [["New Orleans", "city"]]],
      ["🇿🇦 Joburg, South Africa", "ZA", [["Johannesburg", "city"]]],
      ["🇭🇰 HK, Hong Kong", "HK", [["Hong Kong", "city"]]],
      ["🇳🇿 AKL, New Zealand", "NZ", [["Auckland", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via deep alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Deep geographic alias pairing (admin/exonym/island/country/abbr) ✓");
  }

  // 32) 第3輪：依時區 UTC+14→UTC-12 逐區（含分數時區與小區塊）
  //     代表例配對＋時區標籤不傳錯（座標→IANA→offset 含 DST）。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round3 alias table, got " + Object.keys(parser.placeSegAlias).length);
    const cases = [
      // +14/+13/+12:45/+12/+11/+10:30/+10/+9:30/+9
      ["🇰🇮 Kiritimati, Kiribati", "KI", [["Christmas Island", "city"]]],
      ["🇹🇴 Nuku'alofa, Friendly Islands", "TO", [["Nuku'alofa", "city"], ["Tonga", "state"]]],
      ["🇳🇿 Waitangi, Chatham Inseln", "NZ", [["Waitangi", "city"], ["Chatham", "state"]]],
      ["🇳🇿 Akirana, New Zealand", "NZ", [["Auckland", "city"]]],
      ["🇻🇺 Port Vila, New Hebrides", "VU", [["Port Vila", "city"], ["Vanuatu", "state"]]],
      ["🇦🇺 Lord Howe Insel, Australia", "AU", [["Lord Howe", "city"]]],
      ["🇦🇺 Wagga, Australia", "AU", [["Wagga Wagga", "city"]]],
      ["🇦🇺 Adelaide, Sudaustralien", "AU", [["Adelaide", "city"], ["South Australia", "state"]]],
      ["🇯🇵 Matsue, Simane, Japan", "JP", [["Matsue", "city"], ["Shimane", "state"]]],
      ["🇰🇷 Songnam, South Korea", "KR", [["Seongnam", "city"]]],
      // +8:45/+8/+7/+6:30/+6/+5:45/+5:30/+5/+4:30/+4/+3:30/+3
      ["🇦🇺 Eucla WA, Australia", "AU", [["Eucla", "city"]]],
      ["🇨🇳 Chengtu, China", "CN", [["Chengdu", "city"]]],
      ["🇹🇼 Takao, Taiwan", "TW", [["Kaohsiung", "city"]]],
      ["🇮🇩 Bandoeng, Indonesia", "ID", [["Bandung", "city"]]],
      ["🇻🇳 Tourane, Vietnam", "VN", [["Da Nang", "city"]]],
      ["🇲🇲 Yangon, Burma", "MM", [["Yangon", "city"], ["Myanmar", "state"]]],
      ["🇰🇿 Tselinograd, Kazakhstan", "KZ", [["Astana", "city"]]],
      ["🇳🇵 Kantipur, Nepal", "NP", [["Kathmandu", "city"]]],
      ["🇮🇳 Calicut, India", "IN", [["Kozhikode", "city"]]],
      ["🇵🇰 Pindi, Pakistan", "PK", [["Rawalpindi", "city"]]],
      ["🇦🇫 Mazar i Sharif, Afghanistan", "AF", [["Mazar-e Sharif", "city"]]],
      ["🇴🇲 Masqat, Oman", "OM", [["Muscat", "city"]]],
      ["🇮🇷 Meshed, Iran", "IR", [["Mashhad", "city"]]],
      ["🇮🇶 Basrah, Iraq", "IQ", [["Basra", "city"]]],
      // +2/+1/+0/-1 小區塊與歐洲二級
      ["🇪🇸 Sebta, España", "ES", [["Ceuta", "city"]]],
      ["🇪🇸 Las Palmas de Gran Canaria, España", "ES", [["Las Palmas", "city"]]],
      ["🇷🇺 Tilsit, Russia", "RU", [["Sovetsk", "city"]]],
      ["🇬🇧 Llundain, United Kingdom", "GB", [["London", "city"]]],
      ["🇬🇧 Rhydychen, United Kingdom", "GB", [["Oxford", "city"]]],
      ["🇮🇪 Doire, Ireland", "IE", [["Derry", "city"]]],
      ["🇩🇪 München, Oberbayern, Germany", "DE", [["Munich", "city"], ["Upper Bavaria", "state"]]],
      ["🇫🇷 Pau, Upper Pyrenees, France", "FR", [["Pau", "city"], ["Pyrénées-Atlantiques", "state"]]],
      ["🇬🇪 Tiflis, Georgia", "GE", [["Tbilisi", "city"]]],
      // -2/-3/-3:30/-4/-5/-6/-8/-9/-9:30/-10/-11
      ["🇫🇰 Puerto Argentino, Malvinas", "FK", [["Stanley", "city"]]],
      ["🇵🇪 Cuzco, Peru", "PE", [["Cusco", "city"]]],
      ["🇨🇦 St. John's, Terre-Neuve, Canada", "CA", [["St. John's", "city"], ["Newfoundland", "state"]]],
      ["🇬🇱 Godthaab, Greenland", "GL", [["Nuuk", "city"]]],
      ["🇨🇺 La Habana, Cuba", "CU", [["Havana", "city"]]],
      ["🇬🇹 Xela, Guatemala", "GT", [["Quetzaltenango", "city"]]],
      ["🇺🇸 Big Apple, USA", "US", [["New York", "city"]]],
      ["🇺🇸 Atlanta, Peach State, USA", "US", [["Atlanta", "city"], ["Georgia", "state"]]],
      ["🇺🇸 Anchorage, Last Frontier, USA", "US", [["Anchorage", "city"], ["Alaska", "state"]]],
      ["🇵🇫 Taiohae, Marquesas", "PF", [["Taiohae", "city"]]],
      ["🇺🇸 Honolulu, Aloha State, USA", "US", [["Honolulu", "city"], ["Hawaii", "state"]]],
      ["🇼🇸 Apia, Samoa", "WS", [["Apia", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round3 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    // 時區標籤：分數時區與邊界小區塊，座標判 IANA 不傳錯
    // （2026-12-20 北半球冬／南半球夏，含 DST 實際 offset）
    const tzCases = [
      ["Kiritimati", "🇰🇮", 1.87210, -157.42780, "𝑼𝑻𝑪+14"],
      ["Waitangi", "🇳🇿", -43.95000, -176.56000, "𝑼𝑻𝑪+13:45"],
      ["Auckland", "🇳🇿", -36.84850, 174.76330, "𝑼𝑻𝑪+13"],
      ["Lord Howe", "🇦🇺", -31.55480, 159.08490, "𝑼𝑻𝑪+11"],
      ["Adelaide", "🇦🇺", -34.92850, 138.60070, "𝑼𝑻𝑪+10:30"],
      ["Broken Hill", "🇦🇺", -31.95390, 141.45390, "𝑼𝑻𝑪+10:30"],
      ["Eucla", "🇦🇺", -31.67750, 128.88250, "𝑼𝑻𝑪+8:45"],
      ["Yangon", "🇲🇲", 16.84090, 96.17350, "𝑼𝑻𝑪+6:30"],
      ["Kathmandu", "🇳🇵", 27.71720, 85.32400, "𝑼𝑻𝑪+5:45"],
      ["Kolkata", "🇮🇳", 22.57260, 88.36390, "𝑼𝑻𝑪+5:30"],
      ["Kabul", "🇦🇫", 34.52890, 69.17140, "𝑼𝑻𝑪+4:30"],
      ["Tehran", "🇮🇷", 35.68920, 51.38900, "𝑼𝑻𝑪+3:30"],
      ["St. John's", "🇨🇦", 47.56150, -52.71260, "𝑼𝑻𝑪-3:30"],
      ["Taiohae", "🇵🇫", "-8.91000", "-140.10000", "𝑼𝑻𝑪-9:30"],
      ["Honolulu", "🇺🇸", 21.30990, -157.85810, "𝑼𝑻𝑪-10"],
      ["Baker Island", "🇺🇸", 0.19360, -176.47690, "𝑼𝑻𝑪-12"],
    ];
    for (const [place, flag, lat, lon, label] of tzCases) {
      const parsed = parser.parseAll(
        "### Pikachu <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 20 · <:power:5> 600\n" +
        flag + " " + place + "\n" + lat + "," + lon);
      parsed.spawns[0].coord = parsed.coords[0];
      const out = parser.formatSpawn(parsed.spawns[0], "");
      assert.ok(out.includes(label), place + " tz " + label + ": " + out);
    }
    console.log("Round3 timezone-by-zone alias pairing + fractional tz labels ✓");
  }

  // 33) 第4輪：更多版本地名（UTC+14→-12 逐時區帶，各語言外語名／
  //     二三級行政區／都會區／歷史名／羅馬字變體／島嶼村落／
  //     機場碼與城市+州限定形）代表例配對，另一隻不硬配。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round4 alias table, got " + Object.keys(parser.placeSegAlias).length);
    const cases = [
      // +14~+8 太平洋／東亞／東南亞東部
      ["🇵🇼 Babelthuap, Palau", "PW", [["Babeldaob", "city"]]],
      ["🇵🇬 Herbertshohe, Papua New Guinea", "PG", [["Kokopo", "city"]]],
      ["🇦🇺 Mulubinba, Australia", "AU", [["Newcastle", "city"]]],
      ["🇯🇵 Sinzyuku, Japan", "JP", [["Shinjuku", "city"]]],
      ["🇰🇷 Kangnam, South Korea", "KR", [["Gangnam", "city"]]],
      ["🇨🇳 Shamchun, China", "CN", [["Shenzhen", "city"]]],
      ["🇹🇼 Taihoku, Taiwan", "TW", [["Taipei", "city"]]],
      ["🇵🇭 Maynilad, Philippines", "PH", [["Manila", "city"]]],
      ["🇸🇬 Xinjiapo, Singapore", "SG", [["Singapore", "city"]]],
      ["🇲🇳 Urga, Mongolia", "MN", [["Ulaanbaatar", "city"]]],
      ["🇷🇺 Haishenwai, Russia", "RU", [["Vladivostok", "city"]]],
      // +7~+3 東南亞西部／南亞／中亞／中東／東非
      ["🇻🇳 Sai Gon, Vietnam", "VN", [["Ho Chi Minh", "city"]]],
      ["🇮🇩 Soerabaja, Indonesia", "ID", [["Surabaya", "city"]]],
      ["🇮🇳 Trivandrum, India", "IN", [["Thiruvananthapuram", "city"]]],
      ["🇰🇿 Almaty, Qazaqstan", "KZ", [["Almaty", "city"], ["Kazakhstan", "state"]]],
      ["🇺🇿 Boukhara, Uzbekistan", "UZ", [["Bukhara", "city"]]],
      ["🇬🇪 Tbilisi, Sakartvelo", "GE", [["Tbilisi", "city"], ["Georgia", "state"]]],
      ["🇹🇷 Constantinople, Turkey", "TR", [["Istanbul", "city"]]],
      ["🇱🇧 Bayrut, Lebanon", "LB", [["Beirut", "city"]]],
      ["🇪🇹 Addis Ababa, Abyssinia", "ET", [["Addis Ababa", "city"], ["Ethiopia", "state"]]],
      ["🇹🇭 Bangkok, Siam", "TH", [["Bangkok", "city"], ["Thailand", "state"]]],
      // +2~0 歐洲／北非／西非
      ["🇬🇧 Londyn, United Kingdom", "GB", [["London", "city"]]],
      ["🇫🇷 Pariz, France", "FR", [["Paris", "city"]]],
      ["🇬🇷 Atena, Greece", "GR", [["Athens", "city"]]],
      ["🇵🇹 Lisabon, Portugal", "PT", [["Lisbon", "city"]]],
      ["🇭🇺 Budapeszt, Hungary", "HU", [["Budapest", "city"]]],
      ["🇩🇰 Kopenhaga, Denmark", "DK", [["Copenhagen", "city"]]],
      ["🇪🇬 Kahire, Egypt", "EG", [["Cairo", "city"]]],
      ["🇲🇰 Uskup, North Macedonia", "MK", [["Skopje", "city"]]],
      ["🇬🇷 Selanik, Greece", "GR", [["Thessaloniki", "city"]]],
      ["🇬🇧 Eryri, United Kingdom", "GB", [["Snowdonia", "city"]]],
      ["🇫🇷 Miarritze, France", "FR", [["Biarritz", "city"]]],
      // -1~-5 大西洋／南美／加勒比／北美東部
      ["🇬🇱 Godthab, Greenland", "GL", [["Nuuk", "city"]]],
      ["🇫🇰 Stanley, Iles Malouines", "FK", [["Stanley", "city"], ["Falkland Islands", "state"]]],
      ["🇧🇷 Curityba, Brazil", "BR", [["Curitiba", "city"]]],
      ["🇧🇷 Nictheroy, Brazil", "BR", [["Niteroi", "city"]]],
      ["🇨🇼 Willemstad, Curazao", "CW", [["Willemstad", "city"], ["Curacao", "state"]]],
      ["🇺🇸 The Bronx, USA", "US", [["Bronx", "city"]]],
      ["🇺🇸 Naptown, USA", "US", [["Indianapolis", "city"]]],
      // -6~-12 北美中西部／墨西哥／太平洋東部
      ["🇺🇸 ABQ, USA", "US", [["Albuquerque", "city"]]],
      ["🇲🇽 Ah Kim Pech, Mexico", "MX", [["Campeche", "city"]]],
      ["🇨🇦 Cape Dorset, Canada", "CA", [["Kinngait", "city"]]],
      ["🇺🇸 Dgheyaytnu, USA", "US", [["Anchorage", "city"]]],
      ["🇺🇸 Kamuela, Hawaii, USA", "US", [["Waimea", "city"], ["Hawaii", "state"]]],
      ["🇺🇸 Mamterilleq, USA", "US", [["Bethel", "city"]]],
      ["🇵🇫 Taiohae, Te Henua Enana", "PF", [["Taiohae", "city"], ["Marquesas", "state"]]],
      ["🇨🇦 YVR, Canada", "CA", [["Vancouver", "city"]]],
      ["🇺🇸 HNL, USA", "US", [["Honolulu", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round4 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Round4 more-version place alias pairing (UTC+14 to -12) ✓");
  }

  // 34) 第5輪：繼續補足地點表示方式（UTC+14→-12 逐時區帶，
  //     含分數時區；羅馬字／歷史名／二三級行政區／郊區／島嶼／
  //     無歧義縮寫）代表例配對，另一隻不硬配；邊界邏輯未動。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round5 alias table, got " + Object.keys(parser.placeSegAlias).length);
    const cases = [
      // +14~+8 太平洋／東亞（含 +13:45/+10:30/+9:30/+8:45 帶）
      ["🇳🇿 WLG, New Zealand", "NZ", [["Wellington", "city"]]],
      ["🇳🇿 Papaioea, New Zealand", "NZ", [["Palmerston North", "city"]]],
      ["🇦🇺 BNE, Australia", "AU", [["Brisbane", "city"]]],
      ["🇦🇺 Magandjin, Australia", "AU", [["Brisbane", "city"]]],
      ["🇵🇬 Soekarnopura, Papua New Guinea", "PG", [["Jayapura", "city"]]],
      ["🇸🇬 Syonan, Singapore", "SG", [["Singapore", "city"]]],
      ["🇹🇼 Chungli, Taiwan", "TW", [["Zhongli", "city"]]],
      ["🇹🇼 Arisan, Taiwan", "TW", [["Alishan", "city"]]],
      ["🇨🇳 Kweilin, China", "CN", [["Guilin", "city"]]],
      ["🇯🇵 Hatiozi, Japan", "JP", [["Hachioji", "city"]]],
      ["🇰🇷 Hanseong, South Korea", "KR", [["Seoul", "city"]]],
      ["🇷🇺 Toyohara, Russia", "RU", [["Yuzhno Sakhalinsk", "city"]]],
      // +7~+3 東南亞／南亞／中亞／中東／東非（含 +6:30/+5:45/+5:30/+4:30/+3:30）
      ["🇹🇭 Khorat, Thailand", "TH", [["Nakhon Ratchasima", "city"]]],
      ["🇰🇭 Kompong Som, Cambodia", "KH", [["Sihanoukville", "city"]]],
      ["🇻🇳 Cholon, Vietnam", "VN", [["Cho Lon", "city"]]],
      ["🇮🇩 Suroboyo, Indonesia", "ID", [["Surabaya", "city"]]],
      ["🇲🇲 Pagan, Myanmar", "MM", [["Bagan", "city"]]],
      ["🇳🇵 Janakpurdham, Nepal", "NP", [["Janakpur", "city"]]],
      ["🇮🇳 Tellicherry, India", "IN", [["Thalassery", "city"]]],
      ["🇵🇰 Gwader, Pakistan", "PK", [["Gwadar", "city"]]],
      ["🇦🇫 Kabol, Afghanistan", "AF", [["Kabul", "city"]]],
      ["🇮🇷 Ghazvin, Iran", "IR", [["Qazvin", "city"]]],
      ["🇸🇦 Ad Dammam, Saudi Arabia", "SA", [["Dammam", "city"]]],
      ["🇹🇷 Icel, Turkey", "TR", [["Mersin", "city"]]],
      ["🇪🇹 Harer, Ethiopia", "ET", [["Harar", "city"]]],
      // +2~0 歐洲／非洲
      ["🇬🇷 Athinai, Greece", "GR", [["Athens", "city"]]],
      ["🇮🇹 Mediolanum, Italy", "IT", [["Milan", "city"]]],
      ["🇪🇸 Gades, Spain", "ES", [["Cadiz", "city"]]],
      ["🇵🇹 Bracara Augusta, Portugal", "PT", [["Braga", "city"]]],
      ["🇮🇪 Cionn Tsaile, Ireland", "IE", [["Kinsale", "city"]]],
      ["🇮🇸 Rejkjavik, Iceland", "IS", [["Reykjavik", "city"]]],
      ["🇺🇦 Yekaterinoslav, Ukraine", "UA", [["Dnipro", "city"]]],
      ["🇪🇬 Assuan, Egypt", "EG", [["Aswan", "city"]]],
      ["🇲🇦 Titwan, Morocco", "MA", [["Tetouan", "city"]]],
      ["🇳🇬 Zazzau, Nigeria", "NG", [["Zaria", "city"]]],
      ["🇲🇱 Tumbutu, Mali", "ML", [["Timbuktu", "city"]]],
      ["🇿🇦 Egoli, South Africa", "ZA", [["Johannesburg", "city"]]],
      // -1~-5 大西洋／南美／加勒比／北美東部（含 -3:30）
      ["🇬🇱 Julianehaab, Greenland", "GL", [["Qaqortoq", "city"]]],
      ["🇵🇹 Ilha Terceira, Portugal", "PT", [["Terceira", "city"]]],
      ["🇨🇦 Bytown, Canada", "CA", [["Ottawa", "city"]]],
      ["🇨🇦 Kjipuktuk, Canada", "CA", [["Halifax", "city"]]],
      ["🇺🇸 Nueva York, USA", "US", [["New York", "city"]]],
      ["🇭🇹 Potoprens, Haiti", "HT", [["Pt au Prince", "city"]]],
      ["🇵🇪 Qosqo, Peru", "PE", [["Cusco", "city"]]],
      ["🇧🇷 Floripa, Brazil", "BR", [["Florianopolis", "city"]]],
      // -6~-12 北美中西部／墨西哥／中美洲／太平洋（含 -9:30）
      ["🇺🇸 HOU, USA", "US", [["Houston", "city"]]],
      ["🇨🇦 Mohkinstsis, Canada", "CA", [["Calgary", "city"]]],
      ["🇲🇽 Tzapopan, Mexico", "MX", [["Zapopan", "city"]]],
      ["🇬🇹 Chinabajul, Guatemala", "GT", [["Huehuetenango", "city"]]],
      ["🇵🇫 Porapora, French Polynesia", "PF", [["Bora Bora", "city"]]],
      ["🇵🇫 Nukuhiva, French Polynesia", "PF", [["Nuku Hiva", "city"]]],
      ["🇺🇸 Dzantiki Heeni, USA", "US", [["Juneau", "city"]]],
      ["🇦🇸 PPG, American Samoa", "AS", [["Pago Pago", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round5 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Round5 place alias pairing (UTC+14 to -12) ✓");
  }


  // 35) 第6輪：更細地名表（區／郊區／鄰里／三級行政區／島嶼村落／
  //     歷史與當地名／羅馬字，UTC+14→-12 逐帶）代表例配對，
  //     另一隻不硬配；限定名→裸名不收（子字串本來就配得到）。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round6 alias table, got " + Object.keys(parser.placeSegAlias).length);
    assert.ok(!parser.placeSegAlias["paddington sydney"],
      "qualified->bare not in table");
    assert.ok(!parser.placeSegAlias["scutari"],
      "ambiguous Scutari not in table");
    const cases = [
      // +14~+8 太平洋／東亞／澳洲
      ["🇦🇺 Brisvegas, Australia", "AU", [["Brisbane", "city"]]],
      ["🇯🇵 Sinjuku, Japan", "JP", [["Shinjuku", "city"]]],
      ["🇰🇷 Apkujong, South Korea", "KR", [["Apgujeong", "city"]]],
      ["🇸🇬 Angmokio, Singapore", "SG", [["Ang Mo Kio", "city"]]],
      ["🇫🇯 Nandi, Fiji", "FJ", [["Nadi", "city"]]],
      // +7~+3 東南亞／南亞／中東（含分數時區帶）
      ["🇹🇭 Jatujak, Thailand", "TH", [["Chatuchak", "city"]]],
      ["🇮🇩 Fort de Kock, Indonesia", "ID", [["Bukittinggi", "city"]]],
      ["🇮🇳 Shahjahanabad, India", "IN", [["Old Delhi", "city"]]],
      ["🇹🇷 Pera, Turkey", "TR", [["Beyoglu", "city"]]],
      // +2~0 歐洲區／郊區／少數語言名
      ["🇩🇪 Xberg, Germany", "DE", [["Kreuzberg", "city"]]],
      ["🇮🇪 Baile Munna, Ireland", "IE", [["Ballymun", "city"]]],
      ["🇮🇹 Meran, Italy", "IT", [["Merano", "city"]]],
      ["🇷🇸 Semlin, Serbia", "RS", [["Zemun", "city"]]],
      ["🇮🇹 Alguer, Italy", "IT", [["Alghero", "city"]]],
      ["🇨🇾 Magusa, Cyprus", "CY", [["Famagusta", "city"]]],
      ["🇨🇿 Zizkow, Czech Republic", "CZ", [["Zizkov", "city"]]],
      // +2~0 非洲／大西洋島嶼
      ["🇪🇬 Masr el Gedida, Egypt", "EG", [["Heliopolis", "city"]]],
      ["🇲🇦 Mazagan, Morocco", "MA", [["El Jadida", "city"]]],
      ["🇹🇳 Hadrumetum, Tunisia", "TN", [["Sousse", "city"]]],
      ["🇹🇳 Qayrawan, Tunisia", "TN", [["Kairouan", "city"]]],
      // -1~-5 格陵蘭／加勒比／南美／北美東部
      ["🇬🇱 Kap Dan, Greenland", "GL", [["Kulusuk", "city"]]],
      ["🇨🇺 Habana Vieja, Cuba", "CU", [["Old Havana", "city"]]],
      ["🇨🇱 Antofa, Chile", "CL", [["Antofagasta", "city"]]],
      ["🇨🇦 Hogtown, Canada", "CA", [["Toronto", "city"]]],
      // -6~-12 墨西哥／北美西部／太平洋（含 -9:30）
      ["🇲🇽 Ah Kin Pech, Mexico", "MX", [["Campeche", "city"]]],
      ["🇺🇸 Alburquerque, USA", "US", [["Albuquerque", "city"]]],
      ["🇵🇫 AUQ, French Polynesia", "PF", [["Atuona", "city"]]],
      ["🇨🇰 AIT, Cook Islands", "CK", [["Aitutaki", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round6 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Round6 finer place alias pairing (UTC+14 to -12) ✓");
  }

  // 36) 第7輪：地理寫法再補細（UTC+14→-12 逐帶，區／鄰里／村落／
  //     歷史原住民羅馬字／無歧義機場碼）代表例配對，另一隻不硬配；
  //     泛用值（cape/spanish/florida）與城市→國名不收。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round7 alias table, got " + Object.keys(parser.placeSegAlias).length);
    for (const k of ["tenochtitlan", "cpt", "nggela", "the loop"])
      assert.ok(!parser.placeSegAlias[k], "generic/ambiguous not in table: " + k);
    const cases = [
      ["🇹🇼 Kiirun, Taiwan", "TW", [["Keelung", "city"]]],
      ["🇹🇭 Prakhanong, Thailand", "TH", [["Phra Khanong", "city"]]],
      ["🇹🇷 Kadikeuy, Turkey", "TR", [["Kadikoy", "city"]]],
      ["🇪🇸 Irunea, Spain", "ES", [["Pamplona", "city"]]],
      ["🇪🇬 Le Caire, Egypt", "EG", [["Cairo", "city"]]],
      ["🇬🇱 Umanak, Greenland", "GL", [["Uummannaq", "city"]]],
      ["🇨🇦 Ikaluktutiak, Canada", "CA", [["Cambridge Bay", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round7 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Round7 finer place alias pairing (UTC+14 to -12) ✓");
  }

  // 37) 第8輪：🇰🇮吉里巴斯／🇳🇿紐西蘭／🇦🇺澳洲本島群島地名表示
  //     代表例配對，另一隻不硬配；裸 christmas 與造成別名鏈的
  //     rok（koh rok->rok）/cabra（cabrach->cabra）不收。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round8 alias table, got " + Object.keys(parser.placeSegAlias).length);
    for (const k of ["christmas", "rok", "cabra"])
      assert.ok(!parser.placeSegAlias[k], "ambiguous/chain not in table: " + k);
    const cases = [
      ["🇰🇮 Apaiang, Kiribati", "KI", [["Abaiang", "city"]]],
      ["🇰🇮 Tabueran, Kiribati", "KI", [["Fanning Island", "city"]]],
      ["🇰🇮 CXI, Kiribati", "KI", [["Christmas Island", "city"]]],
      ["🇳🇿 Wharekauri, New Zealand", "NZ", [["Chatham", "city"]]],
      ["🇳🇿 Hamutana, New Zealand", "NZ", [["Hamilton", "city"]]],
      ["🇳🇿 Halfmoon Bay, New Zealand", "NZ", [["Oban", "city"]]],
      ["🇦🇺 Tassie, Australia", "AU", [["Tasmania", "state"]]],
      ["🇦🇺 Ayers Rock, Australia", "AU", [["Uluru", "city"]]],
      ["🇦🇺 Ngurupai, Australia", "AU", [["Horn", "city"]]],
      ["🇦🇺 XCH, Australia", "AU", [["Christmas Island", "city"]]],
      ["🇦🇺 Pulu Kokos, Australia", "AU", [["Cocos Keeling", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round8 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Round8 Kiribati/NZ/Australia place alias pairing ✓");
  }

  // 38) 第9輪：🇯🇵日本／🇰🇷韓國／🇹🇼台灣地名表示
  //     代表例配對，另一隻不硬配；造成別名鏈的 karak/kodok/changji
  //     （既有 al karak->karak 等）與裸 korea 不收。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round9 alias table, got " + Object.keys(parser.placeSegAlias).length);
    for (const k of ["karak", "kodok", "changji", "korea"])
      assert.ok(!parser.placeSegAlias[k], "ambiguous/chain not in table: " + k);
    const cases = [
      ["🇯🇵 Echigo, Japan", "JP", [["Niigata", "city"]]],
      ["🇯🇵 Higashi Osaka, Japan", "JP", [["Higashiosaka", "city"]]],
      ["🇯🇵 Tookyoo, Japan", "JP", [["Tokyo", "city"]]],
      ["🇰🇷 Chemulpo, South Korea", "KR", [["Incheon", "city"]]],
      ["🇰🇷 Tamna, South Korea", "KR", [["Jeju", "city"]]],
      ["🇰🇷 Gangnamgu, South Korea", "KR", [["Gangnam", "city"]]],
      ["🇹🇼 Kao Hsiung, Taiwan", "TW", [["Kaohsiung", "city"]]],
      ["🇹🇼 Botel Tobago, Taiwan", "TW", [["Lanyu", "city"]]],
      ["🇹🇼 Xiaoliuqiu, Taiwan", "TW", [["Liuqiu", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round9 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Round9 Japan/Korea/Taiwan place alias pairing ✓");
  }

  // 39) 第10輪：🇺🇸美國地理表示（各時區帶：大西洋/東部/中部/山地/
  //     太平洋/阿拉斯加夏威夷領地）代表例配對，另一隻不硬配；
  //     造成別名鏈的 hollywood/first hill/asuncion 不收。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 16600,
      "round10 alias table, got " + Object.keys(parser.placeSegAlias).length);
    for (const k of ["hollywood", "first hill", "asuncion"])
      assert.ok(!parser.placeSegAlias[k], "chain not in table: " + k);
    const cases = [
      ["🇵🇷 Mayagueez, Puerto Rico", "PR", [["Mayaguez", "city"]]],
      ["🇺🇸 Mannahatta, New York, United States", "US", [["Manhattan", "city"]]],
      ["🇺🇸 Athens of America, Massachusetts, United States", "US", [["Boston", "city"]]],
      ["🇺🇸 Kadesquit, Maine, United States", "US", [["Bangor", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round10 alias");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    console.log("Round10 US place alias pairing ✓");
  }

  // 41) 第11輪：西→東 UTC-12→+14 系統掃描（2026-12-30）：
  //     Baker/Howland（UTC-12）起，各時區帶行政前後綴
  //     （Stadt/Gemeente/Kommune/Obec/Gorod/Kota/Tinh/Barangay/
  //     Mkoa/Woreda/Ostan/Muhafazat…）、格/屬格（Helsingin/
  //     Københavns/Warszawy/Prahy/Athinaion/Qahirah…）與
  //     「行政詞+of/de/di/do/da/ng/wa/ya」片語代表例配對，
  //     另一隻不硬配；島名/方向/聖人區別字嚴格守衛，
  //     Baker≠Baker Island、New York≠York、Saint Louis≠Louis 等
  //     同名異地不互相配，裸 christmas/rok/cabra/gta 不收。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 21160,
      "round11 alias table, got " + Object.keys(parser.placeSegAlias).length);
    for (const k of ["christmas", "rok", "cabra", "gta", "tabora", "salon", "martina"])
      assert.ok(!parser.placeSegAlias[k], "ambiguous/chain not in table: " + k);
    const cases = [
      // UTC-12 Baker/Howland、-11~-9 太平洋/阿拉斯加
      ["🇺🇲 Baker Island, United States Minor Outlying Islands", "UM", [["Baker Island", "city"]]],
      ["🇺🇲 Howland Island, United States Minor Outlying Islands", "UM", [["Howland Island", "city"]]],
      ["🇺🇲 Baker Island National Wildlife Refuge, United States Minor Outlying Islands", "UM", [["Baker Island", "city"]]],
      ["🇺🇲 New Nantucket, United States Minor Outlying Islands", "UM", [["Baker Island", "city"]]],
      ["🇺🇲 Ulukou, United States Minor Outlying Islands", "UM", [["Howland Island", "city"]]],
      ["🇦🇸 Pago Pago, American Samoa", "AS", [["Pago Pago", "city"]]],
      ["🇺🇸 Big Island, Hawaii, United States", "US", [["Hawaii Island", "city"], ["Hawaii", "state"]]],
      ["🇺🇸 Mat-Su, Alaska, United States", "US", [["Matanuska-Susitna Borough", "city"], ["Alaska", "state"]]],
      // UTC-8~-5 北美/墨西哥/加勒比/安地斯
      ["🇨🇦 Greater Vancouver, British Columbia, Canada", "CA", [["Metro Vancouver", "city"], ["British Columbia", "state"]]],
      ["🇲🇽 Ciudad de Tijuana, Baja California, Mexico", "MX", [["Tijuana", "city"], ["Baja California", "state"]]],
      ["🇲🇽 Alcaldía de Coyoacán, Ciudad de México, Mexico", "MX", [["Coyoacán", "city"], ["Mexico City", "state"]]],
      ["🇨🇴 Distrito Capital de Bogotá, Colombia", "CO", [["Bogotá", "city"]]],
      ["🇵🇦 Corregimiento de Bella Vista, Panamá, Panama", "PA", [["Bella Vista", "city"], ["Panama", "state"]]],
      // UTC-4~-1 南美/大西洋
      ["🇨🇱 Región Metropolitana de Santiago, Chile", "CL", [["Santiago Metropolitan Region", "state"]]],
      ["🇧🇷 Cidade de São Paulo, Brasil", "BR", [["São Paulo", "city"]]],
      ["🇦🇷 Ciudad Autónoma de Buenos Aires, Argentina", "AR", [["Buenos Aires", "city"]]],
      ["🇵🇹 Região Autónoma dos Açores, Portugal", "PT", [["Azores", "state"]]],
      // UTC0~+2 西歐/中歐/北歐/東歐/南非
      ["🇯🇪 Parish of St Helier, Jersey", "JE", [["Saint Helier", "city"]]],
      ["🇬🇧 Outer Hebrides, Scotland, United Kingdom", "GB", [["Western Isles", "state"], ["Scotland", "state"]]],
      ["🇫🇷 Ville de Paris, France", "FR", [["Paris", "city"]]],
      ["🇩🇪 Stadt München, Bayern, Germany", "DE", [["Munich", "city"], ["Bavaria", "state"]]],
      ["🇩🇪 Landkreis München, Bayern, Germany", "DE", [["Munich", "city"], ["Bavaria", "state"]]],
      ["🇮🇹 Comune di Roma, Lazio, Italy", "IT", [["Rome", "city"], ["Lazio", "state"]]],
      ["🇪🇸 Ciudad de Madrid, Spain", "ES", [["Madrid", "city"]]],
      ["🇳🇱 Gemeente Amsterdam, Noord-Holland, Netherlands", "NL", [["Amsterdam", "city"], ["North Holland", "state"]]],
      ["🇩🇰 Københavns Kommune, Denmark", "DK", [["Copenhagen", "city"]]],
      ["🇸🇪 Stockholms stad, Sweden", "SE", [["Stockholm", "city"]]],
      ["🇫🇮 Helsingin kaupunki, Finland", "FI", [["Helsinki", "city"]]],
      ["🇵🇱 Warszawy, Poland", "PL", [["Warsaw", "city"]]],
      ["🇨🇿 Prahy, Czech Republic", "CZ", [["Prague", "city"]]],
      ["🇭🇺 Budapest Főváros, Hungary", "HU", [["Budapest", "city"]]],
      ["🇷🇴 Municipiul București, Romania", "RO", [["Bucharest", "city"]]],
      ["🇬🇷 Dimos Athinaion, Greece", "GR", [["Athens", "city"]]],
      ["🇳🇬 State of Lagos, Nigeria", "NG", [["Lagos", "state"]]],
      ["🇿🇦 City of Cape Town Metropolitan Municipality, South Africa", "ZA", [["Cape Town", "city"]]],
      // UTC+3~+6 中東/東非/中亞/南亞
      ["🇹🇷 İstanbul Büyükşehir Belediyesi, Turkey", "TR", [["Istanbul", "city"]]],
      ["🇪🇬 Muhafazat al Qahirah, Egypt", "EG", [["Cairo", "city"]]],
      ["🇦🇪 Imarat Dubayy, United Arab Emirates", "AE", [["Dubai", "city"]]],
      ["🇦🇪 Imarat Abu Zaby, United Arab Emirates", "AE", [["Abu Dhabi", "city"]]],
      ["🇰🇪 Kaunti ya Nairobi, Kenya", "KE", [["Nairobi", "city"]]],
      ["🇹🇿 Mkoa wa Dar es Salaam, Tanzania", "TZ", [["Dar es Salaam", "city"]]],
      ["🇮🇷 Ostan-e Tehran, Iran", "IR", [["Tehran", "city"]]],
      ["🇦🇫 Wilayat-e Kabul, Afghanistan", "AF", [["Kabul", "city"]]],
      ["🇺🇿 Toshkent shahri, Uzbekistan", "UZ", [["Tashkent", "city"]]],
      ["🇳🇵 Kathmandu Mahanagarpalika, Nepal", "NP", [["Kathmandu", "city"]]],
      ["🇧🇩 Zila Dhaka, Bangladesh", "BD", [["Dhaka", "city"]]],
      // UTC+6:30~+9 緬甸/東南亞/東亞
      ["🇲🇲 Taing Yangon, Myanmar", "MM", [["Yangon", "city"]]],
      ["🇹🇭 Amphoe Mueang Chiang Mai, Thailand", "TH", [["Chiang Mai", "city"]]],
      ["🇮🇩 Kota Bandung, Jawa Barat, Indonesia", "ID", [["Bandung", "city"], ["West Java", "state"]]],
      ["🇲🇾 Bandaraya Kuala Lumpur, Malaysia", "MY", [["Kuala Lumpur", "city"]]],
      ["🇻🇳 Thanh pho Ho Chi Minh, Vietnam", "VN", [["Ho Chi Minh City", "city"]]],
      ["🇻🇳 Quan 1, Ho Chi Minh City, Vietnam", "VN", [["District 1", "city"], ["Ho Chi Minh City", "state"]]],
      ["🇰🇭 Krong Siem Reab, Cambodia", "KH", [["Siem Reap", "city"]]],
      ["🇵🇭 Lungsod ng Maynila, Philippines", "PH", [["Manila", "city"]]],
      ["🇹🇼 Xinyi Qu, Taipei, Taiwan", "TW", [["Xinyi District", "city"], ["Taipei", "state"]]],
      ["🇯🇵 Shinjuku-ku, Tokyo, Japan", "JP", [["Shinjuku", "city"], ["Tokyo", "state"]]],
      ["🇰🇷 Gangnam-gu, Seoul, South Korea", "KR", [["Gangnam", "city"], ["Seoul", "state"]]],
      // UTC+9:30~+14 澳洲/紐西蘭/太平洋
      ["🇦🇺 Brisbane City Council, Queensland, Australia", "AU", [["Brisbane", "city"], ["Queensland", "state"]]],
      ["🇳🇿 Auckland Council, New Zealand", "NZ", [["Auckland", "city"]]],
      ["🇫🇯 Suva City Council, Fiji", "FJ", [["Suva", "city"]]],
      ["🇳🇨 Province des Îles Loyauté, New Caledonia", "NC", [["Loyalty Islands", "state"]]],
      ["🇰🇮 Kiritimati Island, Kiribati", "KI", [["Christmas Island", "city"]]],
      ["🇰🇮 Tabuaeran, Kiribati", "KI", [["Fanning Island", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round11 alias/prefix");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    // 嚴格守衛：區別字不同就是不同地點，不靠子字串硬配
    for (const [a, b] of [
      ["Baker", "Baker Island"], ["Baker City", "Baker Island"],
      ["Howland", "Howland Island"], ["Baker Island", "Howland Island"],
      ["Wake", "Wake Island"], ["Jarvis", "Jarvis Island"],
      ["Fanning", "Fanning Island"], ["Midway", "Midway Atoll"],
      ["Palmyra", "Palmyra Atoll"], ["Johnston", "Johnston Atoll"],
      ["Kingman", "Kingman Reef"], ["Christmas", "Christmas Island"],
      ["Washington", "Washington Island"], ["Victoria", "Victoria Island"],
      ["Hawaii", "Hawaii Island"], ["Auckland", "Auckland Islands"],
      ["Hamilton", "Hamilton Island"], ["Flinders", "Flinders Island"],
      ["Smith", "Smith Island"], ["James", "James Island"],
      ["Long", "Long Island"], ["New York", "York"],
      ["North Carolina", "Carolina"], ["West Virginia", "Virginia"],
      ["Saint Louis", "Louis"], ["San Marcos", "Marcos"],
      ["Fort Worth", "Worth"], ["Port Arthur", "Arthur"],
      ["Mount Vernon", "Vernon"], ["District of Columbia", "Columbia"],
      ["State of Mexico", "Mexico"], ["State of Mexico", "Mexico City"],
      ["British Columbia", "Columbia"], ["Kota Kinabalu", "Kinabalu"],
      ["Rancho Santa Margarita", "Santa Margarita"],
      ["Guinea-Bissau", "Guinea"], ["District Heights", "Heights"],
      ["State College", "College"], ["City Island", "Island"],
      ["Town Creek", "Creek"], ["County Line", "Line"],
      ["Village Green", "Green"], ["Holmes Chapel", "Brereton"],
      ["Novi Grad", "Novi Sad"],
    ]) assert.ok(!parser.placeSegMatch(a, b), a + " !~ " + b);
    // 群島專名基底仍可對上完整形、單複數等價
    for (const [a, b] of [
      ["Galapagos", "Galapagos Islands"], ["Azores", "Azores Islands"],
      ["Faroe", "Faroe Islands"], ["Efate", "Efate Island"],
      ["Funafuti", "Funafuti Atoll"], ["Tongatapu", "Tongatapu Island"],
      ["Bali", "Bali Island"], ["Sylvania Waters", "Sylvania"],
      ["Baker Island", "Baker Islands"], ["Midway Atoll", "Midway Atolls"],
    ]) assert.ok(parser.placeSegMatch(a, b), a + " ~ " + b);
    // Baker/Howland UTC-12 顯示與國旗
    for (const [place, lat, lon] of [
      ["Baker Island", "0.19360", "-176.47690"],
      ["Howland Island", "0.81130", "-176.61770"],
    ]) {
      const parsed = parser.parseAll(
        "### Pikachu <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 20 · <:power:5> 600\n" +
        "🇺🇲 " + place + ", United States Minor Outlying Islands\n" +
        lat + "," + lon);
      parsed.spawns[0].coord = parsed.coords[0];
      const out = parser.formatSpawn(parsed.spawns[0], "");
      assert.ok(out.includes("🇺🇲 " + place), place + " flag: " + out);
      assert.ok(out.includes("𝑼𝑻𝑪-12"), place + " tz UTC-12: " + out);
    }
    console.log("Round11 west-to-east UTC-12 to +14 place alias/prefix/suffix + strict island guard ✓");
  }

  // 42) 第12輪：西→東 UTC-12→+14 再掃描（2027-01-01）：
  //     群島完整形（Cayman/Falkland/PEI/Cocos 等）、西/葡/法
  //     加勒比與大西洋島名、海地克里奧爾省名、尼加拉瓜自治區、
  //     北歐/波羅的海/波捷斯洛伐克/克塞波斯洛維尼亞屬格、
  //     義/法/捷/波/印/印尼/英聯邦行政前綴、國家原生名與舊名；
  //     同時移除裸名歧義別名（Bergen/Broken Hill/Kanton/Wallis/
  //     Westmorland/Saint-Jean/Cocos/Distrito Federal/Eger/
  //     Monastir/Salisbury/East/Bay/Saint/Nova），嚴格地理不放寬，
  //     另一隻不硬配。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(Object.keys(parser.placeSegAlias).length >= 21900,
      "round12 alias table, got " + Object.keys(parser.placeSegAlias).length);
    for (const k of ["bergen", "broken hill", "kanton", "wallis",
      "westmorland", "saint jean", "cocos", "distrito federal",
      "east", "bay", "saint", "nova", "eger", "monastir", "salisbury",
      "osh", "uvea", "ayer hitam", "butterworth", "saint carlos", "ocean",
      "ragusa", "kashi", "montalban", "faizabad", "susa", "thebes",
      "valenca", "marienburg", "rosenau", "mackenzie", "fort victoria",
      "admiralty", "saint blas", "isabel", "beaver", "golden", "silver",
      "evergreen", "aloha"])
      assert.ok(!parser.placeSegAlias[k], "ambiguous bare alias removed: " + k);
    const cases = [
      ["🇺🇸 Dutch Harbor, Alaska, United States", "US", [["Dutch Harbor", "city"], ["Alaska", "state"]]],
      ["🇨🇦 Qamani'tuaq, Nunavut, Canada", "CA", [["Baker Lake", "city"], ["Nunavut", "state"]]],
      ["🇺🇸 Mineápolis, Minnesota, United States", "US", [["Minneapolis", "city"], ["Minnesota", "state"]]],
      ["🇪🇨 Lago Agrio, Sucumbíos, Ecuador", "EC", [["Nueva Loja", "city"], ["Sucumbíos", "state"]]],
      ["🇩🇴 Santo Domingo, República Dominicana", "DO", [["Santo Domingo", "city"], ["Dominican Republic", "state"]]],
      ["🇰🇾 George Town, Islas Caimán", "KY", [["George Town", "city"], ["Cayman Islands", "state"]]],
      ["🇰🇾 George Town, Gran Caimán", "KY", [["George Town", "city"], ["Grand Cayman", "state"]]],
      ["🇫🇰 Stanley, Islas Malvinas", "FK", [["Stanley", "city"], ["Falkland Islands", "state"]]],
      ["🇨🇦 Charlottetown, Isla del Príncipe Eduardo, Canada", "CA", [["Charlottetown", "city"], ["Prince Edward Island", "state"]]],
      ["🇵🇹 Santa Cruz das Flores, Ilha das Flores, Portugal", "PT", [["Santa Cruz das Flores", "city"], ["Flores Island", "state"]]],
      ["🇵🇹 Vila do Porto, Ilha de Santa Maria, Portugal", "PT", [["Vila do Porto", "city"], ["Santa Maria Island", "state"]]],
      ["🇵🇲 Saint-Pierre, San Pedro y Miquelón", "PM", [["Saint Pierre", "city"], ["Saint Pierre and Miquelon", "state"]]],
      ["🇧🇶 Kralendijk, Caribisch Nederland", "BQ", [["Kralendijk", "city"], ["Caribbean Netherlands", "state"]]],
      ["🇭🇹 Cap-Haïtien, Depatman Nò, Haiti", "HT", [["Cap-Haïtien", "city"], ["North Department", "state"]]],
      ["🇵🇦 El Porvenir, Kuna Yala, Panama", "PA", [["El Porvenir", "city"], ["Guna Yala", "state"]]],
      ["🇳🇮 Puerto Cabezas, Región Autónoma de la Costa Caribe Norte, Nicaragua", "NI", [["Puerto Cabezas", "city"], ["North Caribbean Coast Autonomous Region", "state"]]],
      ["🇩🇴 Santo Domingo, Distrito Nacional, Dominican Republic", "DO", [["Santo Domingo", "city"], ["National District", "state"]]],
      ["🇨🇱 Coyhaique, Aisén, Chile", "CL", [["Coyhaique", "city"], ["Aysén Region", "state"]]],
      ["🇵🇾 Assunção, Paraguay", "PY", [["Asunción", "city"]]],
      ["🇺🇾 Montevidéu, Uruguay", "UY", [["Montevideo", "city"]]],
      ["🇭🇹 Porto Príncipe, Haiti", "HT", [["Port-au-Prince", "city"]]],
      ["🇺🇸 Newark, Nova Jérsei, United States", "US", [["Newark", "city"], ["New Jersey", "state"]]],
      ["🇨🇷 Isla del Coco, Costa Rica", "CR", [["Cocos Island", "city"], ["Costa Rica", "state"]]],
      ["🇨🇨 West Island, Cocos (Keeling) Islands, Australia", "CC", [["West Island", "city"], ["Cocos (Keeling) Islands", "state"]]],
      ["🇳🇴 Bergens kommune, Norway", "NO", [["Bergen", "city"]]],
      ["🇭🇷 Grad Zagreba, Croatia", "HR", [["Zagreb", "city"]]],
      ["🇸🇮 Mestna občina Ljubljane, Slovenia", "SI", [["Ljubljana", "city"]]],
      ["🇵🇱 Bielska-Białej, Poland", "PL", [["Bielsko-Biała", "city"]]],
      ["🇸🇰 Banskej Bystrice, Slovakia", "SK", [["Banská Bystrica", "city"]]],
      ["🇮🇹 Città metropolitana di Milano, Italy", "IT", [["Milan", "city"]]],
      ["🇮🇹 Città metropolitana di Roma Capitale, Italy", "IT", [["Rome", "city"]]],
      ["🇨🇿 Městská část Praha 1, Czech Republic", "CZ", [["Prague 1", "city"]]],
      ["🇨🇿 Hlavní město Praha, Czech Republic", "CZ", [["Prague", "city"]]],
      ["🇫🇷 Métropole de Lyon, France", "FR", [["Lyon", "city"]]],
      ["🇦🇱 Bashkia e Tiranës, Albania", "AL", [["Tirana", "city"]]],
      ["🇧🇬 Sofia, Balgariya", "BG", [["Sofia", "city"], ["Bulgaria", "state"]]],
      ["🇷🇺 Moscow, Rossiya", "RU", [["Moscow", "city"], ["Russia", "state"]]],
      ["🇨🇳 Beijing, Zhongguo", "CN", [["Beijing", "city"], ["China", "state"]]],
      ["🇵🇭 Manila, Pilipinas", "PH", [["Manila", "city"], ["Philippines", "state"]]],
      ["🇪🇬 Cairo, Misr", "EG", [["Cairo", "city"], ["Egypt", "state"]]],
      ["🇰🇷 Seoul, Hanguk", "KR", [["Seoul", "city"], ["South Korea", "state"]]],
      ["🇮🇩 Kota Administrasi Jakarta Selatan, Indonesia", "ID", [["South Jakarta", "city"]]],
      ["🇮🇩 Kabupaten Administrasi Kepulauan Seribu, Indonesia", "ID", [["Thousand Islands", "city"]]],
      ["🇮🇳 Brihanmumbai Municipal Corporation, India", "IN", [["Mumbai", "city"]]],
      ["🇰🇷 Seoul Special City, South Korea", "KR", [["Seoul", "city"]]],
      ["🇯🇵 Tokyo Metropolis, Japan", "JP", [["Tokyo", "city"]]],
      ["🇦🇺 Shire of Broome, Western Australia, Australia", "AU", [["Broome", "city"], ["Western Australia", "state"]]],
      ["🇰🇪 Westlands Sub-County, Nairobi, Kenya", "KE", [["Westlands", "city"], ["Nairobi", "state"]]],
      ["🇦🇺 Broken Hill, New South Wales, Australia", "AU", [["Broken Hill", "city"], ["New South Wales", "state"]]],
      ["🇳🇴 Bergen, Vestland, Norway", "NO", [["Bergen", "city"], ["Vestland", "state"]]],
      ["🇹🇳 Monastir, Tunisia", "TN", [["Monastir", "city"]]],
      ["🇬🇧 Salisbury, England, United Kingdom", "GB", [["Salisbury", "city"], ["England", "state"]]],
      ["🇰🇮 Kanton, Kiribati", "KI", [["Kanton", "city"]]],
      ["🇼🇫 Mata-Utu, Wallis, Wallis and Futuna", "WF", [["Mata-Utu", "city"], ["Wallis", "state"]]],
      ["🇺🇲 Île Baker, United States Minor Outlying Islands", "UM", [["Baker Island", "city"]]],
      ["🇨🇦 Queen Charlotte Islands, British Columbia, Canada", "CA", [["Haida Gwaii", "city"], ["British Columbia", "state"]]],
      ["🇫🇷 Ryssel, France", "FR", [["Lille", "city"]]],
      ["🇲🇻 Addu Atoll, Maldives", "MV", [["Seenu Atoll", "city"]]],
      ["🇳🇿 Rakiura, New Zealand", "NZ", [["Stewart Island", "city"]]],
      ["🇰🇮 Hull Island, Kiribati", "KI", [["Orona", "city"]]],
      ["🇰🇮 Abariringa, Kiribati", "KI", [["Kanton", "city"]]],
    ];
    for (const [place, cc, names] of cases) {
      const text =
        "### Aggron <:femalesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 32 · <:power:5> 2657\n" +
        place + "\n" +
        "### Crobat <:malesign:7>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 7 · <:power:5> 516\n" +
        "🇫🇷 Bonneville, Haute-Savoie, France\n" +
        "10.00000,20.00000";
      const parsed = parser.parseAll(text);
      parsed.coords[0].geo = {
        countryCode: cc, country: "", state: "", stateCode: "",
        city: names[0][0], road: "",
        names: names.map(([name, kind]) => ({
          name, kind, weight: kind === "city" ? 20000 : 5000,
        })),
      };
      const mismatched = parser.assignCoords(parsed.spawns, parsed.coords);
      assert.strictEqual(mismatched.length, 0, place + " coord not mismatched");
      assert.ok(parsed.spawns[0].coord, place + " paired via round12 alias/prefix");
      assert.ok(!parsed.spawns[1].coord, place + " other not force-paired");
    }
    for (const [a, b] of [
      ["Bergen", "Mons"], ["Monastir", "Bitola"], ["Salisbury", "Harare"],
      ["Broken Hill", "Kabwe"], ["Kanton", "Guangzhou"], ["Wallis", "Valais"],
      ["Eger", "Cheb"], ["Westmorland", "Cumbria"],
      ["Saint Jean", "Prince Edward Island"],
      ["Cocos Island", "Cocos (Keeling) Islands"], ["Cocos", "Cocos Island"],
      ["Cocos", "Cocos (Keeling) Islands"],
      ["Distrito Federal", "Mexico City"], ["East", "Istog"],
      ["Bay", "Massachusetts"], ["Saint", "Espiritu Santo"],
      ["Nova", "Northern Virginia"], ["Nova Varoš", "Northern Virginia"],
      ["Greater London", "London"], ["Sint Maarten", "Saint Martin"],
      ["Saint John", "St. John's"],
      ["Prince Edward Island", "Prince Edward Islands"],
      ["Flores Island", "Flores"], ["Santa Maria Island", "Santa Maria"],
      ["Cayman Islands", "Cayman"], ["Falkland Islands", "Falkland"],
      ["Cook Islands", "Cook"], ["Marshall Islands", "Marshall"],
      ["Solomon Islands", "Solomon"],
      ["Mariana Islands", "Northern Mariana Islands"],
      ["Northern Ireland", "Ireland"], ["Southern California", "California"],
      ["Koprivnice", "Koprivnica"], ["Pokrovsk", "Engels"],
      ["Osh", "Oshkosh"], ["Uvea", "Valais"], ["Butterworth", "Gcuwa"],
      ["Ragusa", "Dubrovnik"], ["Kashi", "Kashgar"], ["Susa", "Shush"],
      ["Thebes", "Thiva"], ["Mackenzie", "Linden"],
      ["Fort Victoria", "Masvingo"], ["Admiralty Island", "Manus"],
      ["San Blas", "Guna Yala"], ["Hull", "Orona"], ["Sydney", "Manra"],
      ["Baker", "Baker Island"], ["Howland", "Howland Island"],
      ["Christmas", "Christmas Island"], ["Washington", "Washington Island"],
      ["Victoria", "Victoria Island"], ["Hawaii", "Hawaii Island"],
      ["Auckland", "Auckland Islands"], ["New York", "York"],
      ["North Carolina", "Carolina"], ["West Virginia", "Virginia"],
      ["Kota Kinabalu", "Kinabalu"], ["Guinea-Bissau", "Guinea"],
      ["Holmes Chapel", "Brereton"],
    ]) assert.ok(!parser.placeSegMatch(a, b), a + " !~ " + b);
    console.log("Round12 west-to-east UTC-12 to +14 place alias/genitive/admin + ambiguous bare removal ✓");
  }

  // 43) 官方地名異動維護（2027-01-01 查核）：2026 南非 Gazette
  //     Barkly East->Ekhephini、Adendorp->Bishop Limba（Graaff-Reinet/
  //     East London 限定寫法已在表）、2026 Odisha 拼寫更正未配到的
  //     唯一舊名 Bargarh/Pallahara/Reamal、Kerala->Keralam、
  //     Nauru->Naoero（含國名換國旗）。同名裸名不配：Aberdeen/
  //     East London/Aul/Salipur/Soro/Nilgiri/Podia/Jalalabad；
  //     Jeypore 裸名移除（Odisha Jayapur 與 Rajasthan 歷史名
  //     Jeypore=Jaipur 同拼寫），不可誤配 Jaipur。Paschimbanga
  //     只是提案未生效，只作連寫別名。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(!parser.placeSegAlias["jeypore"], "jeypore bare alias removed");
    for (const [a, b] of [
      ["Barkly East", "Ekhephini"], ["Adendorp", "Bishop Limba"],
      ["Graaff-Reinet", "Robert Sobukwe"], ["Graaff-Reinet", "Robert Sobukwe Town"],
      ["East London South Africa", "KuGompo City"],
      ["East London Eastern Cape", "KuGompo City"],
      ["Aberdeen Eastern Cape", "Xamdeboo"],
      ["Bargarh", "Baragada"], ["Pallahara", "Palalahada"],
      ["Reamal", "Riamal"], ["Aul Odisha", "Aali"],
      ["Salipur Odisha", "Salepur"], ["Nilgiri Odisha", "Nilagiri"],
      ["Jeypore Odisha", "Jayapur"], ["Jeypore", "Jeypore"],
      ["Kerala", "Keralam"], ["Nauru", "Naoero"],
      ["Cuttack", "Kataka"], ["Balasore", "Baleshwar"],
      ["Paschimbanga", "West Bengal"], ["Gaya", "Gaya Ji"],
      ["Port Blair", "Sri Vijaya Puram"],
    ]) assert.ok(parser.placeSegMatch(a, b), a + " ~ " + b);
    for (const [a, b] of [
      ["Aberdeen", "Xamdeboo"], ["East London", "KuGompo City"],
      ["East London", "London"], ["Aul", "Aali"],
      ["Salipur", "Salepur"], ["Soro", "Sora"],
      ["Nilgiri", "Nilagiri"], ["Podia", "Padia"],
      ["Jeypore", "Jaipur"], ["Jeypore", "Jayapur"],
      ["Jalalabad", "Parshurampuri"], ["Barkly East", "Barkly West"],
      ["Bargarh", "Balangir"], ["Keralam", "Karnataka"],
      ["Naoero", "Palau"],
    ]) assert.ok(!parser.placeSegMatch(a, b), a + " !~ " + b);
    // Naoero 國名段換國旗（2026 官方改名，舊名 Nauru 照舊）
    for (const country of ["Naoero", "Republic of Naoero", "Nauru"]) {
      const parsed = parser.parseAll(
        "### Pikachu <:malesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 871\n" +
        "Yaren, " + country + "\n-0.54700,166.92100");
      parsed.spawns[0].coord = parsed.coords[0];
      const out = parser.formatSpawn(parsed.spawns[0], "");
      assert.ok(out.includes("🇳🇷 Yaren"), country + " flag: " + out);
    }
    console.log("Official place-name changes 2026 (ZA/Odisha/Keralam/Naoero) + ambiguous bare guards ✓");
  }

  // 44) 官方地名異動維護（2027-01-02 查核）：法國 Décret
  //     n° 2026-1147 六市鎮 2027-01-01 起改名。Cerdon 裸名與
  //     Ain 省同名歧義、只收 Loiret 限定；Prémierfait->
  //     Premierfait 去重音同形。Badarpur 只是市政委員會改名、
  //     城鎮未改，不可配 Siddheswar Dham。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.ok(!parser.placeSegAlias["cerdon"], "cerdon bare alias absent");
    assert.ok(!parser.placeSegAlias["badarpur"], "badarpur town alias absent");
    for (const [a, b] of [
      ["Audierne", "Audierne-Esquibien"], ["Gwaien", "Audierne-Esquibien"],
      ["Gwaien", "Audierne"], ["Cerdon Loiret", "Cerdon-du-Loiret"],
      ["Fillé", "Fillé-sur-Sarthe"], ["Lamagistère", "La Magistère"],
      ["Ouistreham", "Ouistreham-Riva-Bella"],
      ["Prémierfait", "Premierfait"],
    ]) assert.ok(parser.placeSegMatch(a, b), a + " ~ " + b);
    for (const [a, b] of [
      ["Badarpur", "Siddheswar Dham"],
      ["Badarpur", "Siddheshwardham"],
    ]) assert.ok(!parser.placeSegMatch(a, b), a + " !~ " + b);
    console.log("Official place-name changes FR 2027-01-01 (decret 2026-1147) + Cerdon/Badarpur guards ✓");
  }

  // 下雪天氣加成符號 ⛄️（冰屬性圖示仍 ❄️）、雨天 ☔️（水屬性仍 💧）
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const mk = (mark) => parser.formatSpawn(parser.parseAll(
      "### Avalugg <:femalesign:1> " + mark + "\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 3000\n" +
      "<:moveset:6> Ice Fang / Crunch\n🇨🇦 Toronto, Ontario, Canada\n43.70000,-79.40000"
    ).spawns[0], "");
    for (const mark of ["<:snowy:2>", ":snow:", "❄️", "🌨️", "☃️", "⛄️", "Weather: Snowy", "下雪加成"]) {
      const out = mk(mark);
      assert.ok(out.includes("♀ ⛄️ ❄️"), "snow weather ⛄️ + ice type ❄️: " + mark + " -> " + out.split("\n")[0]);
      assert.ok(out.includes("❄️冰凍牙"), "ice move icon stays ❄️: " + mark);
    }
    // 只標 Weather Boosted、冰+鋼同屬下雪 → 反推 ⛄️
    const boosted = parser.formatSpawn(parser.parseAll(
      "### Avalugg <:femalesign:1> Weather Boosted\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 3000\n" +
      "🇨🇦 Toronto, Ontario, Canada\n43.70000,-79.40000"
    ).spawns[0], "");
    assert.ok(boosted.includes("♀ ⛄️ ❄️"), "boosted infer snow ⛄️: " + boosted.split("\n")[0]);
    // 雨天天氣加成 ☔️，水屬性/水招式仍 💧
    const mkRain = (mark) => parser.formatSpawn(parser.parseAll(
      "### Mudkip <:malesign:1> " + mark + "\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 1000\n" +
      "<:moveset:6> Water Gun / Surf\n🇹🇼 Taipei, Taiwan\n25.03000,121.56000"
    ).spawns[0], "");
    for (const mark of ["<:rainy:2>", ":rain:", "🌧️", "🌦️", "⛈️", "☔️", "Weather: Rainy", "雨天加成"]) {
      const out = mkRain(mark);
      assert.ok(out.includes("♂ ☔️ 💧"), "rain weather ☔️ + water type 💧: " + mark + " -> " + out.split("\n")[0]);
      assert.ok(out.includes("💧水槍"), "water move icon stays 💧: " + mark);
    }
    const boostedRain = parser.formatSpawn(parser.parseAll(
      "### Mudkip <:malesign:1> Weather Boosted\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 1000\n" +
      "🇹🇼 Taipei, Taiwan\n25.03000,121.56000"
    ).spawns[0], "");
    assert.ok(boostedRain.includes("♂ ☔️ 💧"), "boosted infer rain ☔️: " + boostedRain.split("\n")[0]);
    // 起風天氣加成 🪁，飛行屬性/飛行招式仍 🪽
    const mkWind = (mark) => parser.formatSpawn(parser.parseAll(
      "### Crobat <:femalesign:1> " + mark + "\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 2000\n" +
      "<:moveset:6> Gust / Shadow Ball\n🇬🇧 Gloucester, Gloucestershire, United Kingdom\n51.86000,-2.24000"
    ).spawns[0], "");
    for (const mark of ["<:windy:2>", ":wind:", "🌬️", "💨", "🪁", ":kite:", "Weather: Windy", "起風加成", "強風加成"]) {
      const out = mkWind(mark);
      assert.ok(out.includes("♀ 🪁 ☠️🪽"), "windy weather 🪁 + flying type 🪽: " + mark + " -> " + out.split("\n")[0]);
      assert.ok(out.includes("🪽起風"), "flying move icon stays 🪽: " + mark);
      assert.ok(!out.includes("🌬"), "no old windy icon: " + mark);
    }
    // 只標 Weather Boosted、龍+飛行同屬起風 → 反推 🪁
    const boostedWind = parser.formatSpawn(parser.parseAll(
      "### Dragonite <:malesign:1> Weather Boosted\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 3000\n" +
      "<:moveset:6> Dragon Breath / Hurricane\n🇹🇼 Taipei, Taiwan\n25.03000,121.56000"
    ).spawns[0], "");
    assert.ok(boostedWind.includes("♂ 🪁 🐉🪽"), "boosted infer windy 🪁: " + boostedWind.split("\n")[0]);
    assert.ok(boostedWind.includes("🪽暴風"), "flying move icon stays 🪽 (boosted)");
    console.log("Snow ⛄️ / rain ☔️ / windy 🪁 weather icons (ice ❄️ / water 💧 / flying 🪽 unchanged) ✓");
  }

  // Nidoran-f／Nidoran-m slug 寫法（2026-12-21 LINE 解不出來）：
  // 資料表是 Nidoran♀／Nidoran♂（nidoran female／male），
  // Pokedex100 寫 Nidoran-f（nidoran f）主怪抓不到、整筆被丟掉。
  // 單隻 Pokedex100 原例經 webhook 要解出、座標配上（Nassau 段對上，
  // 不是邊境救回、不加提醒）；-m 對應尼多朗，不可串到尼多蘭。
  {
    const nidoranF =
      ":flag_us: ***Nidoran-f*** <a:29:396694669930528771>" +
      "<a:shiny:622469442395439135> IV100 (A15/D15/S15) **CP757** " +
      "**L35** ♀ (DSP in 20m55s) - *Point Lookout, Nassau*\n" +
      "40.617563,-73.578262";
    const reply = await postEvent(nidoranF, "token-nidoran-f", "Unidoranf");
    assert.strictEqual(reply.messages.length, 1,
      "Nidoran-f single reply");
    const out = reply.messages[0].text;
    assert.ok(out.includes("#0029 尼多蘭"), "Nidoran-f -> 尼多蘭: " + out);
    assert.ok(out.includes("♀"), "Nidoran-f female sign: " + out);
    assert.ok(out.includes("𝑪𝑷 757"), "Nidoran-f CP: " + out);
    assert.ok(out.includes("𝑳𝑽 35🈵"), "Nidoran-f LV35: " + out);
    assert.ok(out.includes("🇺🇸 Point Lookout, Nassau"),
      "Nidoran-f place shown: " + out);
    assert.ok(out.includes("𝑼𝑻𝑪-5"), "Nidoran-f UTC-5: " + out);
    assert.ok(out.endsWith("40.61756,-73.57826"),
      "Nidoran-f coord paired: " + out);
    assert.ok(!out.includes("座標未提供"), "Nidoran-f coord not missing");
    // Nidoran-m 同類寫法 → 尼多朗 #0032 ♂
    const replyM = await postEvent(
      nidoranF.replace("Nidoran-f", "Nidoran-m")
        .replace("<a:29:", "<a:32:").replace("♀", "♂"),
      "token-nidoran-m", "Unidoranm");
    assert.strictEqual(replyM.messages.length, 1, "Nidoran-m single reply");
    assert.ok(replyM.messages[0].text.includes("#0032 尼多朗"),
      "Nidoran-m -> 尼多朗: " + replyM.messages[0].text);
    assert.ok(replyM.messages[0].text.includes("♂"),
      "Nidoran-m male sign: " + replyM.messages[0].text);
    console.log("Nidoran-f/Nidoran-m slug names parse via webhook ✓");
  }

  // 相片報怪：Wooper 截圖 OCR 原文（tesseract chi_tra+eng 實測輸出）
  {
    const ocrText =
      "Ji: LL#2831 GL#1 UL#1\n士王: GL#3357 UL#1\n" +
      "寢 烏 波 wm2\ne ' 烏 波 u “ / CP 476\nw100% 15/15/15 670-681\n";
    const fields = _test.extractPhotoFields(ocrText);
    assert.strictEqual(fields.species_en, "Wooper", "photo species");
    assert.strictEqual(fields.cp, 476, "photo CP");
    assert.deepStrictEqual(fields.iv, [15, 15, 15], "photo IV");
    assert.strictEqual(fields.iv_percent, 100, "photo IV%");
    const report = _test.synthesizePhotoReport(fields);
    assert.ok(report.startsWith("Paldean Wooper\n"), "photo report: " + report);
    assert.ok(/^GL#1$/m.test(report),
      "photo PvP Wooper GL#1 bare: " + report);
    assert.ok(report.includes("UL#1 as Clodsire"),
      "photo PvP Clodsire UL#1: " + report);
    assert.ok(!report.includes("GL#1 as Clodsire"),
      "photo PvP must not fold GL#1 onto Clodsire: " + report);
    // 等級沒讀到但 CP476＋帕底亞烏波＋IV100 exact match 唯一 LV26
    // （已知截圖等級），反推補上，不是亂猜
    assert.ok(report.includes("Level 26"),
      "photo OCR CP476 derives LV26 exact: " + report);

    const img = await _test.downloadLineImage({ id: "12345" });
    assert.strictEqual(lineContentAuth[lineContentAuth.length - 1],
      "Bearer test-token", "photo download via origin bot1 token");
    await _test.downloadLineImage({ id: "12345" }, { channelId: 2 });
    assert.strictEqual(lineContentAuth[lineContentAuth.length - 1],
      "Bearer test-token-2", "photo download via origin bot2 token");
    assert.strictEqual(img.mime, "image/jpeg", "LINE image download mime");
    assert.ok(img.buf.length > 0, "LINE image download bytes");

    const before = replies.length;
    await _test.handleImageEvent({
      type: "message", replyToken: "token-photo", timestamp: Date.now(),
      source: { type: "user", userId: "Uphoto" },
      message: { type: "image", id: "12345" },
    }, { image: img, ocrText });
    assert.strictEqual(replies.length, before + 1, "photo reply sent");
    const msgs = replies[replies.length - 1].messages;
    assert.strictEqual(msgs[0].text, _test.PHOTO_OCR_NOTE,
      "photo OCR note first");
    assert.ok(msgs[1].text.includes("#0194 帕底亞烏波"),
      "photo spawn: " + msgs[1].text);
    assert.ok(msgs[1].text.includes("𝑰𝑽 💯 (𝑨15/𝑫15/𝑺15)"), "photo IV line");
    assert.ok(msgs[1].text.includes("𝑪𝑷 476"), "photo CP line");
    assert.ok(msgs[1].text.includes("座標未提供"), "photo coord missing");

    // 後補座標 → 完整版（Ariake, Tokyo UTC+9）
    const reply2 = await postEvent("35.63116,139.79664",
                                   "token-photo-coord", "Uphoto");
    const out2 = reply2.messages[0].text;
    assert.ok(out2.includes("🇯🇵 Ariake, Tokyo"), "photo+coord place: " + out2);
    assert.ok(out2.includes("𝑼𝑻𝑪+9"), "photo+coord UTC: " + out2);
    assert.ok(out2.endsWith("35.63116,139.79664"),
      "photo+coord coord: " + out2);
    console.log("photo spawn OCR + coord follow-up ✓");
  }

  // 相片無原文地名＋新加坡座標：國旗地名全靠反查補。反查先失敗
  // 一次（503）要重試補回 🇸🇬 Tuas, Singapore＋Local time 𝑼𝑻𝑪+8
  {
    const report = JSON.stringify({
      species: "Pikachu", gender: "♂", cp: 871, level: 35,
      iv: [15, 15, 15], pvp: [],
    });
    nominatimFailTimes = 1;
    const callsBefore = nominatimCalls;
    const parsed = await _test.parseSpawnText(
      report + "\n1.27993,103.63957", Date.now(), "sig",
      { geoRetryDelayMs: 0 });
    assert.strictEqual(nominatimCalls - callsBefore, 2,
      "photo no-place geo retried once after 503");
    assert.strictEqual(parsed.mismatched.length, 0,
      "Singapore photo coord paired");
    const out = parsed.texts[0];
    assert.ok(out.includes("🇸🇬 Tuas, Singapore"),
      "Singapore flag place UTC: " + out);
    assert.ok(/\d\d:\d\d𝑳𝑻  𝑼𝑻𝑪/.test(out),
      "Singapore local time: " + out);
    assert.ok(out.endsWith("1.27993,103.63957"),
      "Singapore coord last: " + out);

    // 空 geo 毒快取（記憶體＋Redis 都有無國家無城市的舊 geo）：
    // 當 miss 重查補回，不可被快取擋 30 天
    const emptyGeo = { countryCode: null, city: "", hierarchy: [],
                       names: [], displayName: "" };
    _test.geoMemoryCache.set("1.29000,103.85000", emptyGeo);
    redisStore.set("geo:1.29000,103.85000", JSON.stringify(emptyGeo));
    const parsed2 = await _test.parseSpawnText(
      report + "\n1.29000,103.85000", Date.now(), "sig",
      { geoRetryDelayMs: 0 });
    assert.ok(parsed2.texts[0].includes("🇸🇬 Bugis, Singapore"),
      "empty geo cache re-fetched: " + parsed2.texts[0]);

    // 反查全失敗：照舊配座標、𝑼𝑻𝑪/Local time 照出，且失敗不進
    // 快取——服務恢復後同座標重貼就補得回國旗地名
    nominatimFail = true;
    const parsed3 = await _test.parseSpawnText(
      report + "\n1.30000,103.80000", Date.now(), "sig",
      { geoRetryDelayMs: 0 });
    nominatimFail = false;
    assert.ok(parsed3.texts[0].includes("𝑼𝑻𝑪+8") &&
              parsed3.texts[0].endsWith("1.30000,103.80000"),
      "geo down still UTC+coord: " + parsed3.texts[0]);
    const parsed4 = await _test.parseSpawnText(
      report + "\n1.30000,103.80000", Date.now(), "sig",
      { geoRetryDelayMs: 0 });
    assert.ok(parsed4.texts[0].includes(
      "🇸🇬 Jurong East, Singapore"),
      "geo failure not cached, retest recovers: " + parsed4.texts[0]);
    console.log("photo Singapore coord flag/place/UTC retry+cache ✓");
  }

  // 無地名大批次（2027-01-02 Treecko 28 筆後 8 筆沒國旗例）：
  // 反查每筆慢 900ms、前 4 筆第一次失敗、最後 1 筆回空 geo。
  // 全部 28 筆必須先打完第一次反查才可重試，後段座標不可被
  // 前段重試＋固定 20 秒預算餓死；空 geo 不進快取、服務恢復
  // 後重貼補得回。總預算依波次放大（28/4=7 波→45 秒上限）。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const missingCoords = [
      "1.835329,-157.335393", "1.835238,-157.333903",
      "1.772317,-157.272357", "1.766678,-157.261091",
      "1.701279,-157.213049", "1.92562,-157.38623",
      "-37.58292,144.74356", "-41.31300,174.81259",
    ];
    const coords28 = [
      ...Array.from({ length: 20 }, (_, i) =>
        (1.6 + i * 0.002).toFixed(5) + "," +
        (-157.4 + i * 0.002).toFixed(5)),
      ...missingCoords,
    ];
    const text28 = coords28.map((coord, i) =>
      "Treecko IV100 (A15/D15/S15)\nLevel: " +
      (1 + i) + "\nCP: " + (100 + i) + "\nLocation: " + coord +
      "\nTimestamp: 09:00:00\nNo cooldown").join("\n\n");
    const parsed = parser.parseAll(text28);
    assert.strictEqual(parsed.spawns.length, 28, "28 Treecko spawns");
    assert.strictEqual(parsed.coords.length, 28, "28 Treecko coords");
    const indexByCoord = new Map(coords28.map((coord, i) => [
      parser.formatCoord(parsed.coords[i]), i,
    ]));
    const starts = [];
    const attempts = new Map();
    let recoverLast = false;
    let forwardCalls = 0;
    const slowReverse = async (co) => {
      const key = parser.formatCoord(co);
      const idx = indexByCoord.get(key);
      starts.push(idx);
      const attempt = (attempts.get(idx) || 0) + 1;
      attempts.set(idx, attempt);
      await new Promise((resolve) => setTimeout(resolve, 900));
      if (idx < 4 && attempt === 1) return null;
      if (idx === 27 && !recoverLast) {
        return { countryCode: null, city: "", hierarchy: [],
                 names: [], displayName: "" };
      }
      if (idx === 25) {
        return { countryCode: "AU", country: "Australia",
                 city: "Melbourne", names: [
                   { name: "Melbourne", kind: "city", weight: 7000 }],
                 displayName: "Melbourne, Australia" };
      }
      if (idx >= 26) {
        return { countryCode: "NZ", country: "New Zealand",
                 city: "Wellington", names: [
                   { name: "Wellington", kind: "city", weight: 7000 }],
                 displayName: "Wellington, New Zealand" };
      }
      return { countryCode: "KI", country: "Kiribati",
               city: "Tarawa", names: [
                 { name: "Tarawa", kind: "city", weight: 7000 }],
               displayName: "Tarawa, Kiribati" };
    };
    const startedAt = Date.now();
    const mismatched = await parser.assignCoordsVerified(
      parsed.spawns, parsed.coords, {
        budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
        concurrency: 4, geoRetryDelayMs: 0, reversePacingMs: 0,
        reverseGeocode: slowReverse,
        forwardGeocode: async () => { forwardCalls++; return null; },
      });
    const took28 = Date.now() - startedAt;
    assert.strictEqual(mismatched.length, 0, "28 no-place none mismatched");
    assert.strictEqual(forwardCalls, 0, "28 no-place skips forward");
    assert.strictEqual(starts.length, 33,
      "28 first attempts + 5 retries, got " + starts.length);
    assert.strictEqual(new Set(starts.slice(0, 28)).size, 28,
      "every coord first attempt before any retry: " + starts.join(","));
    assert.ok(starts.slice(28).every((idx) => idx < 4 || idx === 27),
      "only failed essential coords retry: " + starts.join(","));
    assert.ok(took28 >= 6000 && took28 < 12000,
      "28 slow reverse phased, took " + took28 + "ms");
    parsed.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    const outputs28 = parsed.spawns.map((sp) =>
      parser.formatSpawn(sp, "sig"));
    for (let i = 0; i < 25; i++) {
      assert.ok(outputs28[i].includes("🇰🇮 Tarawa"),
        "Treecko " + i + " flag/place: " + outputs28[i]);
    }
    assert.ok(outputs28[25].includes("🇦🇺 Melbourne"),
      "Treecko AU flag/place: " + outputs28[25]);
    assert.ok(outputs28[26].includes("🇳🇿 Wellington"),
      "Treecko NZ flag/place: " + outputs28[26]);
    assert.ok(!outputs28[27].includes("🇳🇿") &&
              !outputs28[27].includes("Wellington") &&
              outputs28[27].includes("𝑼𝑻𝑪+13") &&
              outputs28[27].endsWith("-41.31300,174.81259"),
      "empty geo invents no flag/place: " + outputs28[27]);

    // 空 geo 沒進 parser 記憶體快取：服務恢復後同批重跑，
    // 只補最後一筆國旗地名，其餘已成功座標不重查。
    recoverLast = true;
    const startsBeforeRecover = starts.length;
    await parser.assignCoordsVerified(parsed.spawns, parsed.coords, {
      budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
      concurrency: 4, geoRetryDelayMs: 0, reversePacingMs: 0,
      reverseGeocode: slowReverse,
      forwardGeocode: async () => null,
    });
    assert.deepStrictEqual(starts.slice(startsBeforeRecover), [27],
      "empty geo not cached, only failed coord re-fetched");
    parser.reconcileSpawnGeo(parsed.spawns[27]);
    assert.ok(parser.formatSpawn(parsed.spawns[27], "sig")
      .includes("🇳🇿 Wellington"), "recovered coord flag/place");

    // 純有地名批次：反查全失敗也不重試、不放大拖慢，
    // 原文國旗地名照常顯示（嚴格配對行為不變）。
    const namedText = Array.from({ length: 8 }, (_, i) =>
      "### Lucario <:malesign:1>\n" +
      "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> " +
      (2400 + i) + "\n" +
      "🇺🇸 San Marcos, California, United States\n" +
      (33.3 + i * 0.01).toFixed(5) + ",-117.16610").join("\n\n");
    const named = parser.parseAll(namedText);
    const namedStarts = [];
    const namedStartedAt = Date.now();
    const namedMismatched = await parser.assignCoordsVerified(
      named.spawns, named.coords, {
        budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
        concurrency: 4, geoRetryDelayMs: 0, reversePacingMs: 0,
        reverseGeocode: async (co) => {
          namedStarts.push(parser.formatCoord(co));
          await new Promise((resolve) => setTimeout(resolve, 100));
          return null;
        },
        forwardGeocode: async () => null,
      });
    assert.strictEqual(namedStarts.length, 8,
      "named batch no reverse retry");
    assert.strictEqual(new Set(namedStarts).size, 8,
      "named batch each coord once");
    assert.ok(Date.now() - namedStartedAt < 2000,
      "named batch not slowed by essential budget");
    assert.strictEqual(namedMismatched.length, 0,
      "named reverse failure keeps structural pairing");
    named.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    assert.ok(named.spawns.every((sp) =>
      parser.formatSpawn(sp, "sig").includes("🇺🇸 San Marcos")),
      "named batch source flag/place retained");

    // 混合結構批次：無地名首查優先，但有地名座標也必須在
    // 無地名重試之前完成第一次反查。
    const mixed = parser.parseAll([
      "Treecko IV100 (A15/D15/S15)\nLevel: 1\n" +
        "CP: 14\nLocation: 1.90000,-157.30000",
      "### Lucario <:malesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 2400\n" +
        "🇺🇸 San Marcos, California, United States\n33.54000,-117.16610",
      "Treecko IV100 (A15/D15/S15)\nLevel: 2\n" +
        "CP: 30\nLocation: 1.91000,-157.31000",
      "### Lucario <:malesign:1>\n" +
        "<:IV:3> 100% (15/15/15) · <:level:4> 35 · <:power:5> 2401\n" +
        "🇺🇸 San Marcos, California, United States\n33.55000,-117.16610",
    ].join("\n\n"));
    const mixedStarts = [];
    const mixedAttempts = new Map();
    await parser.assignCoordsVerified(mixed.spawns, mixed.coords, {
      budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
      concurrency: 2, geoRetryDelayMs: 0, reversePacingMs: 0,
      reverseGeocode: async (co) => {
        const key = parser.formatCoord(co);
        mixedStarts.push(key);
        const attempt = (mixedAttempts.get(key) || 0) + 1;
        mixedAttempts.set(key, attempt);
        await new Promise((resolve) => setTimeout(resolve, 50));
        if (co.lat < 10 && attempt === 1) return null;
        return co.lat < 10
          ? { countryCode: "KI", country: "Kiribati", city: "Tarawa",
              names: [{ name: "Tarawa", kind: "city", weight: 7000 }],
              displayName: "Tarawa, Kiribati" }
          : { countryCode: "US", country: "United States",
              city: "San Marcos", state: "California", stateCode: "CA",
              names: [{ name: "San Marcos", kind: "city", weight: 7000 },
                      { name: "California", kind: "state", weight: 5000 }],
              displayName: "San Marcos, California, United States" };
      },
      forwardGeocode: async () => null,
    });
    assert.strictEqual(new Set(mixedStarts.slice(0, 4)).size, 4,
      "mixed batch all first attempts before retry: " +
      mixedStarts.join(","));
    assert.strictEqual(mixedStarts.length, 6,
      "mixed batch only two essential retries");
    console.log("28 no-place slow reverse first-attempts before retries ✓");
  }

  // Nominatim 限流快速失敗（2027-01-02 09:21 32 筆後 12 筆例）：
  // 首查全 429 時改打備援供應商，32 筆國旗地名全補回；
  // BDC 映射不可把 Kiritimati 寫成首都 Tarawa；備援也全失敗
  // 時不捏造、失敗不進快取。另測 Nominatim 啟動節流間隔。
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const bdcNz = {
      countryName: "New Zealand", countryCode: "NZ",
      principalSubdivision: "Northland",
      principalSubdivisionCode: "NZ-NTL",
      city: "Whangarei", locality: "Kauri",
      localityInfo: {
        administrative: [
          { order: 6, adminLevel: 2, name: "New Zealand" },
          { order: 8, adminLevel: 4, name: "Northland" },
          { order: 10, adminLevel: 6, name: "Whangarei" },
        ],
        informative: [
          { order: 11, name: "Kauri",
            description: "human settlement in New Zealand" },
        ],
      },
    };
    const bdcKi = {
      countryName: "Kiribati", countryCode: "KI",
      principalSubdivision: "Line Islands",
      principalSubdivisionCode: "KI-L",
      city: "Tarawa", locality: "Tarawa",
      localityInfo: {
        administrative: [
          { order: 4, adminLevel: 2, name: "Tarawa",
            description: "capital of Kiribati" },
          { order: 5, adminLevel: 2, name: "Kiribati" },
          { order: 6, adminLevel: 4, name: "Line Islands" },
          { order: 8, adminLevel: 8, name: "Kiritimati" },
        ],
        informative: [],
      },
    };
    const bdcSg = {
      countryName: "Singapore", countryCode: "SG",
      principalSubdivision: "South West",
      principalSubdivisionCode: "SG-05",
      city: "Singapore", locality: "Tuas",
      localityInfo: {
        administrative: [
          { order: 5, adminLevel: 2, name: "Singapore" },
          { order: 10, adminLevel: 5, name: "West Region" },
          { order: 13, adminLevel: 6, name: "Tuas" },
          { order: 15, adminLevel: 7, name: "Tuas View Extension" },
        ],
        informative: [],
      },
    };
    const kiGeo = parser.geoFromBigDataCloud(bdcKi);
    assert.strictEqual(kiGeo.countryCode, "KI", "BDC KI country");
    assert.strictEqual(kiGeo.city, "Kiritimati",
      "BDC Kiribati city not Tarawa: " + kiGeo.city);
    assert.ok(!kiGeo.displayName.includes("Tarawa"),
      "BDC Kiribati display no Tarawa: " + kiGeo.displayName);
    assert.ok(kiGeo.hierarchy.some((h) => h.name === "Kiritimati"),
      "BDC Kiribati hierarchy Kiritimati");
    const sgGeo = parser.geoFromBigDataCloud(bdcSg);
    assert.strictEqual(sgGeo.city, "Singapore", "BDC SG city");
    assert.strictEqual(sgGeo.hierarchy[0].name, "Tuas",
      "BDC SG locality Tuas");

    const coords32 = [
      "-35.646849,174.313065", "-35.645989,174.311992",
      "-35.48917,173.26453", "1.835340,-157.335390",
      "1.279940,103.639580",
      ...Array.from({ length: 27 }, (_, i) =>
        (-35.6 + i * 0.001).toFixed(5) + "," +
        (174.3 + i * 0.001).toFixed(5)),
    ];
    const text32 = coords32.map((coord, i) =>
      "Treecko IV100 (A15/D15/S15)\nLevel: " +
      (1 + (i % 35)) + "\nCP: " + (100 + i) +
      "\nLocation: " + coord).join("\n\n");
    const parsed32 = parser.parseAll(text32);
    assert.strictEqual(parsed32.spawns.length, 32, "32 Treecko spawns");
    let primaryCalls = 0, fallbackCalls = 0;
    const mismatched32 = await parser.assignCoordsVerified(
      parsed32.spawns, parsed32.coords, {
        budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
        concurrency: 4, geoRetryDelayMs: 0, reversePacingMs: 0,
        reverseGeocode: async () => { primaryCalls++; return null; },
        reverseGeocodeFallback: async (co) => {
          fallbackCalls++;
          if (co.lat > 1 && co.lon < 0)
            return parser.geoFromBigDataCloud(bdcKi);
          if (co.lat > 1 && co.lon > 100)
            return parser.geoFromBigDataCloud(bdcSg);
          return parser.geoFromBigDataCloud(bdcNz);
        },
        forwardGeocode: async () => null,
      });
    assert.strictEqual(mismatched32.length, 0, "32 fallback none mismatched");
    assert.strictEqual(primaryCalls, 32,
      "32 primary 429 attempts, got " + primaryCalls);
    assert.strictEqual(fallbackCalls, 32,
      "32 fallback attempts, got " + fallbackCalls);
    parsed32.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    const outputs32 = parsed32.spawns.map((sp) =>
      parser.formatSpawn(sp, "sig"));
    outputs32.forEach((out, i) => {
      assert.ok(/🇳🇿|🇰🇮|🇸🇬/.test(out),
        "32 fallback flag " + i + ": " + out);
    });
    assert.ok(outputs32[0].includes("🇳🇿 Kauri, Whangarei"),
      "fallback NZ place: " + outputs32[0]);
    assert.ok(outputs32[3].includes("🇰🇮 Kiritimati") &&
              !outputs32[3].includes("Tarawa"),
      "fallback KI place not Tarawa: " + outputs32[3]);
    assert.ok(outputs32[4].includes("🇸🇬 Tuas, Singapore"),
      "fallback SG place: " + outputs32[4]);

    // 首查不節流、只節流失敗復原：32 筆前 20 平行快速成功、
    // 後 12 快速失敗（2027-01-02 09:21 實測形狀），無備援 key
    // 時失敗的 12 筆才以節流間隔重試 Nominatim。測試把節流
    // 縮放成 20ms（正式 1100ms）：首查若被節流，32 筆啟動
    // 至少跨 620ms；復原 12 筆啟動間隔須 >=15ms。
    const paced = parser.parseAll(coords32.map((coord, i) => {
      const [lat, lon] = coord.split(",").map(Number);
      return "Treecko IV100 (A15/D15/S15)\nLevel: " +
        (1 + (i % 35)) + "\nCP: " + (200 + i) + "\nLocation: " +
        (lat + 0.2).toFixed(5) + "," + (lon + 0.2).toFixed(5);
    }).join("\n\n"));
    const reverseStarts = [];
    let reverseCalls = 0, lastRecoveryStart = 0;
    const pacedT0 = Date.now();
    await parser.assignCoordsVerified(paced.spawns, paced.coords, {
      budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
      concurrency: 4, geoRetryDelayMs: 0, reversePacingMs: 20,
      reverseGeocode: async () => {
        const now = Date.now();
        reverseStarts.push(now);
        reverseCalls++;
        if (reverseCalls <= 20)
          return parser.geoFromBigDataCloud(bdcNz);
        if (reverseCalls <= 32) return null; // 後 12 首查快速失敗
        const tooFast = now - lastRecoveryStart < 15;
        lastRecoveryStart = now;
        if (tooFast) return null; // 復原啟動太近仍被限流
        return parser.geoFromBigDataCloud(bdcNz);
      },
      reverseGeocodeFallback: async () => null,
      forwardGeocode: async () => null,
    });
    const pacedElapsed = Date.now() - pacedT0;
    assert.strictEqual(reverseCalls, 44,
      "32 first attempts + 12 recovery retries, got " + reverseCalls);
    assert.ok(reverseStarts[31] - reverseStarts[0] < 100,
      "first attempts unpaced span " +
      (reverseStarts[31] - reverseStarts[0]) + "ms");
    for (let i = 33; i < reverseStarts.length; i++) {
      assert.ok(reverseStarts[i] - reverseStarts[i - 1] >= 15,
        "recovery paced start interval " + i + ": " +
        (reverseStarts[i] - reverseStarts[i - 1]) + "ms");
    }
    assert.ok(pacedElapsed < 1000,
      "scaled simulation elapsed " + pacedElapsed + "ms");
    // 正式節流 1100ms 只套失敗 12 筆：啟動跨度約 12.1 秒，
    // 加首查快速完成，遠低於整批節流的約 34 秒。
    assert.ok(11 * 1100 < 34000 / 2,
      "recovery-only pacing materially under full-batch pacing");
    paced.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    assert.ok(paced.spawns.every((sp) =>
      parser.formatSpawn(sp, "sig").includes("🇳🇿")),
      "fast first + paced recovery batch all flags");

    // 兩邊全失敗：不捏造國旗地名，失敗不進快取、恢復後補回
    const downText = coords32.slice(0, 4).map((coord, i) =>
      "Treecko IV100 (A15/D15/S15)\nLevel: " +
      (20 + i) + "\nCP: " + (500 + i) +
      "\nLocation: " + coord).join("\n\n");
    // 用新座標避開上面已快取的成功 geo
    const downCoords = ["-35.70000,174.40000", "-35.71000,174.41000",
      "-35.72000,174.42000", "-35.73000,174.43000"];
    const down = parser.parseAll(downCoords.map((coord, i) =>
      "Treecko IV100 (A15/D15/S15)\nLevel: " +
      (20 + i) + "\nCP: " + (500 + i) +
      "\nLocation: " + coord).join("\n\n"));
    await parser.assignCoordsVerified(down.spawns, down.coords, {
      budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
      concurrency: 4, geoRetryDelayMs: 0, reversePacingMs: 0,
      reverseGeocode: async () => null,
      reverseGeocodeFallback: async () => null,
      forwardGeocode: async () => null,
    });
    down.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    down.spawns.forEach((sp, i) => {
      const out = parser.formatSpawn(sp, "sig");
      assert.ok(!out.includes("🇳🇿") && !out.includes("Kauri") &&
                out.includes("𝑼𝑻𝑪+13") &&
                out.endsWith(downCoords[i].replace(/(\.\d{2})000/g, "$1000")),
        "all providers down invents nothing: " + out);
    });
    let downFallbackCalls = 0;
    await parser.assignCoordsVerified(down.spawns, down.coords, {
      budgetMs: 20000, maxBudgetMs: 45000, perRequestMs: 3000,
      concurrency: 4, geoRetryDelayMs: 0, reversePacingMs: 0,
      reverseGeocode: async () => null,
      reverseGeocodeFallback: async () => {
        downFallbackCalls++;
        return parser.geoFromBigDataCloud(bdcNz);
      },
      forwardGeocode: async () => null,
    });
    assert.strictEqual(downFallbackCalls, 4,
      "failed geo not cached, fallback re-fetched");
    down.spawns.forEach((sp) => parser.reconcileSpawnGeo(sp));
    assert.ok(down.spawns.every((sp) =>
      parser.formatSpawn(sp, "sig").includes("🇳🇿 Kauri")),
      "recovered fallback flags");
    console.log("32 no-place fast-first+recovery-pacing+fallback+no-invent ✓");
  }

  // 相片視覺辨識（Gemini 現行模型＋404 fallback）＋座標同批：
  // 只輸出一次完整版，形態/裝扮/性別/天氣/等級/PvP 進化名/地名全對
  {
    // 欄位正規化：male/Sunny/字串等級/中文裝扮也收斂
    const synth = _test.synthesizePhotoReport({
      species_en: "Paldean Wooper", costume_zh: "聖誕帽", gender: "male",
      weather: "Sunny", cp: "513", level: "28", iv_percent: 100,
      iv: [15, 15, 15],
      pvp: [{ species_en: "Wooper", league: "GL", rank: 1 },
            { species_en: "Clodsire", league: "UL", rank: 1 }],
    });
    assert.ok(synth.startsWith("Paldean Wooper (Santa Hat)"),
      "vision synth head: " + synth);
    assert.ok(synth.includes("Level 28") && synth.includes("♂ ☀️"),
      "vision synth level/gender/weather: " + synth);
    assert.ok(/^GL#1$/m.test(synth) &&
      synth.includes("UL#1 as Clodsire") &&
      !synth.includes("GL#1 as Clodsire"),
      "vision synth PvP per-league species: " + synth);
    // Holiday／Holiday Hat → Santa Hat（聖誕帽，不是假日／假日帽）；
    // Paldea → Paldean。帕底亞烏波的節慶扮裝只有聖誕帽。
    for (const costume of ["Holiday", "holiday", "假日",
                           "Holiday Hat", "holiday hat", "Christmas Hat",
                           "假日帽"]) {
      const h = _test.synthesizePhotoReport({
        species_en: "Wooper", form_en: "Paldea", costume_en: costume,
        gender: "♂", weather: "sunny", cp: 513, level: 28,
        iv: [15, 15, 15], pvp: [],
      });
      assert.ok(h.startsWith("Paldean Wooper (Santa Hat)"),
        "Holiday Hat normalized (" + costume + "): " + h);
    }
    const paren = _test.synthesizePhotoReport({
      species_en: "Wooper (Holiday Hat)", form_en: "Paldean",
      cp: 513, level: 28, iv: [15, 15, 15], pvp: [],
    });
    assert.ok(paren.startsWith("Paldean Wooper (Santa Hat)"),
      "species parenthetical Holiday Hat: " + paren);
    for (const fields of [
      { species_en: "Wooper (Holiday)", form_en: "Paldean" },
      { species_en: "Wooper", form_en: "Holiday" },
      { species_en: "Wooper", costume_en: "Holiday" },
    ]) {
      const holiday = _test.synthesizePhotoReport({
        ...fields, cp: 513, level: 28, iv: [15, 15, 15], pvp: [],
      });
      assert.ok(holiday.startsWith("Paldean Wooper (Santa Hat)"),
        "Paldean Wooper Holiday normalized: " + holiday);
      const parsed = await _test.parseSpawnText(holiday, Date.now(), "");
      assert.ok(parsed.texts[0].includes("帕底亞烏波（聖誕帽）") &&
        !parsed.texts[0].includes("（假日）"),
        "Paldean Wooper output 聖誕帽 not 假日: " + parsed.texts[0]);
    }
    // 物種專屬：伊布 Holiday 是正式裝扮名，不可誤改聖誕帽
    const eeveeHoliday = _test.synthesizePhotoReport({
      species_en: "Eevee", costume_en: "Holiday",
      cp: 500, level: 20, iv: [15, 15, 15], pvp: [],
    });
    assert.ok(eeveeHoliday.startsWith("Eevee (Holiday)"),
      "Eevee Holiday costume unchanged: " + eeveeHoliday);
    // 蔓藤怪白花圈＋星星／拐杖糖＝聖誕花圈，不是聖誕帽：
    // prompt 必須明示只有紅色帽子才是 Santa Hat
    assert.ok(_test.VISION_PROMPT.includes("Holiday Wreath") &&
      _test.VISION_PROMPT.includes("只有頭上戴紅色") &&
      _test.VISION_PROMPT.includes("絕對不要寫 Santa Hat"),
      "vision prompt wreath vs Santa hat: " + _test.VISION_PROMPT);
    for (const costume of ["Holiday Wreath", "Christmas Wreath", "wreath",
                           "Holiday Garland", "聖誕花圈", "花圈"]) {
      const w = _test.synthesizePhotoReport({
        species_en: "Tangela", costume_en: costume,
        gender: "♂", cp: 1918, level: 30, iv: [15, 15, 15],
        pvp: [{ species_en: "Tangela", league: "UL", rank: 8 }],
      });
      assert.ok(w.startsWith("Tangela (Holiday Wreath)"),
        "Tangela wreath normalized (" + costume + "): " + w);
      assert.ok(!w.includes("Santa Hat"),
        "Tangela wreath not Santa Hat (" + costume + "): " + w);
    }
    const tangelaParen = _test.synthesizePhotoReport({
      species_en: "Tangela (Holiday Wreath)",
      cp: 1918, level: 30, iv: [15, 15, 15], pvp: [],
    });
    assert.ok(tangelaParen.startsWith("Tangela (Holiday Wreath)"),
      "species parenthetical Holiday Wreath: " + tangelaParen);
    // 端到端輸出中文「聖誕花圈」，不得出現「聖誕帽」
    const tangelaParsed = await _test.parseSpawnText(
      tangelaParen, Date.now(), "");
    assert.ok(tangelaParsed.texts[0].includes("蔓藤怪（聖誕花圈）"),
      "Tangela output 聖誕花圈: " + tangelaParsed.texts[0]);
    assert.ok(!tangelaParsed.texts[0].includes("聖誕帽"),
      "Tangela output not 聖誕帽: " + tangelaParsed.texts[0]);

    // 聖誕帽＋聖誕花圈同時出現（13:48 Lite 誤判）→ 只留聖誕帽
    assert.strictEqual(
      _test.normalizeCostumeName("Santa Hat and Holiday Wreath"),
      "Santa Hat");
    assert.strictEqual(
      _test.normalizeCostumeName("Holiday Wreath"), "Holiday Wreath");
    const hatWreath = _test.synthesizePhotoReport({
      species_en: "Wooper", form_en: "Paldean",
      costume_en: "Santa Hat and Holiday Wreath",
      cp: 596, level: 35, iv: [15, 15, 15], pvp: [],
    });
    assert.ok(hatWreath.startsWith("Paldean Wooper (Santa Hat)"),
      "hat+wreath keeps hat only: " + hatWreath);

    // 信使鳥頭側小蝴蝶結不是花圈：prompt 明示小結 vs 大環，
    // 模型就算誤寫 Holiday Wreath 也要收斂回 Bow；地名 Kramat Pela, Jakarta
    assert.ok(_test.VISION_PROMPT.includes("頭上／側邊小小兩片結") &&
      _test.VISION_PROMPT.includes("花圈只有大環圍住頭或身體才算") &&
      _test.VISION_PROMPT.includes("絕對不要寫 Holiday Wreath"),
      "vision prompt bow vs wreath: " + _test.VISION_PROMPT);
    const delibird = _test.synthesizePhotoReport({
      species_en: "Delibird", costume_en: "Holiday Wreath",
      gender: "♂", weather: "windy", cp: 938, level: 30,
      iv: [15, 15, 15],
      pvp: [{ species_en: "Delibird", league: "GL", rank: 1 },
            { species_en: "Delibird", league: "UL", rank: 1 }],
    });
    assert.ok(delibird.startsWith("Delibird (Bow)"),
      "Delibird bow not wreath: " + delibird);
    const delibirdParsed = await _test.parseSpawnText(
      delibird + "\n-6.24609,106.79275", Date.now(), "");
    assert.ok(delibirdParsed.texts[0].includes("信使鳥（蝴蝶結）"),
      "Delibird output 蝴蝶結: " + delibirdParsed.texts[0]);
    assert.ok(!delibirdParsed.texts[0].includes("花圈"),
      "Delibird output not 花圈: " + delibirdParsed.texts[0]);
    assert.ok(delibirdParsed.texts[0].includes("🇮🇩 Kramat Pela, Jakarta"),
      "Delibird place Kramat Pela, Jakarta: " + delibirdParsed.texts[0]);
    assert.ok(!delibirdParsed.texts[0].includes("Special Capital Region"),
      "Delibird place no Special Capital Region: " + delibirdParsed.texts[0]);
    assert.ok(delibirdParsed.texts[0].includes("𝑼𝑻𝑪+7"),
      "Delibird UTC+7: " + delibirdParsed.texts[0]);

    // 2026-12-22 log 案例：信使鳥♀無天氣、蝴蝶結，卻被解成
    // ♂晴天 Winter2020＋毒/地面屬性。prompt 必須明示性別只認符號、
    // 天氣只認圖示、Delibird 只有 Bow、不輸出屬性；
    // 正規化 Winter/Holiday 一律收斂 Bow，模型給的 types 直接忽略
    for (const word of ["性別只認主怪名稱旁實際看見的♀/♂符號",
                        "天氣只認畫面上的天氣加成圖示",
                        "沒有圖示就空字串",
                        "Delibird 只有 Bow",
                        "絕不寫 Winter/Holiday/Winter 2020",
                        "不要輸出屬性/type/types"]) {
      assert.ok(_test.VISION_PROMPT.includes(word),
        "vision prompt gender/weather/costume/types: " + word);
    }
    for (const costume of ["Winter 2020", "Winter2020", "Winter",
                           "Holiday", "Holiday Hat", "Christmas",
                           "Red-green Bow"]) {
      const d = _test.synthesizePhotoReport({
        species_en: "Delibird", costume_en: costume,
        gender: "♀", weather: "", cp: 344, level: 11,
        iv: [15, 15, 15], size: "XXL",
        types: ["Poison", "Ground"], type: "Poison/Ground",
        pvp: [{ species_en: "Delibird", league: "GL", rank: 1 },
              { species_en: "Delibird", league: "UL", rank: 1 }],
      });
      assert.ok(d.startsWith("Delibird (Bow)"),
        "Delibird " + costume + " -> Bow: " + d);
      assert.ok(d.includes("♀") && !d.includes("♂") &&
        !d.includes("☀️"),
        "Delibird female no weather: " + d);
      const dp = await _test.parseSpawnText(
        d + "\n34.09267,-117.63629", Date.now(), "");
      assert.ok(dp.texts[0].includes("信使鳥（蝴蝶結）") &&
        dp.texts[0].includes("♀") && dp.texts[0].includes("❄️🪽"),
        "Delibird output bow/female/ice-flying: " + dp.texts[0]);
      assert.ok(!dp.texts[0].includes("Winter") &&
        !dp.texts[0].includes("☠️") && !dp.texts[0].includes("🌍") &&
        !dp.texts[0].includes("☀️") && !dp.texts[0].includes("♂"),
        "Delibird output no Winter/poison-ground/sunny/male: " +
        dp.texts[0]);
    }
    // 天氣只接受允許集合 exact 值，自創寫法拒絕
    for (const bad of ["clear", "partly cloudy", "sunny day", "rain",
                       "Sunny☀️", "none"]) {
      const bw = _test.synthesizePhotoReport({
        species_en: "Delibird", costume_en: "Bow", gender: "♀",
        weather: bad, cp: 344, level: 11, iv: [15, 15, 15], pvp: [],
      });
      assert.ok(!/[☀☔⛅☁🪁⛄🌫]/.test(bw),
        "weather rejected (" + bad + "): " + bw);
    }
    assert.ok(_test.synthesizePhotoReport({
      species_en: "Delibird", costume_en: "Bow", gender: "♀",
      weather: "sunny", cp: 344, level: 11, iv: [15, 15, 15], pvp: [],
    }).includes("☀️"), "allowed weather sunny kept");

    // 體型：截圖橫幅超巨大！=XXL、超迷你！=XXS，H/W 標記照原樣
    for (const word of ["超巨大！/It's huge! 是 XXL",
                        "超迷你！/It's tiny! 是 XXS",
                        "HXXL/WXXL", '"size"']) {
      assert.ok(_test.VISION_PROMPT.includes(word),
        "vision prompt size banner: " + word);
    }
    assert.strictEqual(_test.normalizeSize("超巨大！"), "XXL");
    assert.strictEqual(_test.normalizeSize("It's huge!"), "XXL");
    assert.strictEqual(_test.normalizeSize("超迷你！"), "XXS");
    assert.strictEqual(_test.normalizeSize("It's tiny!"), "XXS");
    assert.strictEqual(_test.normalizeSize("hxxl / wxxl"), "HXXL/WXXL");
    assert.strictEqual(_test.normalizeSize(""), "");
    const xxlReport = _test.synthesizePhotoReport({
      species_en: "Wooper", form_en: "Paldean",
      costume_en: "Santa Hat", size: "XXL",
      cp: 596, level: 33, iv: [15, 15, 15],
      pvp: [{ species_en: "Wooper", league: "GL", rank: 1 },
            { species_en: "Clodsire", league: "UL", rank: 1 }],
    });
    assert.ok(xxlReport.includes("Size: XXL"),
      "vision size XXL in synth: " + xxlReport);
    const xxlParsed = await _test.parseSpawnText(xxlReport, Date.now(), "");
    assert.ok(/^XXL$/m.test(xxlParsed.texts[0]),
      "vision size XXL in output: " + xxlParsed.texts[0]);
    assert.ok(!xxlParsed.texts[0].includes("📏"),
      "vision size no ruler when source has none: " + xxlParsed.texts[0]);
    const hwReport = _test.synthesizePhotoReport({
      species_en: "Wooper", size: "HXXL/WXXL",
      cp: 596, level: 33, iv: [15, 15, 15], pvp: [],
    });
    const hwParsed = await _test.parseSpawnText(hwReport, Date.now(), "");
    assert.ok(hwParsed.texts[0].includes("HXXL/WXXL"),
      "vision H/W size in output: " + hwParsed.texts[0]);
    // OCR fallback 也認橫幅
    assert.strictEqual(
      _test.extractPhotoFields("烏波 CP 596 超巨大！ 100% 15/15/15").size,
      "XXL", "OCR 超巨大 XXL");
    assert.strictEqual(
      _test.extractPhotoFields("烏波 CP 596 超迷你！ 100% 15/15/15").size,
      "XXS", "OCR 超迷你 XXS");
    // 部分字也算（2026-12-23 使用者：都要看、有符號即可）：
    // OCR／視覺只讀到超巨／巨大／超迷／迷你就判特尺
    for (const [word, size] of [["超巨", "XXL"], ["巨大", "XXL"],
                                ["超迷", "XXS"], ["迷你", "XXS"],
                                ["超 巨", "XXL"], ["迷 你！", "XXS"]]) {
      assert.strictEqual(_test.normalizeSize(word), size,
        "vision partial banner " + word);
      assert.strictEqual(_test.extractPhotoFields(
        "信使鳥 CP 344 LVL11 100% 15/15/15 " + word).size, size,
        "OCR partial banner " + word);
      assert.strictEqual(_test.normalizePhotoFields(
        { species_en: "Delibird", size: word }).size, size,
        "vision fields partial banner " + word);
    }
    for (const word of ["超巨／巨大", "超迷／迷你", "迷你龍／迷你冰／迷你芙是物種名不是橫幅"]) {
      assert.ok(_test.VISION_PROMPT.includes(word),
        "vision prompt partial banner: " + word);
    }
    // 守衛：迷你龍／迷你冰／迷你芙是物種名、極巨大地是招式，
    // 不是橫幅，不能誤判特尺；真橫幅在這些物種身上照判
    for (const text of ["迷你龍 CP 500 LVL20 100% 15/15/15",
                        "迷你冰 CP 500 LVL20 100% 15/15/15",
                        "迷你芙 CP 500 LVL20 100% 15/15/15",
                        "信使鳥 極巨大地 CP 344 LVL11 100%"]) {
      assert.strictEqual(_test.extractPhotoFields(text).size, "",
        "no false size: " + text);
    }
    assert.strictEqual(_test.normalizeSize("迷你龍"), "");
    assert.strictEqual(_test.normalizeSize("極巨大地"), "");
    assert.strictEqual(_test.extractPhotoFields(
      "迷你龍 CP 500 LVL20 100% 15/15/15 超巨大！").size, "XXL",
      "Dratini with real XXL banner");
    assert.strictEqual(_test.extractPhotoFields(
      "迷你龍 CP 500 LVL20 100% 15/15/15 超迷").size, "XXS",
      "Dratini with partial XXS banner");
    // banner 裁切只讀到部分字也要補進主欄位；兩張合併不漏性別
    const cropPartial = _test.mergeOcrCropFields(
      _test.extractPhotoFields("信使鳥 CP 344 LVL11 100% 15/15/15"),
      [{ name: "banner", text: "超巨" }]);
    assert.strictEqual(cropPartial.size, "XXL", "banner crop partial 超巨");
    const mergedPartial = _test.mergePhotoFields(
      _test.extractPhotoFields(
        "信使鳥 100% LVL 11.0 ATK 15 | DEF 15 | STA 15 巨大"),
      _test.extractPhotoFields("♀ 信使鳥 LVL11 IV100% 15/15/15 CP 344"));
    assert.ok(mergedPartial.size === "XXL" &&
      mergedPartial.gender === "♀",
      "partial banner merges with gender shot");

    // CP 補算：超巨大／超迷你橫幅蓋住 CP，只剩等級＋IV 時補算
    assert.strictEqual(_test.BASE_STATS_BY_DEX.length, 1025,
      "base stats all species");
    assert.strictEqual(_test.CP_MULTIPLIER.length, 101, "CPM 1-51 half steps");
    assert.strictEqual(_test.calculatePhotoCp({
      species_en: "Tangela", level: 8, iv: [15, 15, 15],
    }), 504, "Tangela LV8 IV100 CP504");
    assert.strictEqual(_test.calculatePhotoCp({
      species_en: "Wooper", form_en: "Paldean", level: 33, iv: [15, 15, 15],
    }), 577, "Paldean Wooper LV33 IV100 CP577");
    assert.strictEqual(_test.calculatePhotoCp({
      species_en: "Wooper", form_en: "Paldean", level: 35, iv: [15, 15, 15],
    }), 596, "Paldean Wooper LV35 IV100 CP596 (known screenshot)");
    const noCpReport = _test.synthesizePhotoReport({
      species_en: "Tangela", costume_en: "Holiday Wreath", size: "XXL",
      cp: null, level: 8, iv: [15, 15, 15], pvp: [],
    });
    assert.ok(noCpReport.includes("CP 504"),
      "CP filled when banner covers it: " + noCpReport);
    const noCpParsed = await _test.parseSpawnText(noCpReport, Date.now(), "");
    assert.ok(noCpParsed.texts[0].includes("𝑪𝑷 504"),
      "filled CP in output: " + noCpParsed.texts[0]);
    // CP 誤讀校正：精靈球數量 601 被當 CP，等級＋IV 齊全以公式為準
    const misreadCpReport = _test.synthesizePhotoReport({
      species_en: "Tangela", costume_en: "Holiday Wreath", size: "XXL",
      cp: 601, level: 8, iv: [15, 15, 15], pvp: [],
    });
    assert.ok(misreadCpReport.includes("CP 504") &&
      !misreadCpReport.includes("601"),
      "ball count 601 corrected to CP504: " + misreadCpReport);
    // 讀對的 CP 不變（帕底亞烏波 LV35 CP596）
    const correctCpReport = _test.synthesizePhotoReport({
      species_en: "Wooper", form_en: "Paldean", costume_en: "Santa Hat",
      cp: 596, level: 35, iv: [15, 15, 15], pvp: [],
    });
    assert.ok(correctCpReport.includes("CP 596"),
      "correct CP596 unchanged: " + correctCpReport);
    // 缺等級/IV 時保留讀到的 CP
    const keepCpReport = _test.synthesizePhotoReport({
      species_en: "Tangela", cp: 601, level: null, iv: null, pvp: [],
    });
    assert.ok(keepCpReport.includes("CP 601"),
      "no level/IV keeps read CP: " + keepCpReport);
    // 缺 IV／等級不亂算
    assert.strictEqual(_test.calculatePhotoCp({
      species_en: "Tangela", level: 8, iv: null,
    }), null, "no IV no CP calc");
    assert.strictEqual(_test.calculatePhotoCp({
      species_en: "Tangela", level: null, iv: [15, 15, 15],
    }), null, "no level no CP calc");
    // 回歸：IV 只讀到 100%（沒有三圍）也要公式補 CP，不能整行消失
    assert.strictEqual(_test.calculatePhotoCp({
      species_en: "Tangela", level: 8, iv: null, iv_percent: 100,
    }), 504, "Tangela LV8 IV100% only CP504");
    assert.strictEqual(_test.calculatePhotoCp({
      species_en: "Delibird", level: 11, iv: null, iv_percent: 100,
    }), 344, "Delibird LV11 IV100% only CP344");
    const pctOnlyReport = _test.synthesizePhotoReport({
      species_en: "Delibird", costume_en: "Bow", gender: "♀", size: "XXL",
      cp: 601, level: 11, iv: null, iv_percent: 100, pvp: [],
    });
    assert.ok(pctOnlyReport.includes("CP 344") &&
      !pctOnlyReport.includes("601"),
      "Delibird misread CP corrected to 344: " + pctOnlyReport);
    // OCR fallback：CP 被橫幅蓋住、只剩 IV100%＋等級也要補 CP
    const ocrNoCp = _test.extractPhotoFields(
      "蔓藤怪 ♂ 超巨大！ LVL 8 100%");
    assert.ok(_test.synthesizePhotoReport(ocrNoCp).includes("CP 504"),
      "OCR Tangela no CP filled 504");
    const ocrBadIv = _test.extractPhotoFields(
      "信使鳥 ♀ 超巨大！ LVL 11 100% 15/15/28");
    assert.ok(_test.synthesizePhotoReport(ocrBadIv).includes("CP 344"),
      "OCR Delibird bad IV S28 corrected CP344");
    // Pokemod 中文覆蓋層（2026-12-22 信使鳥）：CP 被超巨大橫幅蓋住，
    // 只剩中文名＋100% LVL 11.0＋ATK/DEF/STA＋PvP 列，公式補 CP344；
    // 底部精靈球數量 601 不能被當 CP
    const pokemodOcr = _test.extractPhotoFields(
      "信使鳥\n100% LVL 11.0\nATK 15 | DEF 15 | STA 15\n" +
      "信使鳥: LL#714 GL#1 UL#1\n超巨大！\n601");
    assert.strictEqual(pokemodOcr.species_en, "Delibird",
      "Pokemod OCR Chinese species");
    assert.strictEqual(pokemodOcr.level, 11, "Pokemod OCR LVL 11.0");
    assert.deepStrictEqual(pokemodOcr.iv, [15, 15, 15],
      "Pokemod OCR ATK/DEF/STA");
    assert.strictEqual(pokemodOcr.size, "XXL", "Pokemod OCR 超巨大 XXL");
    assert.deepStrictEqual(
      pokemodOcr.pvp.map((p) => p.league + "#" + p.rank),
      ["LL#714", "GL#1", "UL#1"], "Pokemod OCR PvP ranks");
    const pokemodReport = _test.synthesizePhotoReport(pokemodOcr);
    assert.ok(pokemodReport.includes("CP 344") &&
      !pokemodReport.includes("601") &&
      pokemodReport.includes("GL#1") && pokemodReport.includes("UL#1"),
      "Pokemod OCR CP344 by formula: " + pokemodReport);
    // 全形＋中文字間空格的 OCR 亂讀形狀也要解得出來
    const pokemodFull = _test.extractPhotoFields(
      "信 使 鳥 １００％ ＬＶＬ １１．０ " +
      "ＡＴＫ １５ ｜ ＤＥＦ １５ ｜ ＳＴＡ １５ " +
      "信使鳥：ＬＬ＃７１４ ＧＬ＃１ ＵＬ＃１ 超 巨 大 ！");
    assert.ok(pokemodFull.species_en === "Delibird" &&
      pokemodFull.level === 11 && pokemodFull.size === "XXL" &&
      _test.synthesizePhotoReport(pokemodFull).includes("CP 344"),
      "Pokemod OCR fullwidth/spaced CP344");
    // PvP 列進化標籤不能搶主怪：主怪烏波、土王只在 UL#1
    const pokemodWooper = _test.extractPhotoFields(
      "帕底亞烏波\n100% LVL 35.0\nATK 15 | DEF 15 | STA 15\n" +
      "烏波: GL#1 UL#1\n土王: UL#1\n超巨大！");
    assert.ok(pokemodWooper.species_en === "Wooper" &&
      pokemodWooper.form_en === "Paldean",
      "Pokemod OCR main species not PvP evolution label");
    const pokemodWooperReport =
      _test.synthesizePhotoReport(pokemodWooper);
    assert.ok(pokemodWooperReport.startsWith(
        "Paldean Wooper (Santa Hat)\n") &&
      pokemodWooperReport.includes("CP 596") &&
      pokemodWooperReport.includes("GL#1") &&
      pokemodWooperReport.includes("UL#1 as Clodsire") &&
      !pokemodWooperReport.includes("GL#1 as Clodsire"),
      "Pokemod Wooper report: " + pokemodWooperReport);
    // OCR 亂讀形狀：等級寫法（LUL/逗號小數/LV11 連寫/L V L 分開/
    // LVL 字母全掉只剩 % 後小數）、性別符號誤讀（σ/우/男/性別：女）、
    // 裝扮文字（中文括號/英文括號）與三隻已知扮裝補齊，CP 公式補
    const ocrVariants = [
      ["巨蔓藤 ♂\n100% LVL 20.0\nATK 15 | DEF 15 | STA 15\n" +
       "巨蔓藤: UL#8\n超巨大！",
       "Tangrowth", "Holiday Wreath", "♂", 20, "CP 1731"],
      ["信使鳥 우 100% LUL 11,0 ATK 15 DEF 15 STA 15 超巨大",
       "Delibird", "Bow", "♀", 11, "CP 344"],
      ["蔓藤怪 σ 100% 8.0 ATK 15 DEF 15 STA 15 超巨大",
       "Tangela", "Holiday Wreath", "♂", 8, "CP 504"],
      ["蔓藤怪（聖誕花圈）男 LV11 100%",
       "Tangela", "Holiday Wreath", "♂", 11, null],
      ["Tangrowth (Holiday Wreath) male LEVEL 20 100% 15/15/15",
       "Tangrowth", "Holiday Wreath", "♂", 20, "CP 1731"],
      ["信使鳥 性別：女 LV1 11.0 100%",
       "Delibird", "Bow", "♀", 11, "CP 344"],
      ["巨蔓藤 100% L V L 20.0 15/15/15",
       "Tangrowth", "Holiday Wreath", "", 20, "CP 1731"],
    ];
    for (const [text, sp, costume, gender, level, cpText]
        of ocrVariants) {
      const f = _test.extractPhotoFields(text);
      assert.strictEqual(f.species_en, sp, "OCR variant species: " + text);
      assert.strictEqual(f.costume_en, costume,
        "OCR variant costume: " + text);
      assert.strictEqual(f.gender, gender, "OCR variant gender: " + text);
      assert.strictEqual(f.level, level, "OCR variant level: " + text);
      const report = _test.synthesizePhotoReport(f);
      assert.ok(report.includes("Level " + level),
        "OCR variant level in report: " + report);
      if (cpText) {
        assert.ok(report.includes(cpText),
          "OCR variant CP by formula: " + report);
      }
    }
    // 裝扮詞在物種名裡不算裝扮（鈴鐺響不是鈴鐺裝扮）
    assert.strictEqual(
      _test.extractPhotoFields("鈴鐺響 ♀ LVL 20 100% 15/15/15").costume_en,
      "", "Chingling name not Bell costume");
    // OCR 原文除錯 log：截斷 500 字、含欄位
    {
      const logged = [];
      const origLog = console.log;
      console.log = (...args) => logged.push(args.join(" "));
      try {
        _test.logOcrDebug("x".repeat(900), { species_en: "Tangela" });
      } finally {
        console.log = origLog;
      }
      assert.ok(logged[0].includes("[photo-ocr] raw text (900 chars)") &&
        logged[0].length < 600, "OCR debug log truncated: " + logged[0]);
      assert.ok(logged[1].includes("Tangela"), "OCR debug fields logged");
    }
    // 狀態列電量 % 不能當 IV%：三圍齊全以三圍推回
    const batteryPct = _test.extractPhotoFields(
      "56% 信使鳥 LVL 11.0 ATK 15 DEF 14 STA 15 超巨大");
    assert.strictEqual(batteryPct.iv_percent, 98,
      "battery % not IV%");
    // 圖鑑資訊行／只有物種名：不是一隻怪，不輸出
    for (const infoLine of [
      "#0225 信使鳥 圖鑑 冰 飛行 分類 禮物寶可夢 身高 0.9m 體重 16.0kg",
      "信使鳥 圖鑑編號 225",
      "信使鳥",
    ]) {
      const infoFields = _test.extractPhotoFields(infoLine);
      assert.strictEqual(infoFields.species_en, "",
        "pokedex info line not a spawn: " + infoLine);
      assert.strictEqual(_test.synthesizePhotoReport(infoFields), null,
        "pokedex info line no report: " + infoLine);
    }
    // 兩張截圖合併：第一張只有橫幅、第二張性別＋等級＋IV100%，
    // 合併後公式補 CP（Pokemod 特尺兩張的實際形狀）
    const mergedTwoShots = _test.mergePhotoFields(
      { species_en: "Tangela", costume_en: "Holiday Wreath",
        size: "XXL", cp: null, level: null, iv: null, pvp: [] },
      { species_en: "Tangela", gender: "♂", cp: null, level: 8,
        iv: null, iv_percent: 100, pvp: [] });
    assert.ok(mergedTwoShots &&
      _test.synthesizePhotoReport(mergedTwoShots).includes("CP 504"),
      "two screenshots merged CP504 filled");

    // 2026-12-22 實測 raw：蔓藤怪被 OCR 讀成莫藤怪／瘟藤怪，
    // PvP 列巨蔓藤 UL#3059 不能搶主怪；兩張合併性別＋特尺齊全，
    // CP 依蔓藤怪 LV20 公式 1278（不是巨蔓藤的 1731）
    const tangelaShot1 = _test.extractPhotoFields(
      "莫藤怪\n100% LVL 20.0\nATK 15 | DEF 15 | STA 15\n" +
      "莫藤怪: GL#2871 UL#8\n巨蔓藤: UL#3059\n超巨太！\n601");
    assert.strictEqual(tangelaShot1.species_en, "Tangela",
      "fuzzy 莫藤怪 is Tangela, not PvP Tangrowth");
    assert.strictEqual(tangelaShot1.size, "XXL",
      "size banner variant 超巨太 XXL");
    assert.deepStrictEqual(
      tangelaShot1.pvp.map((p) =>
        p.league + "#" + p.rank + ":" + (p.evolution_en || p.species_en)),
      ["GL#2871:Tangela", "UL#8:Tangela", "UL#3059:Tangrowth"],
      "Tangela PvP labels, Tangrowth only evolution row");
    const tangelaShot2 = _test.extractPhotoFields(
      "↗瘟藤怪 LVL20 / CP 1278\nIV100% 15/15/15\n" +
      "瘟藤怪: GL#2871 UL#8\n巨蔓藤: UL#3059\n601");
    assert.strictEqual(tangelaShot2.species_en, "Tangela",
      "fuzzy 瘟藤怪 is Tangela");
    assert.strictEqual(tangelaShot2.gender, "♂",
      "gender variant ↗ is male");
    assert.strictEqual(tangelaShot2.cp, 1278, "second shot CP1278");
    for (const mergedTangela of [
      _test.mergePhotoFields(tangelaShot1, tangelaShot2),
      _test.mergePhotoFields(tangelaShot2, tangelaShot1),
    ]) {
      const mergedReport = _test.synthesizePhotoReport(mergedTangela);
      assert.ok(mergedTangela.species_en === "Tangela" &&
        mergedTangela.gender === "♂" && mergedTangela.size === "XXL" &&
        mergedReport.startsWith("Tangela (Holiday Wreath)\n") &&
        mergedReport.includes("CP 1278") &&
        mergedReport.includes("Level 20") &&
        mergedReport.includes("♂") &&
        mergedReport.includes("Size: XXL") &&
        !mergedReport.includes("1731") &&
        !mergedReport.includes("UL#8 as Tangrowth"),
        "two Tangela screenshots merged: " + mergedReport);
    }
    // 只認到進化列＋CP1278：不把巨蔓藤當主怪，欄位留給合併
    const evoOnlyShot = _test.extractPhotoFields(
      "巨蔓藤: UL#3059\n♂ CP 1278 LVL20 IV100% 15/15/15");
    assert.strictEqual(evoOnlyShot.species_en, "",
      "PvP evolution label alone is not main species");
    const evoMerged = _test.mergePhotoFields(tangelaShot1, evoOnlyShot);
    assert.ok(evoMerged.species_en === "Tangela" &&
      evoMerged.gender === "♂" && evoMerged.size === "XXL" &&
      _test.synthesizePhotoReport(evoMerged).includes("CP 1278"),
      "evolution-only second shot merges into Tangela");
    // 一邊被誤認成進化型、另一邊是主怪：合併以主怪為準
    const misreadTangrowth = {
      species_en: "Tangrowth", costume_en: "Holiday Wreath",
      gender: "♂", cp: 1278, level: 20, iv: [15, 15, 15],
      pvp: [
        { league: "GL", rank: 2871, species_en: "Tangrowth" },
        { league: "UL", rank: 8, species_en: "Tangrowth" },
        { league: "UL", rank: 3059, species_en: "Tangrowth" },
      ],
    };
    for (const mergedMisread of [
      _test.mergePhotoFields(tangelaShot1, misreadTangrowth),
      _test.mergePhotoFields(misreadTangrowth, tangelaShot1),
    ]) {
      const misreadReport = _test.synthesizePhotoReport(mergedMisread);
      assert.ok(mergedMisread.species_en === "Tangela" &&
        mergedMisread.gender === "♂" && mergedMisread.size === "XXL" &&
        misreadReport.includes("CP 1278") &&
        !misreadReport.includes("UL#8 as Tangrowth"),
        "evolution-misread shot merges as Tangela: " + misreadReport);
    }
    // PvP 框只有標籤列：第一列主怪、第二列進化型
    assert.strictEqual(_test.extractPhotoFields(
      "莫藤怪: GL#2871 UL#8\n巨蔓藤: UL#3059\n" +
      "LVL20 100% 15/15/15").species_en, "Tangela",
      "first PvP label is main species");
    // 體型／性別 OCR 變體
    for (const [text, size] of [
      ["蔓藤怪 超臣大！ LVL20 100%", "XXL"],
      ["蔓藤怪 起巨大！ LVL20 100%", "XXL"],
      ["蔓藤怪 超述你！ LVL20 100%", "XXS"],
      ["蔓藤怪 超迷爾！ LVL20 100%", "XXS"],
    ]) {
      assert.strictEqual(_test.extractPhotoFields(text).size, size,
        "size OCR variant: " + text);
    }
    assert.strictEqual(_test.normalizeSize("超巨太！"), "XXL");
    assert.strictEqual(_test.normalizeSize("超迷爾！"), "XXS");
    for (const [text, gender] of [
      ["o7瘟藤怪 LVL20 CP 1278 100% 15/15/15", "♂"],
      ["σ莫藤怪 LVL20 100% 15/15/15", "♂"],
      ["o+信使鳥 LVL11 100% 15/15/15", "♀"],
      ["우信使鳥 LVL11 100% 15/15/15", "♀"],
    ]) {
      assert.strictEqual(_test.extractPhotoFields(text).gender, gender,
        "gender OCR variant: " + text);
    }
    assert.strictEqual(
      _test.normalizePhotoFields({ species_en: "Tangela", gender: "↗" })
        .gender, "♂", "normalize gender variant ↗");
    // 一般中文詞不能被模糊比對誤認成怪
    assert.strictEqual(_test.extractPhotoFields(
      "超巨大！ LVL20 100% 15/15/15").species_en, "",
      "size banner is not a species");
    assert.strictEqual(_test.extractPhotoFields(
      "聖誕帽 LVL20 100% 15/15/15").species_en, "",
      "costume word is not a species");

    // 裝扮目錄：相似裝扮要分清（花冠/花圈/花環、蝴蝶結/緞帶/領結、
    // 墨鏡/眼鏡/護目鏡、圍巾/披風），中文名都要翻出來
    for (const word of ["Flower Crown", "Flower Lei", "Bow Tie", "Ribbon",
                        "Sunglasses", "Goggles", "Scarf", "Cape",
                        "花冠是頭頂小花圈", "墨鏡深色、眼鏡透明"]) {
      assert.ok(_test.COSTUME_CATALOG.includes(word),
        "costume catalog includes " + word);
    }
    // 全部已知扮裝目錄（依物種）要進 vision prompt
    for (const word of ["Paldean Wooper:Santa Hat",
                        "Tangela:Holiday Wreath=white light-string garland+yellow star+candy cane",
                        "Tangrowth:Holiday Wreath=two white light garlands",
                        "Delibird:Bow=tiny red-green bow on crest only",
                        "Holiday=green cap+red holly,NOT Santa",
                        "Mewtwo:Armored", "Pumpkaboo:Spooky Festival",
                        "Delibird:Bow",
                        "must match one known form for that species",
                        "Pikachu Visor", "Cempasúchil Crown",
                        "Backwards Cap", "Wilderness Cape"]) {
      assert.ok(_test.VISION_PROMPT.includes(word),
        "known costumes in prompt: " + word);
    }
    assert.ok(_test.KNOWN_COSTUMES.length < 10000 && _test.VISION_PROMPT.length < 12300,
      "catalog compact: " + _test.KNOWN_COSTUMES.length);
    const costumeCases = [
      ["Eevee", "Flower Crown", "伊布（花冠）"],
      ["Tangela", "Flower Wreath", "蔓藤怪（花圈）"],
      ["Pikachu", "Flower Lei", "皮卡丘（夏威夷花環）"],
      ["Cubchoo", "Red Bow", "噴嚏熊（紅色蝴蝶結）"],
      ["Eevee", "Ribbon", "伊布（緞帶）"],
      ["Pikachu", "Bow Tie", "皮卡丘（領結）"],
      ["Squirtle", "Sunglasses", "傑尼龜（墨鏡）"],
      ["Pikachu", "Glasses", "皮卡丘（眼鏡）"],
      ["Pikachu", "Goggles", "皮卡丘（護目鏡）"],
      ["Eevee", "Blue Scarf", "伊布（藍色圍巾）"],
      ["Pikachu", "Cape", "皮卡丘（披風）"],
      ["Pikachu", "Straw Hat", "皮卡丘（草帽）"],
      ["Pikachu", "Detective Hat", "皮卡丘（偵探帽）"],
      ["Pikachu", "Witch Hat", "皮卡丘（巫師帽）"],
      ["Pikachu", "Party Hat", "皮卡丘（派對帽）"],
      ["Pikachu", "Beanie", "皮卡丘（毛帽）"],
      ["Pikachu", "Santa Hat and Red Scarf", "皮卡丘（聖誕帽"],
    ];
    for (const [species, costume, expect] of costumeCases) {
      const report = _test.synthesizePhotoReport({
        species_en: species, costume_en: costume,
        cp: 500, level: 20, iv: [15, 15, 15], pvp: [],
      });
      const parsedCostume = await _test.parseSpawnText(report, Date.now(), "");
      assert.ok(parsedCostume.texts[0].includes(expect),
        "costume " + costume + " -> " + expect + ": " +
        parsedCostume.texts[0]);
    }
    // 中文裝扮輸入也要收斂成英文再翻回中文
    assert.strictEqual(_test.normalizeCostumeName("蝴蝶結"), "Bow");
    assert.strictEqual(_test.normalizeCostumeName("圍巾"), "Scarf");
    assert.strictEqual(_test.normalizeCostumeName("墨鏡"), "Sunglasses");
    assert.strictEqual(_test.normalizeCostumeName("花冠"), "Flower Crown");

    process.env.GEMINI_API_KEY = "test-gemini-key";
    // 第一對最強 2 台都慢 → 同對共識勝出，後面的對完全不打
    geminiDelayByModel = { "gemini-helium": 800,
      "gemini-4-hydrogen": 800 };
    const obj = {
      destination: "Utest",
      events: [
        { type: "message", replyToken: "token-photo-vision",
          timestamp: Date.now(), webhookEventId: "evt-photo-vision-1",
          source: { type: "user", userId: "UphotoVision" },
          message: { type: "image", id: "img-vision-1" } },
        { type: "message", replyToken: "token-photo-vision-coord",
          timestamp: Date.now(), webhookEventId: "evt-photo-vision-2",
          source: { type: "user", userId: "UphotoVision" },
          message: { type: "text", id: "txt-vision-1",
                     text: "34.85649,134.49451" } },
      ],
    };
    const sig = crypto.createHmac("sha256", "test-secret")
      .update(JSON.stringify(obj)).digest("base64");
    const before = replies.length;
    await postParsed(obj, sig);
    assert.strictEqual(replies.length, before + 1,
      "photo+coord combined single reply");
    const msgs = replies[replies.length - 1].messages;
    assert.strictEqual(msgs.length, 1, "photo+coord single message, no note");
    const out = msgs[0].text;
    console.log("--- photo vision+coord ---\n" + out);
    assert.ok(out.includes("✨ #0194 帕底亞烏波（聖誕帽）"), "vision form+costume: " + out);
    assert.ok(out.includes("♂ ☀️ ☠️🌍"), "vision gender+weather+types: " + out);
    assert.ok(out.includes("𝑪𝑷 513   𝑳𝑽 28"), "vision cp/lv: " + out);
    assert.ok(/^GL#1$/m.test(out), "vision PvP Wooper GL#1 bare: " + out);
    assert.ok(out.includes("UL#1 as 土王"), "vision PvP Clodsire UL#1: " + out);
    assert.ok(!out.includes("GL#1 as 土王"),
      "vision PvP must not fold GL#1 onto Clodsire: " + out);
    assert.ok(out.includes("🇯🇵 Tatsuno, Hyogo"),
      "vision place Tatsuno, Hyogo: " + out);
    assert.ok(out.endsWith("34.85649,134.49451"), "vision coord: " + out);
    assert.ok(!out.includes("假日帽") && !out.includes("💧🌍"),
      "vision Holiday Hat/Paldean not 假日帽/water type: " + out);
    assert.ok(out.includes("फ़्रॉम：🌈彩虹巨星阿仁的經紀人🌈"),
      "vision signature fullwidth colon: " + out);
    assert.ok(!out.includes("फ़्रॉम:"),
      "vision signature no halfwidth colon: " + out);
    // 一次只派最強一對（Helium+Hydrogen），同對共識後
    // 後面的對不打；不放付費／死／弱模型（Flash Latest、
    // 3.5 Flash-Lite、2.5 Pro 404、Robotics Streaming 400、
    // 3.1 Flash-Lite、Flash-Lite Latest、2.5 Flash、
    // Gemma 3 27B 都不用）；Helium/Hydrogen 帶 thinkingLevel low
    const tenModels = ["gemini-helium", "gemini-4-hydrogen"];
    assert.strictEqual(geminiCalls.length, 2,
      "first pair strongest 2 only: " + geminiCalls.join(" "));
    assert.ok(geminiCallTimes[1] - geminiCallTimes[0] < 200,
      "first pair launched together, spread " +
      (geminiCallTimes[1] - geminiCallTimes[0]) + "ms");
    geminiDelayByModel = {};
    tenModels.forEach((m, i) => assert.ok(
      geminiCalls[i].includes("/" + m + ":"),
      "model " + i + " is " + m));
    assert.ok(!geminiCalls.some((u) => u.includes("neon") ||
      u.includes("carbon") || u.includes("3.8-pro") ||
      u.includes("2.5-pro") || u.includes("streaming") ||
      u.includes("flash-latest") || u.includes("3.5-flash-lite") ||
      u.includes("2.5-flash-lite") || u.includes("3.1-flash-lite") ||
      u.includes("flash-lite-latest") ||
      u.includes("/gemini-2.5-flash:") || u.includes("gemma-3")),
      "no paid/dead/weak models: " + geminiCalls.join(" "));
    geminiBodies.slice(0, 2).forEach((b, i) => {
      if ([0, 1].includes(i)) assert.strictEqual(
        b.generationConfig.thinkingConfig.thinkingLevel, "low",
        tenModels[i] + " thinkingLevel low");
      assert.strictEqual(b.generationConfig.responseMimeType,
        "application/json", tenModels[i] + " JSON mime");
      assert.strictEqual(b.generationConfig.maxOutputTokens, 1024,
        "maxOutputTokens 1024 (thinking shares cap)");
    });

    // LINE 重送同一批事件 → 不重複輸出
    await postParsed(obj, sig);
    assert.strictEqual(replies.length, before + 1,
      "duplicate photo+coord events deduped");
    // 同座標再貼一次 → 已補過，不重複輸出
    await postEvent("34.85649,134.49451", "token-photo-vision-again",
                    "UphotoVision");
    assert.strictEqual(replies.length, before + 1,
      "consumed coord resend deduped");
    delete process.env.GEMINI_API_KEY;
    console.log("photo vision Gemini fallback + coord combine/dedupe ✓");
  }

  // 相片與座標分開兩個 webhook（相片慢、座標先處理完）：
  // claim 在辨識前就寫進 Redis，座標登記等待合併，只輸出一次完整版
  {
    const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
    const signedPost = (obj) => postParsed(obj,
      crypto.createHmac("sha256", "test-secret")
        .update(JSON.stringify(obj)).digest("base64"));
    const photoObj = (userId, evtId, token) => ({
      destination: "Utest",
      events: [{ type: "message", replyToken: token,
        timestamp: Date.now(), webhookEventId: evtId,
        source: { type: "user", userId },
        message: { type: "image", id: "img-" + evtId } }],
    });
    const coordObj = (userId, evtId, token) => ({
      destination: "Utest",
      events: [{ type: "message", replyToken: token,
        timestamp: Date.now(), webhookEventId: evtId,
        source: { type: "user", userId },
        message: { type: "text", id: "txt-" + evtId,
                   text: "34.85649,134.49451" } }],
    });
    process.env.GEMINI_API_KEY = "test-gemini-key";

    // 1) 相片 webhook 卡在 Gemini，座標 webhook 先到 → 等待合併
    geminiStatusQueue = [200];
    let releaseGate;
    geminiGate = new Promise((r) => { releaseGate = r; });
    const beforeSep = replies.length;
    const photoPromise = signedPost(
      photoObj("UsepPhoto", "evt-sep-photo-1", "token-sep-photo"));
    // claim 必須在 OCR/視覺辨識完成前就存在 Redis
    for (let i = 0; i < 100 && !redisStore.has("photo-claim:UsepPhoto"); i++) {
      await sleepMs(20);
    }
    assert.ok(redisStore.has("photo-claim:UsepPhoto"),
      "photo claim in Redis before vision completes");
    const coordPromise = signedPost(
      coordObj("UsepPhoto", "evt-sep-coord-1", "token-sep-coord"));
    await sleepMs(400);
    assert.strictEqual(replies.length, beforeSep,
      "coord webhook waits, no output while photo processing");
    assert.ok(redisStore.has("photo-coord:UsepPhoto"),
      "waiting coord registered in Redis");
    releaseGate();
    geminiGate = null;
    await Promise.all([photoPromise, coordPromise]);
    assert.strictEqual(replies.length, beforeSep + 1,
      "separate webhooks: exactly one reply");
    const sepMsgs = replies[replies.length - 1].messages;
    assert.strictEqual(sepMsgs.length, 1, "separate webhooks: one message");
    assert.ok(sepMsgs[0].text.includes("帕底亞烏波（聖誕帽）"),
      "separate webhooks form: " + sepMsgs[0].text);
    assert.ok(sepMsgs[0].text.includes("🇯🇵 Tatsuno, Hyogo"),
      "separate webhooks place: " + sepMsgs[0].text);
    assert.ok(sepMsgs[0].text.endsWith("34.85649,134.49451"),
      "separate webhooks coord merged: " + sepMsgs[0].text);
    assert.ok(!redisStore.has("photo-claim:UsepPhoto"), "claim released");
    assert.ok(!redisStore.has("photo-coord:UsepPhoto"),
      "waiting coord consumed");
    console.log("photo slow + coord separate webhook -> one merged output ✓");

    // 2) 座標先到、相片後到（分開 webhook）→ 一樣只輸出一次完整版
    geminiStatusQueue = [200];
    const beforeFirst = replies.length;
    const coordFirstPromise = signedPost(
      coordObj("UsepCoordFirst", "evt-sep-coord-2", "token-sep-coord2"));
    await sleepMs(200);
    assert.strictEqual(replies.length, beforeFirst,
      "coord-first webhook waits for photo");
    const photoSecondPromise = signedPost(
      photoObj("UsepCoordFirst", "evt-sep-photo-2", "token-sep-photo2"));
    await Promise.all([coordFirstPromise, photoSecondPromise]);
    assert.strictEqual(replies.length, beforeFirst + 1,
      "coord-first separate webhooks: exactly one reply");
    const firstOut = replies[replies.length - 1].messages[0].text;
    assert.ok(firstOut.includes("🇯🇵 Tatsuno, Hyogo") &&
      firstOut.endsWith("34.85649,134.49451"),
      "coord-first merged output: " + firstOut);
    console.log("coord first + photo separate webhook -> one merged output ✓");

    // 3) 第一對：Helium 503、Hydrogen 成功，只回一筆；
    // 同對有成功就不打下一對，等一下也不補打
    geminiStatusQueue = [503, 200];
    const callsBefore503 = geminiCalls.length;
    const before503 = replies.length;
    await signedPost(photoObj("Usep503", "evt-503-1", "token-503"));
    await sleepMs(600);
    const retryCalls = geminiCalls.slice(callsBefore503);
    assert.strictEqual(retryCalls.length, 2,
      "pair mate win, next pair not launched: " +
      retryCalls.join(" "));
    assert.ok(retryCalls[0].includes("gemini-helium") &&
      retryCalls[1].includes("gemini-4-hydrogen"),
      "first pair launch order: " + retryCalls.join(" "));
    assert.strictEqual(replies.length, before503 + 1, "503 one reply");
    const out503 = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(out503.includes("帕底亞烏波（聖誕帽）") &&
      out503.includes("♂ ☀️ ☠️🌍"),
      "503 race vision result, no OCR: " + out503);
    console.log("Gemini pair 503 mate win, next pair not launched ✓");

    // 4) 第一對兩台都 503 → 立刻下一對（3.8+3.6）成功
    geminiStatusQueue = [503, 503, 200];
    const callsBeforeFb = geminiCalls.length;
    await signedPost(photoObj("Usep503fb", "evt-503-2", "token-503fb"));
    const fbCalls = geminiCalls.slice(callsBeforeFb);
    assert.strictEqual(fbCalls.length, 4,
      "pair1 both fail -> pair2 launched: " + fbCalls.join(" "));
    assert.ok(fbCalls[2].includes("gemini-3.8-flash") &&
      fbCalls[3].includes("gemini-3.6-flash"),
      "second pair order: " + fbCalls.join(" "));
    const outFb = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(outFb.includes("帕底亞烏波（聖誕帽）"),
      "503 race vision result: " + outFb);
    console.log("Gemini pair fail -> next pair immediate ✓");

    // 5) 重貼同一張相片＋同一組座標（舊 consumed/done 還在）：
    // 座標先到也不能被舊標記擋掉，要等新相片合併只出一筆完整版。
    // 先清掉 3 分鐘去重 claim，模擬去重窗已過期（窗內重貼會被抑制，
    // 見下方 Delibird 去重測試）
    for (const k of [...redisStore.keys()]) {
      if (k.startsWith("photo-output:UsepPhoto:")) redisStore.delete(k);
    }
    for (const k of [..._test.photoOutputMemory.keys()]) {
      if (k.startsWith("photo-output:UsepPhoto:")) {
        _test.photoOutputMemory.delete(k);
      }
    }
    geminiStatusQueue = [200];
    const beforeRe = replies.length;
    const coordRePromise = signedPost(
      coordObj("UsepPhoto", "evt-re-coord-1", "token-re-coord"));
    await sleepMs(300);
    assert.strictEqual(replies.length, beforeRe,
      "stale consumed coord waits for new photo, no output yet");
    const photoRePromise = signedPost(
      photoObj("UsepPhoto", "evt-re-photo-1", "token-re-photo"));
    await Promise.all([coordRePromise, photoRePromise]);
    assert.strictEqual(replies.length, beforeRe + 1,
      "re-paste same photo+coord: exactly one reply");
    const reOut = replies[replies.length - 1].messages[0].text;
    assert.ok(reOut.includes("帕底亞烏波（聖誕帽）") &&
      reOut.includes("♂ ☀️ ☠️🌍") &&
      reOut.includes("🇯🇵 Tatsuno, Hyogo") &&
      reOut.endsWith("34.85649,134.49451"),
      "re-paste merged complete output: " + reOut);
    assert.ok(reOut.includes("फ़्रॉम：") && !reOut.includes("फ़्रॉम:"),
      "re-paste signature fullwidth: " + reOut);
    console.log("re-paste same coord + new photo merged ✓");

    // 6) 相片先到（卡 Gemini）、同座標後到，舊 consumed 也不擋
    // （同上，先模擬 3 分鐘去重窗過期）
    for (const k of [...redisStore.keys()]) {
      if (k.startsWith("photo-output:UsepPhoto:")) redisStore.delete(k);
    }
    for (const k of [..._test.photoOutputMemory.keys()]) {
      if (k.startsWith("photo-output:UsepPhoto:")) {
        _test.photoOutputMemory.delete(k);
      }
    }
    geminiStatusQueue = [200];
    let releaseGate2;
    geminiGate = new Promise((r) => { releaseGate2 = r; });
    const beforeRe2 = replies.length;
    const photoRe2Promise = signedPost(
      photoObj("UsepPhoto", "evt-re-photo-2", "token-re-photo2"));
    for (let i = 0; i < 100 && !redisStore.has("photo-claim:UsepPhoto"); i++) {
      await sleepMs(20);
    }
    const coordRe2Promise = signedPost(
      coordObj("UsepPhoto", "evt-re-coord-2", "token-re-coord2"));
    await sleepMs(300);
    assert.strictEqual(replies.length, beforeRe2,
      "photo-first re-paste: coord waits, no output yet");
    releaseGate2();
    geminiGate = null;
    await Promise.all([photoRe2Promise, coordRe2Promise]);
    assert.strictEqual(replies.length, beforeRe2 + 1,
      "photo-first re-paste: exactly one reply");
    const re2Out = replies[replies.length - 1].messages[0].text;
    assert.ok(re2Out.endsWith("34.85649,134.49451") &&
      !re2Out.includes("座標未提供"),
      "photo-first re-paste coord merged: " + re2Out);
    console.log("photo-first same coord re-paste merged ✓");

    // 7) Helium 403 → 同對 Hydrogen 成功，不打下一對、不掉 OCR
    geminiStatusQueue = [403, 200];
    const callsBefore403 = geminiCalls.length;
    const before403 = replies.length;
    await signedPost(photoObj("Usep403", "evt-403-1", "token-403"));
    const calls403 = geminiCalls.slice(callsBefore403);
    assert.strictEqual(calls403.length, 2,
      "403 first pair only: " + calls403);
    assert.strictEqual(replies.length, before403 + 1, "403 one reply");
    const out403 = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(out403.includes("帕底亞烏波（聖誕帽）"),
      "403 race vision result, no OCR: " + out403);
    console.log("Gemini 403 pair mate ✓");

    // 8) 前三對全失敗 → 第四對 Gemma 勝出、第五對不打；
    // Robotics/Gemma 不帶 responseMimeType/thinkingConfig
    // （可能吃 400）
    geminiStatusQueue = [...Array(6).fill(503), 200];
    const callsBeforeRace = geminiCalls.length;
    const bodiesBeforeRace = geminiBodies.length;
    const beforeRace = replies.length;
    await signedPost(photoObj("UsepRace", "evt-race-1", "token-race"));
    const raceCalls = geminiCalls.slice(callsBeforeRace);
    assert.strictEqual(raceCalls.length, 8,
      "pairs 1-3 all-fail -> pair4 Gemma: " +
      raceCalls.join(" "));
    const batchModels = ["gemini-helium", "gemini-4-hydrogen",
      "gemini-3.8-flash", "gemini-3.6-flash",
      "gemini-3-flash-preview", "gemini-robotics-er-2-preview",
      "gemma-4-31b-it", "gemma-4-26b-a4b-it"];
    batchModels.forEach((m, i) => assert.ok(
      raceCalls[i].includes("/" + m + ":"),
      "pair model " + i + " is " + m + ": " + raceCalls.join(" ")));
    geminiBodies.slice(bodiesBeforeRace).forEach((b, i) => {
      if ([5, 6, 7].includes(i)) {
        assert.strictEqual(b.generationConfig.responseMimeType, undefined,
          batchModels[i] + " no responseMimeType");
        assert.strictEqual(b.generationConfig.thinkingConfig, undefined,
          batchModels[i] + " no thinkingConfig");
      } else {
        assert.strictEqual(b.generationConfig.responseMimeType,
          "application/json", batchModels[i] + " JSON mime");
      }
      assert.strictEqual(b.generationConfig.maxOutputTokens, 1024,
        "maxOutputTokens 1024 (thinking shares cap)");
    });
    assert.strictEqual(replies.length, beforeRace + 1, "race one reply");
    assert.ok(replies[replies.length - 1].messages
      .map((m) => m.text).join("\n")
      .includes("帕底亞烏波（聖誕帽）"), "pair4 vision result");
    console.log("Gemini pairs 1-3 fail -> pair4 success ✓");

    // 9) 同對共識：Helium 先回、Hydrogen 慢 400ms，
    // 共識窗內等同對另一台回來再收尾；帽＋花圈只留聖誕帽
    geminiDelayByModel = { "gemini-4-hydrogen": 400 };
    geminiCostumeByModel = { "gemini-helium":
      "Santa Hat and Holiday Wreath" };
    geminiStatusQueue = Array(2).fill(200);
    const callsBeforeTier = geminiCalls.length;
    const beforeTier = replies.length;
    const tTier = Date.now();
    await signedPost(photoObj("UsepTier", "evt-tier-1", "token-tier"));
    assert.strictEqual(geminiCalls.length - callsBeforeTier, 2,
      "pair consensus, next pair not launched");
    assert.strictEqual(replies.length, beforeTier + 1, "pair one reply");
    assert.ok(Date.now() - tTier >= 350 &&
      Date.now() - tTier < 1500,
      "waited pair mate for consensus: " +
      (Date.now() - tTier) + "ms");
    const tierOut = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(tierOut.includes("帕底亞烏波（聖誕帽）") &&
      !tierOut.includes("聖誕花圈"),
      "hat+wreath normalized to hat: " + tierOut);
    geminiDelayByModel = {};
    geminiCostumeByModel = {};
    console.log("Gemini pair consensus + hat/wreath normalize ✓");

    // 9b) 單台 400（設定不支援等）→ 同對另一台成功，不掉 OCR
    geminiStatusQueue = [400, 200];
    const before400 = replies.length;
    await signedPost(photoObj("Usep400", "evt-400-1", "token-400"));
    assert.strictEqual(replies.length, before400 + 1, "400 one reply");
    assert.ok(replies[replies.length - 1].messages
      .map((m) => m.text).join("\n")
      .includes("帕底亞烏波（聖誕帽）"), "400 fallthrough vision result");
    console.log("Gemini 400 pair mate ✓");

    // 10) 5 對 10 台全失敗 → GEMINI_MODEL 就算設了弱台
    // 也不准呼叫（免費強台 only、不重打），掉 OCR 備援
    process.env.GEMINI_MODEL = "gemini-3.1-flash-lite";
    geminiStatusQueue = [...Array(10).fill(503), 200];
    const callsBeforeAllFail = geminiCalls.length;
    await signedPost(photoObj("UsepAllFail", "evt-allfail-1",
                              "token-allfail"));
    const allFailCalls = geminiCalls.slice(callsBeforeAllFail);
    assert.strictEqual(allFailCalls.length, 10,
      "10 strong all-fail, weak env model not called: " +
      allFailCalls.join(" "));
    const allBatchModels = ["gemini-helium", "gemini-4-hydrogen",
      "gemini-3.8-flash", "gemini-3.6-flash",
      "gemini-3-flash-preview", "gemini-robotics-er-2-preview",
      "gemma-4-31b-it", "gemma-4-26b-a4b-it",
      "gemini-3.7-flash", "gemini-3.5-flash"];
    allBatchModels.forEach((m, i) => assert.ok(
      allFailCalls[i].includes("/" + m + ":"),
      "all-fail pair model " + i + " is " + m + ": " +
      allFailCalls.join(" ")));
    assert.ok(!allFailCalls.join(" ").includes("flash-lite"),
      "weak flash-lite never called");
    delete process.env.GEMINI_MODEL;
    console.log("Gemini 10 strong all-fail -> OCR, weak env ignored ✓");

    // 11) 前四對全失敗（限流情境）→ 第五對（3.7+3.5）
    // 成功，不掉 OCR、不用使用者重貼
    geminiStatusQueue = [...Array(8).fill(503), 200];
    const callsBeforeWave2 = geminiCalls.length;
    const beforeWave2 = replies.length;
    await signedPost(photoObj("UsepWave2", "evt-wave2-1", "token-wave2"));
    const wave2Calls = geminiCalls.slice(callsBeforeWave2);
    assert.strictEqual(wave2Calls.length, 10,
      "pairs 1-4 all-fail -> pair5: " +
      wave2Calls.join(" "));
    assert.ok(wave2Calls[8].includes("gemini-3.7-flash") &&
      wave2Calls[9].includes("gemini-3.5-flash") &&
      !wave2Calls.some((u) => u.includes("lite") ||
        u.includes("flash-latest") || u.includes("gemma-3")),
      "last pair 3.7+3.5 only: " + wave2Calls.join(" "));
    assert.strictEqual(replies.length, beforeWave2 + 1,
      "last pair one reply");
    const wave2Out = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(wave2Out.includes("帕底亞烏波（聖誕帽）") &&
      !wave2Out.includes("相片文字辨識"),
      "last pair vision result, no OCR: " + wave2Out);
    console.log("Gemini pairs 1-4 fail -> pair5 success ✓");

    // 12) 弱備援已全移除：整個測試過程沒打過弱台
    assert.ok(!geminiCalls.some((u) => u.includes("flash-latest") ||
      u.includes("flash-lite")),
      "no weak backup models ever: " + geminiCalls.join(" "));
    console.log("Gemini top-tier pairs only, no weak backups ✓");

    // 13) 每對最多 6 秒（測試縮成 300ms）：第一對卡住
    // 逾時視為失敗，立刻下一對接手；逾時前不加派
    process.env.GEMINI_PAIR_TIMEOUT_MS = "300";
    geminiDelayByModel = { "gemini-helium": 5000,
      "gemini-4-hydrogen": 5000 };
    geminiStatusQueue = [200];
    const callsBeforeHedge = geminiCalls.length;
    const timesBeforeHedge = geminiCallTimes.length;
    const beforeHedge = replies.length;
    const tHedge = Date.now();
    await signedPost(photoObj("UsepHedge", "evt-hedge-1", "token-hedge"));
    const hedgeElapsed = Date.now() - tHedge;
    const hedgeCalls = geminiCalls.slice(callsBeforeHedge);
    assert.strictEqual(hedgeCalls.length, 4,
      "pair timeout -> next pair only: " +
      hedgeCalls.join(" "));
    assert.ok(hedgeCalls[2].includes("gemini-3.8-flash") &&
      hedgeCalls[3].includes("gemini-3.6-flash"),
      "pair2 after timeout: " + hedgeCalls.join(" "));
    const hedgeGap = geminiCallTimes[timesBeforeHedge + 2] -
      geminiCallTimes[timesBeforeHedge];
    assert.ok(hedgeGap >= 250 && hedgeGap < 1500,
      "pair2 launched at pair timeout, gap " + hedgeGap + "ms");
    assert.ok(hedgeElapsed < 2500,
      "pair timeout win fast: " + hedgeElapsed + "ms");
    assert.strictEqual(replies.length, beforeHedge + 1,
      "pair timeout one reply");
    assert.ok(replies[replies.length - 1].messages
      .map((m) => m.text).join("\n")
      .includes("帕底亞烏波（聖誕帽）"), "pair timeout vision result");
    geminiDelayByModel = {};
    delete process.env.GEMINI_PAIR_TIMEOUT_MS;
    console.log("Gemini pair timeout -> next pair immediate ✓");
    delete process.env.GEMINI_API_KEY;
  }

  // 兩張截圖合併（Pokemod：超巨大橫幅蓋住性別／CP，要分兩張）：
  // 第一張 XXL 無性別／CP，第二張性別＋CP 無體型 → 只出一筆完整版
  {
    const mergedUnit = _test.mergePhotoFields(
      { species_en: "Tangela", size: "XXL", level: 8,
        iv: [15, 15, 15], iv_percent: 100, pvp: [] },
      { species_en: "Tangela", gender: "♀", cp: 504, level: 8,
        iv: [15, 15, 15], iv_percent: 100, pvp: [] });
    assert.strictEqual(mergedUnit.size, "XXL", "merge keeps XXL");
    assert.strictEqual(mergedUnit.gender, "♀", "merge fills gender");
    assert.strictEqual(mergedUnit.cp, 504, "merge fills CP");
    // 第二張只補空欄，不覆蓋第一張已有值
    assert.strictEqual(_test.mergePhotoFields(
      { species_en: "Tangela", cp: 504, level: 8, iv: [15, 15, 15] },
      { species_en: "Tangela", cp: 999, level: 8, iv: [15, 15, 15] }).cp,
      504, "merge does not overwrite CP");
    // 不同物種／性別衝突不是同一隻，不硬合
    assert.strictEqual(_test.mergePhotoFields(
      { species_en: "Tangela", size: "XXL" },
      { species_en: "Wooper", gender: "♀" }), null,
      "different species no merge");
    assert.strictEqual(_test.mergePhotoFields(
      { species_en: "Tangela", gender: "♀" },
      { species_en: "Tangela", gender: "♂" }), null,
      "gender conflict no merge");
    // 2026-12-28 實測：帕底亞烏波兩張，一張視覺成功（性別／天氣／
    // 聖誕帽齊全）、一張 OCR 備援空欄／誤讀，合併後視覺欄位全保留
    for (const [ocr, vision, opts] of [
      [{ species_en: "Wooper", form_en: "Paldean", cp: 103, level: 5,
         iv: [15, 15, 15], gender: "", weather: "", costume_en: "" },
       { species_en: "Wooper", form_en: "Paldean", cp: 103, level: 5,
         iv: [15, 15, 15], gender: "♀", weather: "rainy",
         costume_en: "Santa Hat" },
       { aVision: false, bVision: true }],
      [{ species_en: "Wooper", form_en: "Paldean", cp: 103, level: 5,
         iv: [15, 15, 15], gender: "♀", weather: "rainy",
         costume_en: "Santa Hat" },
       { species_en: "Wooper", form_en: "Paldean", cp: 999, level: 5,
         iv: [15, 15, 15], gender: "♂", weather: "sunny",
         costume_en: "" },
       { aVision: true, bVision: false }],
    ]) {
      const m = _test.mergePhotoFields(ocr, vision, opts);
      assert.ok(m, "vision+OCR merge not null");
      assert.strictEqual(m.gender, "♀", "vision gender preserved");
      assert.strictEqual(m.weather, "rainy", "vision weather preserved");
      assert.strictEqual(m.costume_en, "Santa Hat",
        "vision costume preserved");
      assert.strictEqual(m.cp, 103, "vision CP preserved");
    }
    console.log("vision fields win over OCR empty/misread ✓");

    // 相片準確度強化：完整度分數／多模型共識／像素只補缺欄／
    // 裝扮目錄與無性別驗證／OCR 只補缺欄（2026-12-28）
    {
      const wooperRainyFemale = {
        species_en: "Wooper", form_en: "Paldean",
        costume_en: "Santa Hat", gender: "♀", weather: "rainy",
        cp: 513, level: 28, iv_percent: 100, iv: [15, 15, 15],
        pvp: [{ species_en: "Wooper", league: "GL", rank: 1 },
              { species_en: "Clodsire", league: "UL", rank: 1 }],
      };
      // 完整度：齊全 > 缺欄；目錄裝扮 > 目錄外；屬性對得上
      // 的天氣 > 對不上（但 rainy 帕底亞烏波只扣分不刪除）
      assert.ok(_test.photoCompletenessScore(wooperRainyFemale) >
        _test.photoCompletenessScore(
          { species_en: "Wooper", form_en: "Paldean" }),
        "completeness complete > sparse");
      assert.ok(_test.photoCompletenessScore(
          { ...wooperRainyFemale, weather: "sunny" }) >
        _test.photoCompletenessScore(wooperRainyFemale),
        "weather plausibility sunny > rainy for Paldean Wooper");
      assert.strictEqual(
        _test.validatePhotoFields(wooperRainyFemale).weather, "rainy",
        "rainy Paldean Wooper kept, not hard-dropped");
      assert.ok(_test.photoCompletenessScore(
          { species_en: "Eevee", costume_en: "Holiday",
            gender: "♀", cp: 500, level: 20, iv: [15, 15, 15] }) >
        _test.photoCompletenessScore(
          { species_en: "Eevee", costume_en: "Santa Hat",
            gender: "♀", cp: 500, level: 20, iv: [15, 15, 15] }),
        "costume catalog Holiday > Santa Hat for Eevee");
      assert.strictEqual(_test.validatePhotoFields(
        { species_en: "Eevee", costume_en: "Santa Hat" }).costume_en,
        "Santa Hat", "catalog-mismatch costume kept (new costume guard)");
      // 節慶混淆收斂：蔓藤怪 Santa Hat -> Holiday Wreath；
      // 通用描述 Flower Wreath 保留不硬改
      assert.strictEqual(_test.validatePhotoFields(
        { species_en: "Tangela", costume_en: "Santa Hat" }).costume_en,
        "Holiday Wreath", "Tangela Santa Hat -> Holiday Wreath");
      assert.strictEqual(_test.validatePhotoFields(
        { species_en: "Tangela", costume_en: "Flower Wreath" })
        .costume_en, "Flower Wreath", "Tangela Flower Wreath kept");
      // 無性別物種：模型給 ♂ 改 ⚲，性別視為齊全
      const uxie = _test.validatePhotoFields({
        species_en: "Uxie", gender: "♂", cp: 1835, level: 35,
        iv: [15, 15, 15],
        pvp: [{ species_en: "Uxie", league: "UL", rank: 1 }],
      });
      assert.strictEqual(uxie.gender, "⚲", "genderless Uxie ⚲");
      assert.ok(_test.photoCoreComplete(uxie),
        "genderless core complete without ♂/♀");
      // 共識多數決：2 台雨天雌性聖誕帽 vs 1 台晴天雄性空裝扮
      const consensus = _test.consensusVisionFields([
        { species_en: "Wooper", form_en: "Paldean", gender: "♂",
          weather: "sunny", costume_en: "", cp: 513, level: 28,
          iv: [15, 15, 15], pvp: [] },
        wooperRainyFemale, wooperRainyFemale,
      ]);
      assert.strictEqual(consensus.gender, "♀", "consensus gender ♀");
      assert.strictEqual(consensus.weather, "rainy",
        "consensus weather rainy");
      assert.strictEqual(consensus.costume_en, "Santa Hat",
        "consensus costume Santa Hat");
      assert.ok(_test.photoCoreComplete(consensus),
        "consensus core complete");
      // 多數空值擋單台幻覺：2 台沒天氣/裝扮、1 台有 -> 空
      const noHallucination = _test.consensusVisionFields([
        { species_en: "Eevee", gender: "♀", weather: "sunny",
          costume_en: "Explorer Hat", cp: 500, level: 20,
          iv: [15, 15, 15], pvp: [] },
        { species_en: "Eevee", gender: "♀", weather: "",
          costume_en: "", cp: 500, level: 20, iv: [15, 15, 15],
          pvp: [] },
        { species_en: "Eevee", gender: "♀", weather: "",
          costume_en: "", cp: 500, level: 20, iv: [15, 15, 15],
          pvp: [] },
      ]);
      assert.strictEqual(noHallucination.weather, "",
        "majority empty weather drops hallucination");
      assert.strictEqual(noHallucination.costume_en, "",
        "majority empty costume drops hallucination");
      // 像素只補缺欄：缺性別/天氣補、已有不覆蓋；
      // XXL 橫幅圖不套顏色性別，HXXL/WXXL 照補
      const pixelFilled = _test.applyPixelFill(
        { species_en: "Wooper", form_en: "Paldean",
          costume_en: "Santa Hat", gender: "", weather: "",
          cp: 513, level: 28, iv: [15, 15, 15], pvp: [] },
        { gender: "♀", weather: "rainy" });
      assert.strictEqual(pixelFilled.gender, "♀", "pixel fills gender");
      assert.strictEqual(pixelFilled.weather, "rainy",
        "pixel fills weather");
      const pixelNoOverride = _test.applyPixelFill(
        wooperRainyFemale, { gender: "♂", weather: "sunny" });
      assert.strictEqual(pixelNoOverride.gender, "♀",
        "pixel does not override gender");
      assert.strictEqual(pixelNoOverride.weather, "rainy",
        "pixel does not override weather");
      assert.strictEqual(_test.applyPixelFill(
        { species_en: "Tangela", size: "XXL", gender: "" },
        { gender: "♂" }).gender, "",
        "XXL banner blocks color gender");
      assert.strictEqual(_test.applyPixelFill(
        { species_en: "Tangela", size: "HXXL/WXXL", gender: "" },
        { gender: "♂" }).gender, "♂",
        "H/W overlay allows color gender");
      // OCR 只補缺欄：視覺天氣/裝扮保留，OCR 推論裝扮不進；
      // 物種對不上不硬合
      const ocrFilled = _test.fillMissingFromOcrFields(
        { species_en: "Wooper", form_en: "Paldean",
          costume_en: "Santa Hat", gender: "", weather: "rainy",
          cp: null, level: 28, iv: [15, 15, 15], pvp: [] },
        _test.extractPhotoFields(
          "♀ 烏波 LVL28 IV100% 15/15/15 CP 513\n" +
          "烏波: GL#1 UL#1\n土王: UL#1"));
      assert.strictEqual(ocrFilled.gender, "♀", "OCR fills gender");
      assert.strictEqual(ocrFilled.cp, 513, "OCR fills CP");
      assert.ok(ocrFilled.pvp.length >= 2, "OCR fills PvP");
      assert.strictEqual(ocrFilled.weather, "rainy",
        "OCR fill keeps vision weather");
      assert.strictEqual(ocrFilled.costume_en, "Santa Hat",
        "OCR fill keeps vision costume");
      assert.strictEqual(_test.fillMissingFromOcrFields(
        { species_en: "Tangela", gender: "♂", costume_en: "",
          cp: 504, level: 8, iv: [15, 15, 15], pvp: [] },
        { species_en: "Tangela", costume_en: "Holiday Wreath",
          gender: "♀", cp: 999, level: 8, iv: [15, 15, 15],
          pvp: [{ species_en: "Tangela", league: "UL", rank: 8 }] })
        .costume_en, "", "OCR inferred costume not filled into vision");
      assert.strictEqual(_test.fillMissingFromOcrFields(
        wooperRainyFemale,
        { species_en: "Pikachu", gender: "♂", cp: 999, level: 20,
          iv: [15, 15, 15], pvp: [] }).species_en, "Wooper",
        "OCR species mismatch no merge");
      // 帕底亞烏波聖誕帽雨天雌性端到端輸出
      const wooperReport = _test.synthesizePhotoReport(
        wooperRainyFemale);
      const wooperParsed = await _test.parseSpawnText(
        wooperReport, Date.now(), "");
      assert.ok(wooperParsed.texts[0].includes(
          "✨ #0194 帕底亞烏波（聖誕帽）") &&
        wooperParsed.texts[0].includes("♀ ☔️ ☠️🌍"),
        "Paldean Wooper Santa Hat rainy female: " +
        wooperParsed.texts[0]);
      console.log("photo completeness/consensus/pixel/OCR fill ✓");
    }

    // Pairs 共識整合：同對一台不完整、一台完整雨天雌性 ->
    // 只打一對共識補齊；不完整+同對失敗 -> 立刻下一對；
    // 兩台都不完整但沒失敗 -> OCR 補欄、不打下一對
    {
      process.env.GEMINI_API_KEY = "test-gemini-key";
      const img = { buf: Buffer.from([0xff, 0xd8, 0xff]),
                    mime: "image/jpeg" };
      const photoEvent = (userId, token, id) => ({
        type: "message", replyToken: token, timestamp: Date.now(),
        source: { type: "user", userId },
        message: { type: "image", id },
      });
      const incomplete = { gender: "", weather: "", costume_en: "",
                           cp: null, pvp: [] };
      const rainyFemale = { gender: "♀", weather: "rainy",
                            costume_en: "Santa Hat" };
      // A) 同對共識
      geminiVisionByModel = { "gemini-helium": incomplete,
                              "gemini-4-hydrogen": rainyFemale };
      geminiDelayByModel = { "gemini-4-hydrogen": 150 };
      geminiStatusQueue = [200, 200];
      const callsA = geminiCalls.length;
      const beforeA = replies.length;
      const tA = Date.now();
      await _test.handleImageEvent(
        photoEvent("UpairConsensus", "token-pair-a", "img-pair-a"),
        { image: img, coord: "34.85649,134.49451" });
      assert.strictEqual(geminiCalls.length - callsA, 2,
        "pair consensus only 2 models");
      assert.ok(Date.now() - tA < 2000,
        "pair consensus fast: " + (Date.now() - tA) + "ms");
      assert.strictEqual(replies.length, beforeA + 1, "pair A one reply");
      const outA = replies[replies.length - 1].messages
        .map((m) => m.text).join("\n");
      assert.ok(outA.includes("帕底亞烏波（聖誕帽）") &&
        outA.includes("♀ ☔️ ☠️🌍"),
        "pair consensus rainy female Santa Hat: " + outA);
      // B) 不完整 + 同對失敗 -> 立刻下一對補共識
      geminiVisionByModel = { "gemini-helium": incomplete,
                              "gemini-3.8-flash": rainyFemale,
                              "gemini-3.6-flash": rainyFemale };
      geminiDelayByModel = {};
      geminiStatusQueue = [200, 503, 200, 200];
      const callsB = geminiCalls.length;
      await _test.handleImageEvent(
        photoEvent("UpairNext", "token-pair-b", "img-pair-b"),
        { image: img, coord: "34.85649,134.49451" });
      assert.ok(geminiCalls.length - callsB <= 4,
        "incomplete+failure -> next pair");
      const outB = replies[replies.length - 1].messages
        .map((m) => m.text).join("\n");
      assert.ok(outB.includes("♀ ☔️ ☠️🌍"),
        "next pair consensus rainy female: " + outB);
      // C) 兩台都不完整、沒失敗 -> OCR 補欄，不打下一對
      geminiVisionByModel = { "gemini-helium":
        { gender: "", weather: "rainy", costume_en: "Santa Hat",
          cp: null, pvp: [] },
        "gemini-4-hydrogen":
        { gender: "", weather: "rainy", costume_en: "Santa Hat",
          cp: null, pvp: [] } };
      geminiStatusQueue = [200, 200];
      const callsC = geminiCalls.length;
      await _test.handleImageEvent(
        photoEvent("UpairOcr", "token-pair-c", "img-pair-c"),
        { image: img, coord: "34.85649,134.49451",
          ocrText: "♀ 烏波 LVL28 IV100% 15/15/15 CP 513\n" +
            "烏波: GL#1 UL#1\n土王: UL#1" });
      assert.strictEqual(geminiCalls.length - callsC, 2,
        "incomplete pair no failure -> no next pair, OCR fills");
      const outC = replies[replies.length - 1].messages
        .map((m) => m.text).join("\n");
      assert.ok(outC.includes("♀ ☔️ ☠️🌍") &&
        outC.includes("𝑪𝑷 513") && /^GL#1$/m.test(outC),
        "OCR filled gender/CP/PvP, vision rainy kept: " + outC);
      geminiVisionByModel = {};
      geminiDelayByModel = {};
      delete process.env.GEMINI_API_KEY;
      console.log("Gemini pairs consensus/next-pair/OCR fill ✓");
    }

    // 兩張一起貼協調：像素先登記，任一張視覺齊全、另一張只補
    // 特尺／性別／天氣像素就停掉另一張視覺，不逐對打完 10 台；
    // 兩種順序（特尺在第一張／第二張）都要一筆完整輸出
    {
      process.env.GEMINI_API_KEY = "test-gemini-key";
      const img = { buf: Buffer.from([0xff, 0xd8, 0xff]),
                    mime: "image/jpeg" };
      const photoEvent = (userId, token, id) => ({
        type: "message", replyToken: token, timestamp: Date.now(),
        source: { type: "user", userId },
        message: { type: "image", id },
      });
      const rainyFemale = { gender: "♀", weather: "rainy",
                            costume_en: "Santa Hat" };
      geminiVisionByModel = { "gemini-helium": rainyFemale,
                              "gemini-4-hydrogen": rainyFemale };
      const bannerPixel = { size: "XXL", gender: "",
        weatherPresent: true, weatherStats: null,
        bannerScores: { XXL: 0.6, XXS: 0.2 } };
      const genderPixel = { size: "", gender: "♀",
        weatherPresent: true, weatherStats: null,
        bannerScores: { XXL: 0.1, XXS: 0.1 } };
      // 完整度守門：缺 PvP／天氣圖示分類不出／橫幅分數曖昧都不停
      const completeFields = { species_en: "Wooper",
        form_en: "Paldean", costume_en: "Santa Hat", gender: "♀",
        weather: "rainy", cp: 513, level: 28, iv: [15, 15, 15],
        pvp: [{ species_en: "Wooper", league: "GL", rank: 1 }] };
      assert.strictEqual(_test.siblingMergeComplete(
        { ...completeFields, pvp: [] }, bannerPixel), null,
        "sibling missing PvP does not stop vision");
      assert.strictEqual(_test.siblingMergeComplete(
        { ...completeFields, weather: "" }, bannerPixel), null,
        "weather icon present unclassified does not stop vision");
      assert.strictEqual(_test.siblingMergeComplete(
        completeFields, { size: "", gender: "♀",
          weatherPresent: false,
          bannerScores: { XXL: 0.3, XXS: 0.28 } }), null,
        "ambiguous banner does not stop vision");
      assert.strictEqual(_test.siblingMergeComplete(
        completeFields, bannerPixel).size, "XXL",
        "sibling complete + banner pixel merges XXL");
      // A) 第一張性別視覺齊全、第二張特尺像素：第二張模型慢也立刻出
      geminiDelayQueue = [0, 0, 5000, 5000];
      geminiStatusQueue = [200, 200, 200, 200];
      const callsA = geminiCalls.length;
      const beforeA = replies.length;
      const tA = Date.now();
      const pA1 = _test.handleImageEvent(
        photoEvent("UsibA", "token-sib-a1", "img-sib-a1"),
        { image: img, coord: "34.85649,134.49451",
          pixelInfo: genderPixel });
      await new Promise((r) => setTimeout(r, 30));
      const pA2 = _test.handleImageEvent(
        photoEvent("UsibA", "token-sib-a2", "img-sib-a2"),
        { image: img, pixelInfo: bannerPixel });
      await Promise.all([pA1, pA2]);
      assert.ok(geminiCalls.length - callsA <= 4,
        "sibling A only 2 pairs launched, not 10 models: " +
        (geminiCalls.length - callsA));
      assert.ok(Date.now() - tA < 3000,
        "sibling A fast: " + (Date.now() - tA) + "ms");
      assert.strictEqual(replies.length, beforeA + 1,
        "sibling A one reply");
      const outA = replies[replies.length - 1].messages
        .map((m) => m.text).join("\n");
      assert.ok(outA.includes("帕底亞烏波（聖誕帽）") &&
        outA.includes("♀ ☔️ ☠️🌍") && /^XXL$/m.test(outA) &&
        outA.includes("𝑪𝑷 513"),
        "sibling A complete gender/weather/costume/XXL: " + outA);
      // B) 第一張特尺像素、視覺慢；第二張性別視覺齊全停掉第一張
      geminiDelayQueue = [5000, 5000, 0, 0];
      geminiStatusQueue = [200, 200, 200, 200];
      const callsB = geminiCalls.length;
      const beforeB = replies.length;
      const tB = Date.now();
      const pB1 = _test.handleImageEvent(
        photoEvent("UsibB", "token-sib-b1", "img-sib-b1"),
        { image: img, coord: "34.85649,134.49451",
          pixelInfo: bannerPixel });
      await new Promise((r) => setTimeout(r, 30));
      const pB2 = _test.handleImageEvent(
        photoEvent("UsibB", "token-sib-b2", "img-sib-b2"),
        { image: img, pixelInfo: genderPixel });
      await Promise.all([pB1, pB2]);
      assert.ok(geminiCalls.length - callsB <= 4,
        "sibling B only 2 pairs launched, not 10 models: " +
        (geminiCalls.length - callsB));
      assert.ok(Date.now() - tB < 3000,
        "sibling B fast: " + (Date.now() - tB) + "ms");
      assert.strictEqual(replies.length, beforeB + 1,
        "sibling B one reply");
      const outB = replies[replies.length - 1].messages
        .map((m) => m.text).join("\n");
      assert.ok(outB.includes("帕底亞烏波（聖誕帽）") &&
        outB.includes("♀ ☔️ ☠️🌍") && /^XXL$/m.test(outB) &&
        outB.includes("𝑪𝑷 513"),
        "sibling B complete gender/weather/costume/XXL: " + outB);
      // C) 信使鳥實測形狀：視覺齊全（Bow/♀/windy/LV31/CP953/
      // IV100/GL#1/UL#1），另一張橫幅像素曖昧（0.30）沒判到
      // XXL——橫幅 OCR 補判超巨大後停掉另一張，不打完 10 台
      const delibirdFields = { species_en: "Delibird", form_en: "",
        costume_en: "Bow", gender: "♀", weather: "windy",
        cp: 953, level: 31, iv: [15, 15, 15],
        pvp: [{ species_en: "Delibird", league: "GL", rank: 1 },
              { species_en: "Delibird", league: "UL", rank: 1 }] };
      const ambiguousBanner = { size: "", gender: "",
        weatherPresent: true, weatherStats: null,
        bannerScores: { XXL: 0.30, XXS: 0.28,
                        XXLLeft: 0.30, XXSLeft: 0.28,
                        XXLRight: 0.29, XXSRight: 0.27 } };
      assert.strictEqual(_test.siblingGateReason(
        delibirdFields, ambiguousBanner), "banner-ambiguous",
        "delibird gate reason banner-ambiguous");
      geminiVisionByModel = {
        "gemini-helium": delibirdFields,
        "gemini-4-hydrogen": delibirdFields };
      geminiDelayQueue = [0, 0, 5000, 5000];
      geminiStatusQueue = [200, 200, 200, 200];
      const callsC2 = geminiCalls.length;
      const beforeC2 = replies.length;
      const tC2 = Date.now();
      const pC1 = _test.handleImageEvent(
        photoEvent("UsibC", "token-sib-c1", "img-sib-c1"),
        { image: img, coord: "22.63014,120.29028",
          pixelInfo: genderPixel });
      await new Promise((r) => setTimeout(r, 30));
      const pC2 = _test.handleImageEvent(
        photoEvent("UsibC", "token-sib-c2", "img-sib-c2"),
        { image: img, pixelInfo: { ...ambiguousBanner },
          ocrText: "信使鳥 超巨大！ LVL 31 100% 15/15/15" });
      await Promise.all([pC1, pC2]);
      assert.ok(geminiCalls.length - callsC2 <= 4,
        "delibird ambiguous banner only 2 pairs: " +
        (geminiCalls.length - callsC2));
      assert.ok(Date.now() - tC2 < 3000,
        "delibird ambiguous banner fast: " + (Date.now() - tC2));
      assert.strictEqual(replies.length, beforeC2 + 1,
        "delibird ambiguous banner one reply");
      const outC2 = replies[replies.length - 1].messages
        .map((m) => m.text).join("\n");
      assert.ok(outC2.includes("信使鳥（蝴蝶結）") &&
        outC2.includes("♀ 🪁") && /^XXL$/m.test(outC2) &&
        outC2.includes("𝑪𝑷 953"),
        "delibird complete bow/female/windy/XXL: " + outC2);
      geminiVisionByModel = {};
      geminiDelayQueue = [];
      delete process.env.GEMINI_API_KEY;
      console.log("two screenshots pixel-first sibling stop, " +
        "both orders ✓");
    }

    const img = { buf: Buffer.from([0xff, 0xd8, 0xff]), mime: "image/jpeg" };
    const ocrXxl = "蔓藤怪 超巨大！ LVL 8 100% 15/15/15";
    const ocrGenderCp = "蔓藤怪 ♀ CP 504 LVL 8 100% 15/15/15";
    const photoEvent = (userId, token, id) => ({
      type: "message", replyToken: token, timestamp: Date.now(),
      source: { type: "user", userId },
      message: { type: "image", id },
    });

    // 同批兩張＋座標：只回一筆，XXL＋性別＋CP＋座標全齊
    const beforeBatch = replies.length;
    await _test.handleImageEvent(
      photoEvent("UtwoBatch", "token-two-batch-1", "img-two-1"),
      { image: img, ocrText: ocrXxl, coord: "35.63116,139.79664",
        extraPhotos: [{
          event: photoEvent("UtwoBatch", "token-two-batch-2", "img-two-2"),
          image: img, ocrText: ocrGenderCp,
        }] });
    assert.strictEqual(replies.length, beforeBatch + 1,
      "two screenshots same batch: one reply");
    const batchOut = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(batchOut.includes("蔓藤怪") && batchOut.includes("♀"),
      "two screenshots gender merged: " + batchOut);
    assert.ok(/^XXL$/m.test(batchOut),
      "two screenshots XXL merged: " + batchOut);
    assert.ok(batchOut.includes("𝑪𝑷 504"),
      "two screenshots CP merged: " + batchOut);
    assert.ok(batchOut.endsWith("35.63116,139.79664"),
      "two screenshots coord merged: " + batchOut);
    console.log("two screenshots same batch + coord -> one output ✓");

    // 分開 webhook 同時到（第一張處理中第二張＋座標到達）：
    // 第二張登記合併不自己輸出，總共只出一筆完整版
    const beforeSep = replies.length;
    await Promise.all([
      _test.handleImageEvent(
        photoEvent("UtwoSep", "token-two-sep-1", "img-two-3"),
        { image: img, ocrText: ocrXxl }),
      _test.handleImageEvent(
        photoEvent("UtwoSep", "token-two-sep-2", "img-two-4"),
        { image: img, ocrText: ocrGenderCp }),
      _test.handleEvent({
        type: "message", replyToken: "token-two-sep-coord",
        timestamp: Date.now(),
        source: { type: "user", userId: "UtwoSep" },
        message: { type: "text", id: "txt-two-sep",
                   text: "35.63116,139.79664" },
      }, {}),
    ]);
    assert.strictEqual(replies.length, beforeSep + 1,
      "two screenshots separate webhooks: one reply, got " +
      (replies.length - beforeSep));
    const sepOut = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(sepOut.includes("♀") && /^XXL$/m.test(sepOut) &&
      sepOut.includes("𝑪𝑷 504") &&
      sepOut.endsWith("35.63116,139.79664"),
      "two screenshots separate merged complete: " + sepOut);
    console.log("two screenshots separate webhooks + coord -> one output ✓");

    // 第二張晚到（第一張已輸出、2 分鐘內）：跟 pending 欄位合併補齊，
    // 座標沿用第一張；再貼一張沒新增資訊的不重複輸出
    const beforeLate = replies.length;
    await _test.handleImageEvent(
      photoEvent("UtwoLate", "token-two-late-1", "img-two-5"),
      { image: img, ocrText: ocrXxl, coord: "35.63116,139.79664" });
    assert.strictEqual(replies.length, beforeLate + 1, "late: first reply");
    await _test.handleImageEvent(
      photoEvent("UtwoLate", "token-two-late-2", "img-two-6"),
      { image: img, ocrText: ocrGenderCp });
    assert.strictEqual(replies.length, beforeLate + 2,
      "late second screenshot merged update");
    const lateOut = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(lateOut.includes("♀") && /^XXL$/m.test(lateOut) &&
      lateOut.includes("𝑪𝑷 504") &&
      lateOut.endsWith("35.63116,139.79664"),
      "late second merged with pending fields+coord: " + lateOut);
    await _test.handleImageEvent(
      photoEvent("UtwoLate", "token-two-late-3", "img-two-7"),
      { image: img, ocrText: ocrGenderCp });
    assert.strictEqual(replies.length, beforeLate + 2,
      "duplicate screenshot no new fields: suppressed");
    console.log("late second screenshot merges pending, duplicate suppressed ✓");

    // 同批三事件（圖＋座標＋圖）走完整 webhook 分組：只回一筆
    process.env.GEMINI_API_KEY = "test-gemini-key";
    geminiStatusQueue = [200];
    const batchObj = {
      destination: "Utest",
      events: [
        { type: "message", replyToken: "token-two-wh-1",
          timestamp: Date.now(), webhookEventId: "evt-two-wh-1",
          source: { type: "user", userId: "UtwoWebhook" },
          message: { type: "image", id: "img-two-wh-1" } },
        { type: "message", replyToken: "token-two-wh-coord",
          timestamp: Date.now(), webhookEventId: "evt-two-wh-2",
          source: { type: "user", userId: "UtwoWebhook" },
          message: { type: "text", id: "txt-two-wh",
                     text: "34.85649,134.49451" } },
        { type: "message", replyToken: "token-two-wh-2",
          timestamp: Date.now(), webhookEventId: "evt-two-wh-3",
          source: { type: "user", userId: "UtwoWebhook" },
          message: { type: "image", id: "img-two-wh-2" } },
      ],
    };
    const beforeWh = replies.length;
    await postParsed(batchObj, crypto.createHmac("sha256", "test-secret")
      .update(JSON.stringify(batchObj)).digest("base64"));
    assert.strictEqual(replies.length, beforeWh + 1,
      "two images + coord same webhook: one reply");
    const whOut = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(whOut.includes("帕底亞烏波（聖誕帽）") &&
      whOut.endsWith("34.85649,134.49451"),
      "two images + coord webhook merged: " + whOut);
    delete process.env.GEMINI_API_KEY;
    console.log("two images + coord same webhook -> one output ✓");

    // 3 分鐘去重 claim：同物種＋等級＋IV＋座標重複貼（信使鳥案例）
    // 只出一筆，後續完全抑制；不同座標照常出
    const ocrDelibird = "信使鳥 ♀ CP 344 LVL 11 100% 15/15/15 超巨大！";
    const beforeDedupe = replies.length;
    for (let i = 0; i < 4; i++) {
      await _test.handleImageEvent(
        photoEvent("UdelibirdDedupe", "token-dedupe-" + i,
                   "img-dedupe-" + i),
        { image: img, ocrText: ocrDelibird,
          coord: "34.09267,-117.63629" });
    }
    assert.strictEqual(replies.length, beforeDedupe + 1,
      "Delibird same species/level/IV/coord x4: one output, got " +
      (replies.length - beforeDedupe));
    const dedupeOut = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(dedupeOut.includes("信使鳥") && dedupeOut.includes("♀") &&
      /^XXL$/m.test(dedupeOut) &&
      dedupeOut.endsWith("34.09267,-117.63629"),
      "Delibird dedupe first output complete: " + dedupeOut);
    await _test.handleImageEvent(
      photoEvent("UdelibirdDedupe", "token-dedupe-other",
                 "img-dedupe-other"),
      { image: img, ocrText: ocrDelibird,
        coord: "35.63116,139.79664" });
    assert.strictEqual(replies.length, beforeDedupe + 2,
      "Delibird different coord: outputs again");
    console.log("photo output dedupe 3min claim (Delibird x4 -> 1) ✓");

    // 同一筆兩張照片沒整合（2026-12-22 信使鳥實測）：第一張
    // CP938 LV30 XXL＋座標已出完整版，第二張辨識成 CP48 LV2 ♂
    // 無座標出第二筆，之後同座標補送又出第三筆。座標補送時
    // 同物種＋同座標剛用過就抑制，不出第三筆；改補不同座標
    // 仍可完成第二張，不同物種同座標補送也不誤擋。
    const dupCoord = "-6.24609,106.79275";
    const beforeDupSeq = replies.length;
    await _test.handleImageEvent(
      photoEvent("UdelibirdDupSeq", "token-dupseq-1", "img-dupseq-1"),
      { image: img,
        ocrText: "信使鳥 ♀ CP 938 LVL 30 100% 15/15/15 超巨大！",
        coord: dupCoord });
    assert.strictEqual(replies.length, beforeDupSeq + 1,
      "dup seq: first photo+coord one output");
    const dupFirst = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(dupFirst.includes("信使鳥") &&
      dupFirst.includes("𝑪𝑷 938") && dupFirst.includes("𝑳𝑽 30") &&
      /^XXL$/m.test(dupFirst) && dupFirst.endsWith(dupCoord),
      "dup seq first complete: " + dupFirst);
    await _test.handleImageEvent(
      photoEvent("UdelibirdDupSeq", "token-dupseq-2", "img-dupseq-2"),
      { image: img, ocrText: "信使鳥 ♂ CP 48 LVL 2" });
    assert.strictEqual(replies.length, beforeDupSeq + 2,
      "dup seq: second photo no-coord second output");
    const dupSecond = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(dupSecond.includes("信使鳥") && dupSecond.includes("♂") &&
      dupSecond.includes("𝑪𝑷 48") && dupSecond.includes("𝑳𝑽 2") &&
      dupSecond.includes("座標未提供"),
      "dup seq second no-coord: " + dupSecond);
    await postEvent(dupCoord, "token-dupseq-coord", "UdelibirdDupSeq");
    assert.strictEqual(replies.length, beforeDupSeq + 2,
      "dup seq: same coord supplement suppressed, no third output");
    // 抑制後 pending 保留：改補不同座標仍完成第二張
    await postEvent("35.63116,139.79664", "token-dupseq-coord2",
                    "UdelibirdDupSeq");
    assert.strictEqual(replies.length, beforeDupSeq + 3,
      "dup seq: different coord supplement still outputs");
    const dupThird = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(dupThird.includes("𝑪𝑷 48") &&
      dupThird.endsWith("35.63116,139.79664"),
      "dup seq different coord completes second: " + dupThird);
    console.log("coord supplement same species+coord suppressed ✓");

    // 不同物種同座標補送不誤擋：信使鳥＋座標後，蔓藤怪無座標
    // 再補同座標照常出完整版
    const beforeDiffSpecies = replies.length;
    await _test.handleImageEvent(
      photoEvent("UdiffSpeciesCoord", "token-diffsp-1", "img-diffsp-1"),
      { image: img,
        ocrText: "信使鳥 ♀ CP 938 LVL 30 100% 15/15/15 超巨大！",
        coord: dupCoord });
    await _test.handleImageEvent(
      photoEvent("UdiffSpeciesCoord", "token-diffsp-2", "img-diffsp-2"),
      { image: img, ocrText: ocrGenderCp });
    await postEvent(dupCoord, "token-diffsp-coord", "UdiffSpeciesCoord");
    assert.strictEqual(replies.length, beforeDiffSpecies + 3,
      "different species same coord supplement outputs");
    const diffOut = replies[replies.length - 1].messages
      .map((m) => m.text).join("\n");
    assert.ok(diffOut.includes("蔓藤怪") && diffOut.endsWith(dupCoord),
      "different species supplement complete: " + diffOut);
    console.log("coord supplement different species not suppressed ✓");
  }


  // OCR 裁切重讀（2026-12-22 烏波實測）：全圖 raw 沒有超巨大/♂/帕底亞，
  // banner 裁切補 XXL、nameLeft 補 ♂、overlay PvP 土王判定帕底亞
  {
    const rects = _test.ocrCropRects(1080, 2400);
    const byName = Object.fromEntries(rects.map((r) => [r.name, r]));
    assert.deepStrictEqual(
      [byName.banner.left, byName.banner.top,
       byName.banner.width, byName.banner.height, byName.banner.psm],
      [129, 624, 821, 432, "7"], "banner crop rect");
    assert.ok(byName.nameLeft.left < 200 && byName.nameLeft.top === 720,
      "nameLeft crop covers gender+name");
    assert.ok(byName.overlay.top < 200 && byName.nameBar.width > 1000,
      "overlay/nameBar crop rects");
    const png = Buffer.alloc(24);
    png[0] = 0x89; png.write("PNG", 1, "ascii");
    png.writeUInt32BE(1080, 16); png.writeUInt32BE(2400, 20);
    assert.deepStrictEqual(_test.imageSize(png),
      { width: 1080, height: 2400 }, "PNG imageSize");
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 17, 8,
      0x09, 0x60, 0x04, 0x38, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]);
    assert.deepStrictEqual(_test.imageSize(jpg),
      { width: 1080, height: 2400 }, "JPEG imageSize");

    const fullRaw = "烏波 100% LVL 29.0 ATK 15 | DEF 15 | STA 15 " +
      "烏波: GL#1 UL#1 土王: UL#1 CP 531 601";
    const base = _test.extractPhotoFields(fullRaw);
    assert.strictEqual(base.size, "", "full OCR misses banner");
    assert.strictEqual(base.gender, "", "full OCR misses gender");
    const merged = _test.mergeOcrCropFields(base,
      ["超巨大！", "♂ 烏波 LVL29", "烏波 100% LVL 29.0"]);
    assert.strictEqual(merged.species_en, "Wooper", "crop merge species");
    assert.strictEqual(merged.form_en, "Paldean",
      "Clodsire PvP label -> Paldean Wooper");
    assert.strictEqual(merged.gender, "♂", "nameLeft crop gender");
    assert.strictEqual(merged.size, "XXL", "banner crop XXL");
    assert.strictEqual(merged.cp, 531, "crop merge CP not ball count");
    assert.strictEqual(merged.level, 29, "crop merge level");
    const report = _test.synthesizePhotoReport(merged);
    assert.ok(report.includes("Paldean Wooper") &&
      report.includes("♂") && report.includes("Size: XXL") &&
      report.includes("UL#1 as Clodsire"),
      "Wooper crop report: " + report);
    const xxs = _test.mergeOcrCropFields(base, ["超迷你！", "♀ 烏波"]);
    assert.strictEqual(xxs.size, "XXS", "banner crop XXS");
    assert.strictEqual(xxs.gender, "♀", "nameLeft crop female");
    const noBanner = _test.mergeOcrCropFields(base, ["", "♂ 烏波 LVL29"]);
    assert.strictEqual(noBanner.size, "",
      "one screenshot no banner text stays non-size, not guessed");
    console.log("OCR crop passes Wooper banner/gender/Paldean ✓");
  }

  // nameLeft 性別符號誤讀 ¥/¢/€（2026-12-22 烏波 ♂ 實測 crop 原文）：
  // 只認 nameLeft 開頭物種名前；雌性變體 ♀/우/o+ 不被蓋掉；
  // 等級缺失由 CP＋物種＋IV exact match 唯一反推（CP550→LV30）
  {
    const baseNoLv = _test.extractPhotoFields(
      "烏波 100% 15/15/15 烏波: GL#1 UL#1 土王: UL#1");
    assert.strictEqual(baseNoLv.level, null, "base level missing");
    for (const text of ["¥ 馬波", "¢ 和", "€ 烏波", "¥miBwm30 CP550",
                        "說 ¥ 馬 波 uvw30", "說 ¢ 馬 波", "x 說 € 烏 波"]) {
      const merged = _test.mergeOcrCropFields(baseNoLv,
        [{ name: "nameLeft", text }]);
      assert.strictEqual(merged.gender, "♂",
        "nameLeft currency glyph is male: " + text);
    }
    const cp550 = _test.mergeOcrCropFields(baseNoLv,
      [{ name: "nameLeft", text: "¥miBwm30 CP550" }]);
    assert.strictEqual(cp550.form_en, "Paldean", "CP550 Paldean form");
    assert.strictEqual(cp550.cp, 550, "CP550 crop CP");
    assert.strictEqual(cp550.level, 30,
      "Paldean Wooper CP550 IV100 derives LV30 exact");
    const report550 = _test.synthesizePhotoReport(cp550);
    assert.ok(report550.includes("♂") && report550.includes("CP 550") &&
      report550.includes("Level 30"),
      "CP550 report gender/level: " + report550);
    // 非 nameLeft 裁切 / 無標籤字串：¥¢€ 不認性別
    for (const crops of [
      [{ name: "banner", text: "¥ 馬波" }],
      [{ name: "overlay", text: "¢ 和" }],
      [{ name: "nameBar", text: "€ 烏波 CP550" }],
      ["¥ 馬波"],
    ]) {
      assert.strictEqual(
        _test.mergeOcrCropFields(baseNoLv, crops).gender, "",
        "currency glyph outside nameLeft not gender: " +
          JSON.stringify(crops));
    }
    // 金額形狀不誤認：數字緊貼貨幣符號不是性別
    assert.strictEqual(_test.mergeOcrCropFields(baseNoLv,
      [{ name: "nameLeft", text: "550¥ 烏波" }]).gender, "",
      "amount glyph in nameLeft not gender");
    // 雌性變體優先：明確 ♀/우/o+ 不被貨幣符號誤判成男
    for (const text of ["♀ 烏波", "우烏波", "o+烏波", "¥ ♀ 烏波",
                        "說 ¥ ♀ 烏 波"]) {
      assert.strictEqual(_test.mergeOcrCropFields(baseNoLv,
        [{ name: "nameLeft", text }]).gender, "♀",
        "nameLeft female variant: " + text);
    }
    // 反推只認 exact match 唯一：無對應 CP 不猜、CP 下限多解不猜、
    // 已有等級不覆蓋
    assert.strictEqual(_test.derivePhotoLevel({
      species_en: "Wooper", form_en: "Paldean", cp: 551,
      iv: [15, 15, 15],
    }), null, "CP551 no exact level, not guessed");
    assert.strictEqual(_test.derivePhotoLevel({
      species_en: "Magikarp", cp: 10, iv: [0, 0, 0],
    }), null, "CP10 many levels, not guessed");
    assert.strictEqual(_test.normalizePhotoFields({
      species_en: "Wooper", form_en: "Paldean", cp: 550, level: 29,
      iv: [15, 15, 15],
    }).level, 29, "existing level not overwritten by CP derive");
    assert.strictEqual(_test.normalizePhotoFields({
      species_en: "Wooper", form_en: "Paldean", cp: 550,
      iv_percent: 100,
    }).level, 30, "IV100%-only CP550 derives LV30");
    console.log("OCR nameLeft gender glyphs + CP level derive ✓");
  }

  // nameLeft「. PEE w29 ¢&1」¢ 不在物種名前仍是 ♂；烏波 PvP 無
  // 土王時 CP531 LV29 IV100 公式吻合判定帕底亞＋聖誕帽推論
  {
    const base = _test.extractPhotoFields(
      "烏波 100% LVL 29.0 ATK 15 | DEF 15 | STA 15 CP 531");
    assert.strictEqual(base.costume_en, "Santa Hat",
      "Wooper OCR Santa Hat inference on CP formula match");
    const merged = _test.mergeOcrCropFields(base,
      [{ name: "nameLeft", text: ". PEE w29 ¢&1" }]);
    assert.strictEqual(merged.gender, "♂",
      "nameLeft cent glyph anywhere is male: . PEE w29 ¢&1");
    assert.strictEqual(merged.form_en, "Paldean",
      "Wooper CP531 LV29 IV100 form Paldean");
    assert.strictEqual(merged.costume_en, "Santa Hat",
      "Paldean Wooper costume Santa Hat");
    const report = _test.synthesizePhotoReport(merged);
    assert.ok(report.includes("Paldean Wooper (Santa Hat)") &&
      report.includes("♂") && report.includes("CP 531") &&
      report.includes("Level 29"),
      "Wooper cent/Paldean/Santa report: " + report);
    // 直接正規化（無 PvP 土王、無裝扮）也由 CP 公式判定形態，
    // 但不推論裝扮（裝扮推論只在 OCR 抽取）
    const direct = _test.normalizePhotoFields({
      species_en: "Wooper", cp: 531, level: 29, iv: [15, 15, 15],
    });
    assert.strictEqual(direct.form_en, "Paldean",
      "normalize Wooper CP formula form Paldean");
    assert.strictEqual(direct.costume_en, "",
      "normalize does not invent costume");
    // CP 對不上公式不推論形態/裝扮；金額形狀 ¢ 不認性別
    assert.strictEqual(_test.normalizePhotoFields({
      species_en: "Wooper", cp: 532, level: 29, iv: [15, 15, 15],
    }).form_en, "", "Wooper CP mismatch form not guessed");
    assert.strictEqual(_test.extractPhotoFields(
      "烏波 100% LVL 29.0 ATK 15 | DEF 15 | STA 15 CP 532").costume_en,
      "", "Wooper CP mismatch costume not inferred");
    assert.strictEqual(_test.mergeOcrCropFields(base,
      [{ name: "nameLeft", text: "550¢ 烏波" }]).gender, "",
      "amount cent glyph not gender");
    // 任意 IV（不只 IV100）公式吻合也推聖誕帽：實測 log
    // Paldean Wooper IV47 CP355 LV24 XXL 裝扮被吃掉
    const iv47 = _test.extractPhotoFields(
      "烏波 47% LVL 24.0 ATK 5 | DEF 1 | STA 15 CP 355 超巨大！");
    assert.strictEqual(iv47.costume_en, "Santa Hat",
      "Wooper IV47 CP355 LV24 Santa Hat inference");
    assert.strictEqual(iv47.size, "XXL", "Wooper IV47 XXL kept");
    const iv47Merged = _test.mergePhotoFields(
      { species_en: "Wooper", form_en: "Paldean", cp: 355,
        level: 24, iv_percent: 47, iv: [5, 1, 15] },
      { species_en: "Wooper", form_en: "Paldean", cp: 355,
        level: 24, iv_percent: 47, size: "XXL" });
    assert.strictEqual(iv47Merged.costume_en, "Santa Hat",
      "merged Paldean Wooper IV47 CP355 LV24 XXL Santa Hat");
    assert.strictEqual(iv47Merged.form_en, "Paldean",
      "merged Wooper IV47 form Paldean");
    assert.strictEqual(iv47Merged.size, "XXL",
      "merged Wooper IV47 size XXL");
    // 只讀到百分比、形態已確定帕底亞：IV47 總和 21 有三圍
    // 公式 CP355 吻合也補；CP 對不上（400）不猜
    assert.strictEqual(_test.applyWooperSantaHatInference({
      species_en: "Wooper", form_en: "Paldean", costume_en: "",
      cp: 355, level: 24, iv_percent: 47, iv: null, size: "XXL",
    }).costume_en, "Santa Hat",
      "Paldean Wooper IV47%-only CP355 LV24 Santa Hat");
    assert.strictEqual(_test.applyWooperSantaHatInference({
      species_en: "Wooper", form_en: "Paldean", costume_en: "",
      cp: 400, level: 24, iv_percent: 47, iv: null, size: "XXL",
    }).costume_en, "", "Wooper IV47 CP mismatch costume not inferred");
    assert.strictEqual(_test.extractPhotoFields(
      "烏波 47% LVL 24.0 ATK 5 | DEF 1 | STA 15 CP 400 超巨大！")
      .costume_en, "",
      "Wooper IV47 triple CP mismatch costume not inferred");
    // 實測 log：視覺模型 Paldean Wooper LV29 IV15/15/15 回
    // cp:0、costume 空、gender:"female"、weather:false——
    // cp <= 0 是缺失不是 CP 0，公式 CP531＋聖誕帽要補回來
    const cp0Raw = {
      species_en: "Wooper", form_en: "Paldean", costume_en: "",
      gender: "female", weather: false, cp: 0, level: 29,
      iv: [15, 15, 15], iv_percent: 100, pvp: [],
    };
    assert.strictEqual(_test.validPhotoCp(0), null, "cp0 missing");
    assert.strictEqual(_test.validPhotoCp(-1), null, "cp-1 missing");
    assert.strictEqual(_test.validPhotoCp("0"), null, "cp\"0\" missing");
    assert.strictEqual(_test.validPhotoCp(531), 531, "cp531 kept");
    const cp0Norm = _test.normalizePhotoFields(cp0Raw);
    assert.strictEqual(cp0Norm.cp, null, "normalize cp0 -> null");
    assert.strictEqual(cp0Norm.gender, "♀", "female -> ♀");
    assert.strictEqual(cp0Norm.weather, "", "weather false -> empty");
    assert.strictEqual(cp0Norm.form_en, "Paldean", "cp0 form Paldean");
    const cp0Inferred = _test.applyWooperSantaHatInference(
      { ...cp0Raw });
    assert.strictEqual(cp0Inferred.costume_en, "Santa Hat",
      "cp0 Paldean Wooper Santa Hat inference");
    assert.strictEqual(cp0Inferred.cp, 531,
      "cp0 formula CP531 backfilled");
    const cp0Report = _test.synthesizePhotoReport(cp0Raw);
    assert.ok(cp0Report.startsWith("Paldean Wooper (Santa Hat)\n") &&
      cp0Report.includes("CP 531") &&
      cp0Report.includes("Level 29") &&
      cp0Report.includes("♀") &&
      !cp0Report.includes("CP 0") &&
      !/[☀☔⛅☁🪁⛄🌫]/.test(cp0Report),
      "cp0 Wooper report Santa/CP531/female/no weather: " + cp0Report);
    assert.strictEqual(_test.photoFieldsIncomplete(cp0Raw), false,
      "cp0 formula-fillable not incomplete");
    // cp0 不能擋第二張補 CP，也不能跟真 CP 衝突拆成兩筆
    const cp0Merged = _test.mergePhotoFields(cp0Raw,
      { species_en: "Wooper", form_en: "Paldean", cp: 531,
        level: 29, iv: [15, 15, 15], size: "XXL" });
    assert.ok(cp0Merged && cp0Merged.cp === 531 &&
      cp0Merged.costume_en === "Santa Hat" &&
      cp0Merged.gender === "♀" && cp0Merged.size === "XXL",
      "cp0 merges with real CP531 second shot");
    // OCR 讀到 CP 00 同樣視為缺失，公式補 CP531＋聖誕帽
    const ocrCp0 = _test.extractPhotoFields(
      "帕底亞烏波 ♀ 100% LVL 29.0 ATK 15 | DEF 15 | STA 15 CP 00");
    assert.strictEqual(ocrCp0.cp, null, "OCR CP 00 -> null");
    assert.strictEqual(ocrCp0.costume_en, "Santa Hat",
      "OCR CP 00 Wooper Santa Hat inference");
    assert.ok(_test.synthesizePhotoReport(ocrCp0).includes("CP 531"),
      "OCR CP 00 formula CP531");
    // 形態未定＋cp0 不靠公式猜帕底亞／聖誕帽
    assert.strictEqual(_test.applyWooperSantaHatInference({
      species_en: "Wooper", form_en: "", costume_en: "", cp: 0,
      level: 29, iv: [15, 15, 15],
    }).costume_en, "", "cp0 form unknown costume not guessed");
    console.log("OCR cent gender + Wooper Paldean/Santa inference ✓");
  }

  // OCR 備援裝扮表：330 種物種:裝扮組合全表（由 KNOWN_COSTUMES
  // 解析，與視覺模型共用）；只有一種已知裝扮才推論，多種不猜
  {
    const table = _test.OCR_COSTUME_TABLE;
    let combos = 0;
    for (const list of table.values()) combos += list.length;
    assert.strictEqual(combos, 330,
      "OCR costume table holds all 330 combos, got " + combos);
    assert.ok(table.get("pikachu").includes("Straw Hat") &&
      table.get("pikachu").includes("Mimikyu Costume"),
      "Pikachu costumes after Clone semicolon not lost");
    assert.strictEqual(table.get("tangela")[0], "Holiday Wreath");
    assert.strictEqual(table.get("delibird")[0], "Bow");
    assert.strictEqual(table.get("paldean wooper")[0], "Santa Hat");
    // Winter Holiday 2026 四隻 + 冰伊布海底假日 + 皮卡丘漏項
    assert.strictEqual(table.get("tangrowth")[0], "Holiday Wreath");
    assert.strictEqual(table.get("clodsire")[0], "Santa Hat",
      "Clodsire red hat is Santa Hat, not Holiday/假日");
    assert.strictEqual(_test.inferOcrCostume("Clodsire", ""), "Santa Hat");
    assert.strictEqual(_test.normalizePhotoFields({
      species_en: "Clodsire", costume_en: "Holiday",
      cp: 100, level: 20, iv: [15, 15, 15],
    }).costume_en, "Santa Hat", "Clodsire Holiday normalized");
    assert.ok(table.get("glaceon").includes("Undersea Holiday") &&
      table.get("glaceon").includes("Holiday"),
      "Glaceon cape vs green cap are distinct costumes");
    for (const c of ["Libre", "Rock Star", "Pop Star", "PhD",
        "Kariyushi Shirt", "Purple Flower Shirt", "Blue Citrus Shirt",
        "Flying", "Flying 5th Anniversary", "Flying Green",
        "Flying Purple", "Flying Orange", "Flying Red",
        "Flying Okinawa"]) {
      assert.ok(table.get("pikachu").includes(c),
        "Pikachu costume catalog: " + c);
    }
    // 單一裝扮推論 / 多種不猜 / 形態不誤套
    assert.strictEqual(_test.inferOcrCostume("Nidorino", ""), "Party Hat");
    assert.strictEqual(_test.inferOcrCostume("Mewtwo", ""), "Armored");
    assert.strictEqual(_test.inferOcrCostume("Pumpkaboo", ""),
      "Spooky Festival");
    assert.strictEqual(_test.inferOcrCostume("Pikachu", ""), "",
      "Pikachu many costumes, not guessed");
    assert.strictEqual(_test.inferOcrCostume("Eevee", ""), "",
      "Eevee many costumes, not guessed");
    assert.strictEqual(_test.inferOcrCostume("Gengar", ""), "",
      "Gengar several costumes, not guessed");
    assert.strictEqual(_test.inferOcrCostume("Wooper", ""), "",
      "Wooper Fashionable vs Paldean Santa ambiguous, not guessed");
    assert.strictEqual(_test.inferOcrCostume("Wooper", "Paldean"),
      "Santa Hat");
    assert.strictEqual(_test.inferOcrCostume("Ponyta", ""), "",
      "Ponyta base vs Galarian costume ambiguous, not guessed");
    assert.strictEqual(_test.inferOcrCostume("Ponyta", "Galarian"),
      "GO Fest");
    assert.strictEqual(_test.inferOcrCostume("Zigzagoon", ""), "",
      "Galarian-only costume not applied to base form");
    assert.strictEqual(_test.inferOcrCostume("Vulpix", "Alolan"), "",
      "base costume not applied to regional form");
    assert.strictEqual(_test.inferOcrCostume("Chingling", ""), "",
      "species without known costume stays empty");
    // OCR 抽取實際套用（文字沒寫裝扮）
    for (const [zh, costume] of [
      ["尼多力諾", "Party Hat"], ["超夢", "Armored"],
      ["南瓜精", "Spooky Festival"], ["蔓藤怪", "Holiday Wreath"],
      ["信使鳥", "Bow"], ["皮卡丘", ""], ["伊布", ""],
      ["小火馬", ""], ["蛇紋熊", ""],
    ]) {
      assert.strictEqual(_test.extractPhotoFields(
        zh + " ♂ LVL 20 100% 15/15/15 CP 1000").costume_en, costume,
        "OCR costume inference " + zh + " -> " + (costume || "(none)"));
    }
    // 文字有寫裝扮時照文字，不被推論蓋掉
    assert.strictEqual(_test.extractPhotoFields(
      "尼多力諾（聖誕帽） ♂ LVL 20 100% 15/15/15 CP 1000").costume_en,
      "Santa Hat", "OCR costume text wins over inference");
    console.log("OCR costume catalog 330 inference ✓");
  }

  // 性別顏色判定：♂ 亮藍、♀ 粉紅（使用者參考圖實測男藍187/粉0、
  // 女藍0/粉338）；合成像素計數驗證，判不出 fallback OCR 文字
  {
    const px = (rgb, n) => Array.from({ length: n }, () => rgb).flat();
    const male = _test.countGenderColorPixels(
      [...px([107, 180, 212], 187), ...px([60, 88, 74], 500)], 3);
    assert.deepStrictEqual(male, { blue: 187, pink: 0 });
    assert.strictEqual(
      _test.genderFromColorCounts(male.blue, male.pink), "♂");
    const female = _test.countGenderColorPixels(
      [...px([224, 130, 214], 338), ...px([21, 37, 86], 500)], 3);
    assert.deepStrictEqual(female, { blue: 0, pink: 338 },
      "dark blue name-bar background not counted blue");
    assert.strictEqual(
      _test.genderFromColorCounts(female.blue, female.pink), "♀");
    // RGBA channels、太少/接近不判（fallback OCR）
    assert.deepStrictEqual(_test.countGenderColorPixels(
      [107, 180, 212, 255, 224, 130, 214, 255], 4),
      { blue: 1, pink: 1 });
    assert.strictEqual(_test.genderFromColorCounts(10, 0), "",
      "too few blue pixels, not guessed");
    assert.strictEqual(_test.genderFromColorCounts(100, 60), "",
      "blue/pink close, not guessed");
    assert.strictEqual(_test.genderFromColorCounts(0, 0), "");
    // 蛋蛋實例：短名符號偏右 x24-26.2%，新區粉154/藍0 → ♀
    assert.strictEqual(_test.genderFromColorCounts(0, 154, 10285), "♀",
      "Exeggcute female pink154 in widened region");
    assert.strictEqual(_test.genderFromColorCounts(285, 0, 10285), "♂");
    assert.strictEqual(_test.genderFromColorCounts(0, 798, 10285), "♀");
    // 特尺橫幅藍天污染佔比過高不判（實測藍1804-4494）
    assert.strictEqual(_test.genderFromColorCounts(1804, 0, 10285), "",
      "banner sky blue not male");
    assert.strictEqual(_test.genderFromColorCounts(4494, 0, 10285), "");
    // 信使鳥♂實例：log 藍301/粉616，粉全是 IV100% 紅字；
    // 紅字像素（r 高 b 低）不算粉，洋紅 ♀ 才算
    assert.deepStrictEqual(_test.countGenderColorPixels(
      [...px([107, 180, 212], 301), ...px([235, 90, 80], 616)], 3),
      { blue: 301, pink: 0 }, "IV red text not pink");
    assert.strictEqual(_test.genderFromColorCounts(296, 0, 9152), "♂",
      "Delibird male blue296 pink0 after magenta fix");
    assert.strictEqual(_test.genderFromColorCounts(0, 47, 9152), "♀",
      "Exeggcute female magenta pink47");
    assert.strictEqual(_test.genderFromColorCounts(0, 196, 9152), "♀",
      "Delibird female magenta pink196");
    // 採樣區 x14-28% y30.5-34.5%
    assert.deepStrictEqual(_test.genderColorRect(1000, 2000),
      { left: 140, top: 610, width: 140, height: 80 });
    assert.strictEqual(_test.genderColorRect(0, 0), null);
    console.log("OCR gender by color blue/pink ✓");
  }


  // 天氣加成圖示：白圓存在才加，圖騰顏色＋屬性一致性分類
  {
    // 合成 100x100：深色背景＋白圓＋圖騰色塊
    const synth = (glyphRgb, glyphN) => {
      const W = 100, H = 100, data = new Array(W * H * 3).fill(40);
      const put = (x, y, rgb) => {
        const i = (y * W + x) * 3;
        data[i] = rgb[0]; data[i + 1] = rgb[1]; data[i + 2] = rgb[2];
      };
      for (let y = 20; y < 80; y++) {
        for (let x = 20; x < 80; x++) put(x, y, [235, 235, 235]);
      }
      let n = 0;
      for (let y = 35; y < 65 && n < glyphN; y++) {
        for (let x = 35; x < 65 && n < glyphN; x++, n++) put(x, y, glyphRgb);
      }
      return _test.analyzeWeatherIconPixels(data, 3, W, H);
    };
    // 信使鳥（冰/飛行→雪/起風）青綠圖騰＝起風
    const windy = synth([60, 170, 165], 500);
    assert.strictEqual(windy.present, true);
    assert.strictEqual(_test.weatherFromIconStats(windy,
      { species_en: "Delibird" }), "windy");
    // 淺藍圖騰＝雪
    const snow = synth([170, 210, 240], 500);
    assert.strictEqual(_test.weatherFromIconStats(snow,
      { species_en: "Delibird" }), "snow");
    // 黃圖騰＋蔓藤怪（草→晴單候選）＝晴
    const sunny = synth([250, 200, 60], 500);
    assert.strictEqual(_test.weatherFromIconStats(sunny,
      { species_en: "Tangela" }), "sunny");
    // 深藍圖騰＋鯉魚王（水→雨）＝雨；屬性不一致不硬套
    const rainy = synth([40, 90, 220], 500);
    assert.strictEqual(_test.weatherFromIconStats(rainy,
      { species_en: "Magikarp" }), "rainy");
    // 無白圓（烏波雨天背景）＝無加成不加
    const none = _test.analyzeWeatherIconPixels(
      new Array(100 * 100 * 3).fill(70), 3, 100, 100);
    assert.strictEqual(none.present, false);
    assert.strictEqual(_test.weatherFromIconStats(none,
      { species_en: "Wooper", form_en: "Paldean" }), "");
    // 帕底亞烏波毒/地面→陰/晴，非一般烏波的雨/晴
    assert.deepStrictEqual(_test.speciesWeatherCandidates(
      { species_en: "Wooper", form_en: "Paldean" }).sort(),
      ["cloudy", "sunny"]);
    assert.deepStrictEqual(_test.speciesWeatherCandidates(
      { species_en: "Delibird" }).sort(), ["snow", "windy"]);
    // 圖示存在但圖騰無色、雙候選分不出不猜
    const blank = synth([235, 235, 235], 500);
    assert.strictEqual(_test.weatherFromIconStats(blank,
      { species_en: "Delibird" }), "");
    // 實測 log 統計（2026-12-22 LINE）：信使鳥起風
    // present=true light=.245 teal=.072 yellow=0 blue=.024
    // grey=.023，淺青高光 pale≈.087 曾灌雪分反壓起風判不出
    assert.strictEqual(_test.weatherFromIconStats(
      { present: true, light: 0.245, teal: 0.072, yellow: 0,
        deepBlue: 0.024, paleBlue: 0.087, grey: 0.023, greyBands: 6 },
      { species_en: "Delibird" }), "windy",
      "Delibird exact log stats teal .072 = windy");
    // 烏波陰天實測統計（最新截圖量測）：grey .069 bands 3
    assert.strictEqual(_test.weatherFromIconStats(
      { present: true, light: 0.207, teal: 0, yellow: 0,
        deepBlue: 0, paleBlue: 0, grey: 0.069, greyBands: 3 },
      { species_en: "Wooper", form_en: "Paldean" }), "cloudy",
      "Paldean Wooper exact grey stats = cloudy");
    // 前二太接近仍不猜（teal .025 vs 雪分 .05-.025=.025）
    assert.strictEqual(_test.weatherFromIconStats(
      { present: true, light: 0.2, teal: 0.025, yellow: 0,
        deepBlue: 0, paleBlue: 0.05, grey: 0, greyBands: 0 },
      { species_en: "Delibird" }), "");
    // 烏波陰天像素情境：綠草背景＋天空亮雲雜訊＋偏低白圓＋
    // 綠灰色雲圖騰（86,108,96），灰色不能被 teal 吃掉、
    // 背景亮像素不能撐大 bbox
    {
      const W = 100, H = 160, data = new Array(W * H * 3);
      const put = (x, y, rgb) => {
        const i = (y * W + x) * 3;
        data[i] = rgb[0]; data[i + 1] = rgb[1]; data[i + 2] = rgb[2];
      };
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) put(x, y, [95, 164, 97]);
      }
      for (let y = 5; y < 15; y++) {
        for (let x = 5; x < 45; x++) put(x, y, [230, 235, 230]);
      }
      for (let y = 70; y < 130; y++) {
        for (let x = 20; x < 80; x++) put(x, y, [210, 228, 205]);
      }
      for (let y = 92; y < 112; y++) {
        for (let x = 35; x < 65; x++) put(x, y, [86, 108, 96]);
      }
      const cloudy = _test.analyzeWeatherIconPixels(data, 3, W, H);
      assert.strictEqual(cloudy.present, true);
      assert.ok(cloudy.grey > 0.05, "grey glyph kept: " + cloudy.grey);
      assert.strictEqual(_test.weatherFromIconStats(cloudy,
        { species_en: "Wooper", form_en: "Paldean" }), "cloudy");
    }
    assert.deepStrictEqual(_test.weatherIconRect(1000, 2000),
      { left: 600, top: 500, width: 181, height: 200 });
    assert.strictEqual(_test.weatherIconRect(0, 0), null);
    console.log("OCR weather boost icon present/classify ✓");
  }

  // 主怪不能是 PvP 進化列（2026-12-23 小炭仔實測：♀ LV33
  // CP550 IV100，PvP 小炭仔 GL#1 UL#1／大炭車 GL#2632 UL#1／
  // 巨炭山 UL#994，LINE 把大炭車當主怪、CP 公式改成 1361）
  {
    const pvpRows = [
      { species_en: "Rolycoly", league: "GL", rank: 1 },
      { species_en: "Rolycoly", league: "UL", rank: 1 },
      { species_en: "Carkol", league: "GL", rank: 2632 },
      { species_en: "Carkol", league: "UL", rank: 1 },
      { species_en: "Coalossal", league: "UL", rank: 994 },
    ];
    // OCR 全文：主怪小炭仔、CP550 公式吻合
    const ocr = _test.extractPhotoFields(
      "小炭仔\n100% LVL 33.0\nATK 15 | DEF 15 | STA 15\n" +
      "小炭仔: GL#1 UL#1\n大炭車: GL#2632 UL#1\n巨炭山: UL#994\n" +
      "♀ 小炭仔 LVL33 CP 550\nIV100% 15/15/15");
    assert.strictEqual(ocr.species_en, "Rolycoly", "ocr main Rolycoly");
    assert.strictEqual(ocr.cp, 550);
    assert.strictEqual(ocr.level, 33);
    assert.strictEqual(ocr.gender, "♀");
    // 視覺模型把進化列大炭車／巨炭山當主怪：CP 公式＋列序換回
    for (const wrong of ["Carkol", "Coalossal"]) {
      const fixed = _test.normalizePhotoFields({
        species_en: wrong, gender: "♀", weather: "partly",
        cp: 550, level: 33, iv_percent: 100, iv: [15, 15, 15],
        pvp: pvpRows,
      });
      assert.strictEqual(fixed.species_en, "Rolycoly",
        "evolution row " + wrong + " corrected to Rolycoly");
      const report = _test.synthesizePhotoReport(fixed);
      assert.ok(report.startsWith("Rolycoly"), "head Rolycoly: " + report);
      assert.ok(report.includes("CP 550"), "CP550 kept: " + report);
      assert.ok(!report.includes("1361") && !report.includes("2117"),
        "CP not formula-corrupted: " + report);
      assert.ok(report.includes("GL#1") &&
        report.includes("UL#1 as Carkol"),
        "pvp rows remapped: " + report);
    }
    // CP 被蓋住（null）也靠 PvP 列序換回，公式補 CP550
    const covered = _test.synthesizePhotoReport({
      species_en: "Carkol", gender: "♀", cp: null, level: 33,
      iv_percent: 100, iv: [15, 15, 15], pvp: pvpRows,
    });
    assert.ok(covered.startsWith("Rolycoly") &&
      covered.includes("CP 550"), "covered CP row-order fix: " + covered);
    // PvP 列序被模型打亂但 CP 公式證明主怪正確：不換
    const scrambled = _test.normalizePhotoFields({
      species_en: "Rolycoly", gender: "♀", cp: 550, level: 33,
      iv_percent: 100, iv: [15, 15, 15],
      pvp: [pvpRows[3], pvpRows[0], pvpRows[4]],
    });
    assert.strictEqual(scrambled.species_en, "Rolycoly",
      "CP evidence protects true main");
    // 真大炭車（CP1361 公式吻合）不誤換
    const trueCarkol = _test.synthesizePhotoReport({
      species_en: "Carkol", gender: "♀", cp: 1361, level: 33,
      iv_percent: 100, iv: [15, 15, 15],
      pvp: [pvpRows[2], pvpRows[3], pvpRows[4]],
    });
    assert.ok(trueCarkol.startsWith("Carkol") &&
      trueCarkol.includes("CP 1361"), "true Carkol kept: " + trueCarkol);
    // OCR 只讀到進化列＋CP550：不認大炭車，留給裁切／合併
    const labelOnly = _test.extractPhotoFields(
      "大炭車: GL#2632 UL#1\n巨炭山: UL#994\nCP 550 LVL33 100%");
    assert.strictEqual(labelOnly.species_en, "",
      "evolution labels only, CP mismatch, no main");
    // 同類：土王／巨蔓藤當主怪也要換回烏波／蔓藤怪
    const wooperFixed = _test.normalizePhotoFields({
      species_en: "Clodsire", costume_en: "Santa Hat", gender: "♂",
      cp: 531, level: 29, iv_percent: 100, iv: [15, 15, 15],
      pvp: [{ species_en: "Wooper", league: "GL", rank: 1 },
            { species_en: "Wooper", league: "UL", rank: 1 },
            { species_en: "Clodsire", league: "UL", rank: 1 }],
    });
    assert.strictEqual(wooperFixed.species_en, "Wooper");
    assert.strictEqual(wooperFixed.form_en, "Paldean");
    assert.strictEqual(wooperFixed.costume_en, "Santa Hat");
    const tangelaFixed = _test.normalizePhotoFields({
      species_en: "Tangrowth", costume_en: "Holiday Wreath",
      gender: "♂", cp: 1278, level: 20,
      iv_percent: 100, iv: [15, 15, 15],
      pvp: [{ species_en: "Tangela", league: "UL", rank: 8 },
            { species_en: "Tangrowth", league: "UL", rank: 3059 }],
    });
    assert.strictEqual(tangelaFixed.species_en, "Tangela");
    console.log("main species never PvP evolution row " +
      "(Rolycoly CP550) ✓");
  }

  // 進化家族全圖鑑（2026-12-23 使用者要求看圖鑑記憶進去 LINE，
  // 常把進化前後搞混）：#0001-#1025 進化前一階表＋家族推導，
  // PvP 標籤沒讀全時 CP 公式在家族直系內唯一吻合換回主怪。
  {
    assert.strictEqual(_test.EVOLUTION_PARENT_BY_DEX.length, 1025,
      "evolution table covers all dex");
    assert.deepStrictEqual(_test.evolutionFamily("Carkol").family,
      ["Rolycoly", "Carkol", "Coalossal"], "Rolycoly family");
    assert.strictEqual(_test.evolutionFamily("Tangrowth").parentName,
      "Tangela", "Tangrowth parent");
    assert.strictEqual(_test.evolutionFamily("Clodsire").parentName,
      "Wooper", "Clodsire parent Wooper");
    assert.strictEqual(_test.evolutionFamily("Eevee").children.length, 8,
      "Eevee 8 evolutions");
    assert.ok(_test.isEvolutionRelative(837, 839), "Rolycoly~Coalossal");
    assert.ok(!_test.isEvolutionRelative(134, 135),
      "Vaporeon/Jolteon siblings not direct");
    assert.ok(_test.VISION_PROMPT.includes("畫面中央被抓的") &&
      _test.VISION_PROMPT.includes("不要用進化型名稱"),
      "vision prompt main is caught one");
    assert.ok(_test.VISION_PROMPT.length < 12300, "prompt length");
    // 無 PvP 標籤、主怪誤認進化型：家族＋CP 公式換回
    const noLabels = _test.normalizePhotoFields({
      species_en: "Carkol", gender: "♀", cp: 550, level: 33,
      iv_percent: 100, iv: [15, 15, 15], pvp: [],
    });
    assert.strictEqual(noLabels.species_en, "Rolycoly",
      "family CP cross-check Carkol->Rolycoly");
    const tang = _test.normalizePhotoFields({
      species_en: "Tangrowth", costume_en: "Holiday Wreath",
      gender: "♂", cp: 1278, level: 20,
      iv_percent: 100, iv: [15, 15, 15], pvp: [],
    });
    assert.strictEqual(tang.species_en, "Tangela",
      "family CP cross-check Tangrowth->Tangela");
    // 真進化型 CP 公式吻合不誤換
    const realCarkol = _test.normalizePhotoFields({
      species_en: "Carkol", gender: "♀", cp: 1361, level: 33,
      iv_percent: 100, iv: [15, 15, 15], pvp: [],
    });
    assert.strictEqual(realCarkol.species_en, "Carkol",
      "real Carkol stays");
    // CP 誤讀（球數 601）家族無吻合：主怪不換，公式校正 CP
    const ball = _test.normalizePhotoFields({
      species_en: "Tangela", gender: "♂", cp: 601, level: 8,
      iv_percent: 100, iv: [15, 15, 15], pvp: [],
    });
    assert.strictEqual(ball.species_en, "Tangela", "ball CP no swap");
    // 兩張合併一邊進化前一邊進化後（無 PvP 標籤）：家族合併一筆
    const merged = _test.mergePhotoFields(
      { species_en: "Rolycoly", gender: "♀", cp: 550, level: 33,
        iv_percent: 100, iv: [15, 15, 15], size: "XXL", pvp: [] },
      { species_en: "Carkol", gender: "", cp: null, level: 33,
        iv_percent: 100, iv: [15, 15, 15], pvp: [] });
    assert.ok(merged && merged.species_en === "Rolycoly" &&
      merged.size === "XXL" && merged.gender === "♀",
      "family merge one output Rolycoly");
    console.log("evolution family all-dex + CP cross-check ✓");
  }

  // 嘟嘟 IV67 捏造三圍＋CP 漏讀（2026-12-31）：視覺只看到
  // 67% 卻拆成 15/9/6、CP 沒讀到。prompt 明示 Pokemod 覆蓋層
  // 逐行照抄、只見百分比 iv=null；確定性交叉核對丟捏造三圍
  // 保真 CP、共識三圍不一致丟三圍、OCR 真三圍蓋過捏造三圍。
  {
    for (const word of ["Pokemod 覆蓋層在畫面上方",
                        "67% LVL 35.0",
                        "ATK 15 | DEF 9 | STA 6",
                        "絕不把 67% 拆成總和相同的三圍",
                        "cp 抄寶可夢上方 CP 弧",
                        "絕不猜 CP／等級／三圍"]) {
      assert.ok(_test.VISION_PROMPT.includes(word),
        "vision prompt Pokemod overlay: " + word);
    }
    // 真 CP1020 LV35＋捏造 15/9/6（公式 1040）：丟三圍保 CP，
    // 不能用捏造三圍公式把 CP 改成 1040
    const invented = _test.synthesizePhotoReport({
      species_en: "Doduo", gender: "♀", iv_percent: 67,
      iv: [15, 9, 6], cp: 1020, level: 35, pvp: [],
    });
    assert.ok(invented.includes("IV67") &&
      !invented.includes("A15/D9/S6") &&
      invented.includes("CP 1020") &&
      !invented.includes("1040") &&
      invented.includes("Level 35"),
      "Doduo invented split dropped, real CP kept: " + invented);
    const inventedParsed = await _test.parseSpawnText(
      invented, Date.now(), "");
    assert.ok(inventedParsed.texts[0].includes("#0084 嘟嘟") &&
      inventedParsed.texts[0].includes("𝑰𝑽 67%") &&
      !inventedParsed.texts[0].includes("𝑨15") &&
      inventedParsed.texts[0].includes("𝑪𝑷 1020"),
      "Doduo output IV67% no split CP1020: " +
        inventedParsed.texts[0]);
    // 同總和唯一一組吻合 CP1018：救回真三圍 0/15/15
    assert.deepStrictEqual(_test.normalizePhotoFields({
      species_en: "Doduo", gender: "♀", iv_percent: 67,
      iv: [15, 9, 6], cp: 1018, level: 35, pvp: [],
    }).iv, [0, 15, 15], "unique split recovered from CP+level");
    // 只剩百分比＋CP＋等級：多組吻合不猜三圍，CP 照出不漏
    const pctOnly = _test.synthesizePhotoReport({
      species_en: "Doduo", gender: "♀", iv_percent: 67, iv: null,
      cp: 1020, level: 35, pvp: [],
    });
    assert.ok(pctOnly.includes("IV67") &&
      pctOnly.includes("CP 1020"),
      "percent-only Doduo keeps CP: " + pctOnly);
    // 三圍總和與百分比對不上：丟三圍保百分比
    assert.strictEqual(_test.normalizePhotoFields({
      species_en: "Doduo", iv_percent: 67, iv: [15, 15, 15],
      cp: null, level: null, pvp: [],
    }).iv, null, "split/percent mismatch drops split");
    // IV100 球數 CP601 誤讀既有行為不變：保三圍公式校正 CP
    assert.ok(_test.synthesizePhotoReport({
      species_en: "Tangela", cp: 601, level: 8,
      iv_percent: 100, iv: [15, 15, 15], pvp: [],
    }).includes("CP 504"), "IV100 ball CP still formula-corrected");
    // 共識三圍不一致：丟三圍保百分比（不挑捏造那台）
    const disagree = _test.consensusVisionFields([
      { species_en: "Doduo", gender: "♀", iv_percent: 67,
        iv: [15, 9, 6], cp: null, level: 35, pvp: [] },
      { species_en: "Doduo", gender: "♀", iv_percent: 67,
        iv: [10, 10, 10], cp: null, level: 35, pvp: [] },
    ]);
    assert.ok(disagree.iv === null && disagree.iv_percent === 67,
      "consensus split disagreement drops split");
    // 共識一致真三圍＋公式吻合：保留
    const agree = _test.consensusVisionFields([
      { species_en: "Doduo", gender: "♀", iv_percent: 67,
        iv: [1, 15, 14], cp: 1020, level: 35, pvp: [] },
      { species_en: "Doduo", gender: "♀", iv_percent: 67,
        iv: [1, 15, 14], cp: 1020, level: 35, pvp: [] },
    ]);
    assert.deepStrictEqual(agree.iv, [1, 15, 14],
      "consensus agreed split kept");
    // CP 沒讀到＋非極端三圍：要 OCR 補欄核對；IV100 不用
    assert.strictEqual(_test.ocrFillNeeded({
      species_en: "Doduo", gender: "♀", iv_percent: 67,
      iv: [15, 9, 6], cp: null, level: 35,
      pvp: [{ league: "GL", rank: 1, species_en: "Doduo" }],
    }), true, "uncorroborated split needs OCR fill");
    assert.strictEqual(_test.ocrFillNeeded({
      species_en: "Tangela", gender: "♂", iv_percent: 100,
      iv: [15, 15, 15], cp: null, level: 8,
      pvp: [{ league: "GL", rank: 1, species_en: "Tangela" }],
    }), false, "IV100 banner CP formula trusted, no OCR fill");
    // OCR 覆蓋層變體：單字母標籤、分隔三圍、C P、IV67 無 %
    for (const [text, iv, cp] of [
      ["嘟嘟\n67% LVL 35.0\nA 1 D 15 S 14\nCP 1020",
       [1, 15, 14], 1020],
      ["嘟嘟 67% LVL35 1 | 15 | 14 C P 1020", [1, 15, 14], 1020],
      ["嘟嘟 IV67 LVL35 CP1020", null, 1020],
      ["嘟嘟\n67% LVL 35.0\nATK 1 | DEF 15 | STA 14\n" +
       "嘟嘟: GL#1234 UL#5678\n嘟嘟利: GL#999 UL#888\nCP 1020",
       [1, 15, 14], 1020],
    ]) {
      const f = _test.extractPhotoFields(text);
      assert.strictEqual(f.species_en, "Doduo",
        "Doduo OCR species: " + text);
      assert.strictEqual(f.level, 35, "Doduo OCR level: " + text);
      assert.strictEqual(f.iv_percent, 67,
        "Doduo OCR percent: " + text);
      assert.deepStrictEqual(f.iv, iv, "Doduo OCR iv: " + text);
      assert.strictEqual(f.cp, cp, "Doduo OCR CP: " + text);
    }
    // OCR 真三圍（1/15/14，公式 CP1020）蓋過視覺捏造 15/9/6，
    // CP／等級一併補齊
    const ocrWins = _test.fillMissingFromOcrFields(
      { species_en: "Doduo", gender: "♀", iv_percent: 67,
        iv: [15, 9, 6], cp: null, level: null, pvp: [] },
      _test.extractPhotoFields(
        "嘟嘟\n67% LVL 35.0\nATK 1 | DEF 15 | STA 14\nCP 1020"));
    assert.deepStrictEqual(ocrWins.iv, [1, 15, 14],
      "OCR real split wins over invented vision split");
    assert.ok(ocrWins.cp === 1020 && ocrWins.level === 35,
      "OCR fills Doduo CP+level");
    // 兩張三圍衝突同總和：公式吻合邊留、合併一筆不拆兩筆
    const mergedIv = _test.mergePhotoFields(
      { species_en: "Doduo", gender: "♀", iv_percent: 67,
        iv: [15, 9, 6], cp: null, level: 35, pvp: [] },
      { species_en: "Doduo", gender: "♀", iv_percent: 67,
        iv: [1, 15, 14], cp: 1020, level: 35, pvp: [] });
    assert.ok(mergedIv && mergedIv.cp === 1020,
      "merge iv conflict one output");
    assert.deepStrictEqual(mergedIv.iv, [1, 15, 14],
      "merge keeps formula-matching split");
    console.log("Doduo IV67 invented split + CP missing fixed ✓");
  }

  // 全部範例圖回歸（2026-12-22 使用者 23 張截圖、17 張不重複
  // ＋2026-12-23 小炭仔 1 張＋信使鳥雪天 2 張，共 20 張逐張量測）：性別顏色
  // （連通元件過濾後 blue/pink）＋天氣圖示統計（present/teal/
  // pale/grey/bands/圖騰形狀）一起鎖住，修一個不能壞另一個。
  // banner=特尺橫幅圖，性別未顯示不套顏色。
  {
    const TOTAL = 122 * 76;
    // [species, form, blue, pink, banner, weatherStats, gender, weather]
    const rows = [
      ["Wooper", "Paldean", 110, 0, false,
        { present: true, teal: 0.008, paleBlue: 0, grey: 0.091,
          greyBands: 4, glyphW: 1.491, glyphH: 1.236, glyphRing: 0.314 },
        "♂", "sunny"],
      ["Wooper", "Paldean", 181, 0, false,
        { present: true, teal: 0, paleBlue: 0, grey: 0.076,
          greyBands: 3, glyphW: 1.123, glyphH: 0.737, glyphRing: 0.146 },
        "♂", "cloudy"],
      ["Wooper", "Paldean", 86, 0, false,
        { present: true, teal: 0.006, paleBlue: 0, grey: 0.1,
          greyBands: 4, glyphW: 1.296, glyphH: 1.444, glyphRing: 0.341 },
        "♂", "sunny"],
      ["Tangela", "", 383, 0, false, { present: false }, "♂", ""],
      ["Delibird", "", 352, 0, false,
        { present: true, teal: 0.063, paleBlue: 0.057, grey: 0.019,
          greyBands: 3, glyphW: 0.852, glyphH: 1.296, glyphRing: 0.214 },
        "♂", "windy"],
      ["Wooper", "Paldean", 0, 36, false,
        { present: true, teal: 0.01, paleBlue: 0, grey: 0.101,
          greyBands: 4, glyphW: 1.519, glyphH: 1.222, glyphRing: 0.361 },
        "♀", "sunny"],
      ["Wooper", "Paldean", 0, 0, true, { present: false }, "", ""],
      ["Tangela", "", 20, 0, true, { present: false }, "", ""],
      ["Delibird", "", 0, 0, true, { present: false }, "", ""],
      ["Delibird", "", 0, 196, false,
        { present: true, teal: 0.049, paleBlue: 0.053, grey: 0.038,
          greyBands: 4, glyphW: 0.828, glyphH: 1.276, glyphRing: 0.153 },
        "♀", "windy"],
      // 蔓藤怪♂名稱列偏低、採樣區上半藍天 1406 貼邊元件被
      // 過濾後符號 blue 398，不再被佔比守衛擋掉
      ["Tangela", "", 398, 0, false, { present: false }, "♂", ""],
      // 蔓藤怪橫幅圖 blue 232 是背景，靠 banner 守衛不套性別
      ["Tangela", "", 232, 0, true, { present: false }, "", ""],
      ["Wooper", "Paldean", 285, 0, false, { present: false }, "♂", ""],
      ["Wooper", "Paldean", 0, 0, true, { present: false }, "", ""],
      ["Wooper", "Paldean", 232, 0, false,
        { present: true, teal: 0, paleBlue: 0, grey: 0.069,
          greyBands: 3, glyphW: 1.069, glyphH: 0.69, glyphRing: 0.141 },
        "♂", "cloudy"],
      ["Exeggcute", "", 0, 47, false, { present: false }, "♀", ""],
      ["Delibird", "", 296, 0, false,
        { present: true, teal: 0.038, paleBlue: 0.027, grey: 0.051,
          greyBands: 4, glyphW: 0.821, glyphH: 1.25, glyphRing: 0.169 },
        "♂", "windy"],
      // 2026-12-23 小炭仔♀ LV33 CP550：pink 27、多雲圖示
      // （岩石屬性多雲加成）、無特尺橫幅
      ["Rolycoly", "", 0, 27, false,
        { present: true, teal: 0.003, paleBlue: 0, grey: 0.091,
          greyBands: 4, glyphW: 1.569, glyphH: 1.216, glyphRing: 0.525 },
        "♀", "partly"],
      // 2026-12-23 信使鳥♀ LV29 CP906 雪天雪人圖示＋超巨大
      // 橫幅兩張：雪人 glyphW 1.0/glyphH 1.43/ring .39，
      // 曾誤判起風；橫幅張無圖示、性別不套
      ["Delibird", "", 0, 153, false,
        { present: true, teal: 0.051, paleBlue: 0.058, grey: 0.04,
          greyBands: 4, glyphW: 1.0, glyphH: 1.429, glyphRing: 0.394 },
        "♀", "snow"],
      ["Delibird", "", 0, 0, true, { present: false }, "", ""],
    ];
    rows.forEach(([species, form, blue, pink, banner, stats,
                   gender, weather], i) => {
      const g = banner ? "" :
        _test.genderFromColorCounts(blue, pink, TOTAL);
      assert.strictEqual(g, gender, "regression gender row " + i);
      assert.strictEqual(_test.weatherFromIconStats(stats,
        { species_en: species, form_en: form }), weather,
        "regression weather row " + i);
    });
    // 夜間天氣（2026-12-28 烏波夜間晴天誤判陰天）：夜晴彎月
    // ＋星星實測 stats 判 sunny 不是 cloudy；夜多雲雲＋小彎月
    // （官方圖示合成量測）判 partly；陰天扁雲仍 cloudy。
    // 強形狀像素糾正視覺互斥誤判。
    {
      const moonClear = { present: true, grey: 0.096, greyBands: 4,
        glyphW: 1.103, glyphH: 1.0, glyphRing: 0.104,
        glyphTopSpan: 0.576, glyphTopX: 0.346, glyphBottomSpan: 0.697 };
      // 2026-12-28 幸福蛋夜多雲實測：雲＋右上小彎月，高寬比
      // .84 與夜晴重疊、上 span .27/中心 x .58、下 span .91；
      // 舊裁切 x0=.68 切白圓 grey=0、舊形狀判 moon-clear/陰天
      const partlyNight = { present: true, grey: 0.085, greyBands: 4,
        glyphW: 1.103, glyphH: 0.931, glyphRing: 0.189,
        glyphTopSpan: 0.273, glyphTopX: 0.581, glyphBottomSpan: 0.909 };
      const flatCloud = { present: true, grey: 0.069, greyBands: 3,
        glyphW: 1.069, glyphH: 0.69, glyphRing: 0.141 };
      assert.strictEqual(_test.weatherShapeKind(moonClear), "moon-clear");
      assert.strictEqual(_test.weatherFromIconStats(moonClear,
        { species_en: "Wooper", form_en: "Paldean" }), "sunny",
        "night clear moon+stars is sunny not cloudy");
      assert.strictEqual(_test.weatherShapeKind(partlyNight),
        "cloud-partly");
      assert.strictEqual(_test.weatherFromIconStats(partlyNight,
        { species_en: "Nihilego" }), "partly",
        "night partly cloud+moon is partly");
      assert.strictEqual(_test.weatherFromIconStats(partlyNight,
        { species_en: "Blissey" }), "partly",
        "Blissey night partly is partly not cloudy");
      assert.strictEqual(_test.weatherFromIconStats(flatCloud,
        { species_en: "Nihilego" }), "cloudy",
        "cloud only is cloudy");
      assert.strictEqual(_test.applyPixelFill(
        { species_en: "Wooper", form_en: "Paldean", weather: "cloudy" },
        { weatherStats: moonClear }).weather, "sunny",
        "pixel moon corrects vision cloudy");
      assert.strictEqual(_test.applyPixelFill(
        { species_en: "Nihilego", weather: "cloudy" },
        { weatherStats: partlyNight }).weather, "partly",
        "pixel partly-night corrects vision cloudy");
      assert.strictEqual(_test.applyPixelFill(
        { species_en: "Blissey", weather: "cloudy" },
        { weatherStats: partlyNight }).weather, "partly",
        "pixel Blissey partly-night corrects vision cloudy");
      assert.strictEqual(_test.applyPixelFill(
        { species_en: "Wooper", form_en: "Paldean", weather: "sunny" },
        { weatherStats: flatCloud }).weather, "cloudy",
        "pixel flat cloud corrects vision sunny");
      assert.ok(_test.VISION_PROMPT.includes("彎月＋星星") &&
        _test.VISION_PROMPT.includes("夜晴") &&
        _test.VISION_PROMPT.includes("雲朵右上方有小彎月") &&
        _test.VISION_PROMPT.includes("不是cloudy") &&
        _test.VISION_PROMPT.includes("只有一朵雲"),
        "vision prompt night weather mapping");
    }
    // 連通元件過濾合成：貼邊藍天大片＋區內符號小塊
    {
      const W = 122, H = 76, data = new Array(W * H * 3).fill(60);
      const put = (x, y, rgb) => {
        const i = (y * W + x) * 3;
        data[i] = rgb[0]; data[i + 1] = rgb[1]; data[i + 2] = rgb[2];
      };
      for (let y = 0; y < 19; y++) {
        for (let x = 0; x < W; x++) put(x, y, [107, 180, 212]);
      }
      for (let y = 46; y < 66; y++) {
        for (let x = 80; x < 100; x++) put(x, y, [107, 180, 212]);
      }
      const kept = _test.analyzeGenderColorPixels(data, 3, W, H);
      assert.deepStrictEqual(kept, { blue: 400, pink: 0 },
        "sky edge component filtered, symbol kept");
      assert.strictEqual(
        _test.genderFromColorCounts(kept.blue, kept.pink, W * H), "♂");
    }
    // 性別＋天氣＋裝扮＋XXL 一起（兩張截圖合併一筆）
    const wooper = _test.synthesizePhotoReport(_test.mergePhotoFields(
      _test.extractPhotoFields(
        "烏波 100% LVL 29.0 ATK 15 | DEF 15 | STA 15 " +
        "烏波: GL#1 UL#1 土王: UL#1 超巨大！"),
      { ..._test.extractPhotoFields(
          "♂ 烏波 LVL29 IV100% 15/15/15 CP 531"), weather: "sunny" }));
    for (const part of ["Paldean Wooper (Santa Hat)", "♂ ☀️",
                        "Size: XXL", "GL#1", "UL#1 as Clodsire"]) {
      assert.ok(wooper.includes(part), "wooper combined: " + part);
    }
    const delibird = _test.synthesizePhotoReport(_test.mergePhotoFields(
      _test.extractPhotoFields(
        "信使鳥 100% LVL 11.0 ATK 15 | DEF 15 | STA 15 超巨大！"),
      { ..._test.extractPhotoFields(
          "♀ 信使鳥 LVL11 IV100% 15/15/15 CP 344"), weather: "windy" }));
    for (const part of ["Delibird (Bow)", "♀ 🪁", "Size: XXL"]) {
      assert.ok(delibird.includes(part), "delibird combined: " + part);
    }
    const tangela = _test.synthesizePhotoReport(_test.mergePhotoFields(
      _test.extractPhotoFields(
        "蔓藤怪 100% LVL 20.0 ATK 15 | DEF 15 | STA 15 超巨大！"),
      _test.extractPhotoFields("♂ 蔓藤怪 LVL20 IV100% 15/15/15 CP 1278")));
    for (const part of ["Tangela (Holiday Wreath)", "♂", "Size: XXL"]) {
      assert.ok(tangela.includes(part), "tangela combined: " + part);
    }
    assert.ok(!/[☀️☔️⛅☁️🪁⛄️🌫️]/u.test(tangela),
      "tangela no weather icon, no weather added");
    const exeggcute = _test.synthesizePhotoReport(
      _test.extractPhotoFields("♀ 蛋蛋 LVL26 IV27% 7/0/5 CP 748"));
    assert.ok(exeggcute.includes("Exeggcute") &&
      exeggcute.includes("♀"), "exeggcute female kept");
    const drowzee = _test.synthesizePhotoReport({
      species_en: "Drowzee", gender: "♀", weather: "",
      iv_percent: 60, iv: [9, 13, 5], level: 26, cp: null,
    });
    assert.ok(drowzee.includes("Drowzee") && drowzee.includes("♀"),
      "drowzee female kept");
    // 小炭仔一張完整：♀ 多雲 CP550 LV33，主怪不是大炭車
    const rolycoly = _test.synthesizePhotoReport({
      ..._test.extractPhotoFields(
        "小炭仔 100% LVL 33.0 ATK 15 | DEF 15 | STA 15\n" +
        "小炭仔: GL#1 UL#1\n大炭車: GL#2632 UL#1\n巨炭山: UL#994\n" +
        "♀ 小炭仔 LVL33 CP 550 IV100% 15/15/15"),
      weather: "partly",
    });
    for (const part of ["Rolycoly", "♀ ⛅", "CP 550", "Level 33",
                        "GL#1", "UL#1 as Carkol"]) {
      assert.ok(rolycoly.includes(part), "rolycoly combined: " + part);
    }
    assert.ok(!rolycoly.includes("Size:"), "rolycoly non-size");
    console.log("regression 20 example images gender/weather/" +
      "costume/XXL ✓");
  }


  // 特尺橫幅像素回歸（20 張範例圖實測相關分數）：6 張超巨大
  // 判 XXL、14 張非橫幅不判（含 2026-12-23 小炭仔 0.185/0.199、
  // 信使鳥雪天非橫幅張 0.177/0.183、雪天超巨大張 0.585/0.353）；
  // 部分字形片段（左超巨／超迷、右巨大／迷你）一起鎖住：
  // 非橫幅片段最高 0.245 不能誤判，合成超迷你分數判 XXS。
  // [XXL, XXS, XXLLeft, XXSLeft, XXLRight, XXSRight, size]
  {
    const bannerRows = [
      [0.182, 0.169, 0.154, 0.154, 0.202, 0.199, ""],
      [0.160, 0.211, 0.176, 0.162, 0.162, 0.226, ""],
      [0.167, 0.199, 0.208, 0.179, 0.218, 0.200, ""],
      [0.202, 0.184, 0.208, 0.178, 0.202, 0.179, ""],
      [0.165, 0.190, 0.181, 0.158, 0.186, 0.233, ""],
      [0.197, 0.171, 0.194, 0.152, 0.235, 0.179, ""],
      [0.555, 0.295, 0.537, 0.391, 0.717, 0.246, "XXL"],
      [0.364, 0.196, 0.334, 0.209, 0.427, 0.214, "XXL"],
      [0.566, 0.349, 0.662, 0.469, 0.711, 0.236, "XXL"],
      [0.195, 0.178, 0.200, 0.198, 0.244, 0.205, ""],
      [0.228, 0.173, 0.203, 0.152, 0.189, 0.159, ""],
      [0.574, 0.277, 0.618, 0.331, 0.664, 0.204, "XXL"],
      [0.189, 0.170, 0.178, 0.169, 0.218, 0.183, ""],
      [0.663, 0.328, 0.725, 0.451, 0.852, 0.262, "XXL"],
      [0.171, 0.185, 0.192, 0.190, 0.189, 0.195, ""],
      [0.191, 0.192, 0.168, 0.157, 0.194, 0.169, ""],
      [0.204, 0.192, 0.160, 0.179, 0.197, 0.245, ""],
      [0.185, 0.199, 0.221, 0.168, 0.203, 0.213, ""],
      [0.177, 0.183, 0.180, 0.191, 0.197, 0.226, ""],
      [0.585, 0.353, 0.729, 0.510, 0.728, 0.201, "XXL"],
    ];
    assert.strictEqual(bannerRows.length, 20, "banner regression 20 images");
    bannerRows.forEach(([xxl, xxs, xxlL, xxsL, xxlR, xxsR, size], i) => {
      assert.strictEqual(_test.sizeFromBannerScores({
        XXL: xxl, XXS: xxs, XXLLeft: xxlL, XXSLeft: xxsL,
        XXLRight: xxlR, XXSRight: xxsR,
      }), size, "banner regression row " + i);
    });
    // 部分字形救回：全橫幅沒過 0.34、兩字片段清楚就判
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.30, XXS: 0.24, XXLLeft: 0.32, XXSLeft: 0.22 }),
      "XXL", "partial left 超巨 rescues");
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.22, XXS: 0.31, XXLRight: 0.20, XXSRight: 0.33 }),
      "XXS", "partial right 迷你 rescues");
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.28, XXS: 0.20, XXLLeft: 0.289, XXSLeft: 0.15 }),
      "", "partial below 0.29 no guess");
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.28, XXS: 0.26, XXLLeft: 0.32, XXSLeft: 0.25 }),
      "", "partial lead below 0.08 no guess");
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.30, XXS: 0.30, XXLLeft: 0.40, XXSLeft: 0.20,
        XXLRight: 0.20, XXSRight: 0.40 }),
      "", "partial segments conflict no guess");
    // 合成超迷你（alpha .55 疊非橫幅背景實測 .371–.424）
    for (const [xxl, xxs] of [[0.276, 0.410], [0.258, 0.371],
                              [0.317, 0.424]]) {
      assert.strictEqual(_test.sizeFromBannerScores({ XXL: xxl, XXS: xxs }),
        "XXS", "synthetic tiny banner");
    }
    // 像素分析合成：漸層背景＋白字模板形狀（用 XXL 模板本身
    // 疊 alpha .5 應判 XXL；純漸層不判）
    const W = 434, H = 943, data = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) data[y * W + x] = 60 + (x * 40) / W;
    }
    const flat = _test.analyzeSizeBannerPixels(data, 1, W, H);
    assert.strictEqual(_test.sizeFromBannerScores(flat), "",
      "flat background no size");
    // 從模板分數反推不可行，改以已知分數驗門檻邊界
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.34, XXS: 0.24 }), "XXL", "threshold edge XXL");
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.339, XXS: 0.1 }), "", "below threshold no guess");
    assert.strictEqual(_test.sizeFromBannerScores(
      { XXL: 0.5, XXS: 0.45 }), "", "close scores no guess");
    // 噪聲背景＋只剩半邊橫幅（alpha .3）：全模板分數被稀釋到
    // 門檻下，兩字片段要救回（左超巨 XXL、右迷你 XXS）
    for (const [tplSize, x0, x1, expect] of [
      ["XXL", 0, 59, "XXL"], ["XXS", 29, 89, "XXS"],
    ]) {
      const tpl = Buffer.from(
        _test.SIZE_BANNER_TEMPLATES[tplSize], "base64");
      const noisy = new Uint8Array(W * H);
      let seed = 12345;
      for (let i = 0; i < W * H; i++) {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        noisy[i] = 90 + (seed / 2147483648 - 0.5) * 160;
      }
      for (let y = 0; y < 30; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (290 + y) * W + 141 + x;
          const t = tpl[y * 107 + x] / 255;
          noisy[idx] = noisy[idx] + 0.3 * t * (255 - noisy[idx]);
        }
      }
      const partialScores = _test.analyzeSizeBannerPixels(noisy, 1, W, H);
      assert.ok(partialScores[tplSize] < 0.34,
        "half banner full score diluted: " + partialScores[tplSize]);
      assert.strictEqual(_test.sizeFromBannerScores(partialScores),
        expect, "half banner partial glyph " + tplSize + ": " +
        JSON.stringify(partialScores));
    }
    // 兩張合併：橫幅張 size 由像素補、性別張補 ♀，一筆 XXL
    const merged = _test.mergePhotoFields(
      { ..._test.extractPhotoFields(
          "信使鳥 100% LVL 11.0 ATK 15 | DEF 15 | STA 15"),
        size: _test.sizeFromBannerScores({ XXL: 0.566, XXS: 0.349 }) },
      _test.extractPhotoFields("♀ 信使鳥 LVL11 IV100% 15/15/15 CP 344"));
    const report = _test.synthesizePhotoReport(merged);
    assert.ok(report.includes("Size: XXL") && report.includes("♀"),
      "banner pixel size merged: " + report);
    console.log("size banner pixel template XXL/XXS regression ✓");
  }

  // 暴力攻X enum 覆蓋：Form 到 3387、Costume 0-87（76 無此值）
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    assert.strictEqual(parser.pogoFormById[3387], "TSAREENA_FEB_2027");
    assert.strictEqual(parser.pogoFormById[3370], "WOOPER_PALDEA_WINTER_2026_01");
    assert.strictEqual(Object.keys(parser.pogoFormById).length, 1517);
    assert.strictEqual(parser.pogoCostumeById[87], "SPRING_2026_B");
    assert.strictEqual(parser.pogoCostumeById[76], undefined);
    assert.strictEqual(Object.keys(parser.pogoCostumeById).length, 87);
    console.log("暴力攻X form/costume enum embedded ✓");
  }
  // 多筆排序：沒配到座標在上、配到的在最下面，同組維持原文順序
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    const fake = [
      { id: "paired1", coord: { lat: 1, lon: 2 } },
      { id: "unpaired1", coord: null },
      { id: "paired2", coord: { lat: 3, lon: 4 } },
      { id: "unpaired2" },
    ];
    assert.deepStrictEqual(
      parser.orderSpawnsByCoord(fake).map((x) => x.id),
      ["unpaired1", "unpaired2", "paired1", "paired2"],
      "unmatched first, paired last, stable");
    assert.deepStrictEqual(fake.map((x) => x.id),
      ["paired1", "unpaired1", "paired2", "unpaired2"],
      "ordering does not mutate input");
    const ordered = await _test.parseSpawnText(
      "### Pikachu\nIV100 (15/15/15) LV20 CP500\n25.03300,121.56540\n" +
      "### Eevee\nIV100 (15/15/15) LV20 CP600\n" +
      "### Squirtle\nIV100 (15/15/15) LV20 CP400\n53.01662,-2.26888\n" +
      "### Bulbasaur\nIV100 (15/15/15) LV20 CP700",
      Date.now(), "");
    const heads = ordered.texts.map((t) => t.split("\n")[0]);
    assert.ok(heads[0].includes("伊布") && heads[1].includes("妙蛙種子") &&
      heads[2].includes("皮卡丘") && heads[3].includes("傑尼龜"),
      "LINE output order unmatched first: " + JSON.stringify(heads));
    assert.ok(ordered.texts[0].endsWith("座標未提供") &&
      ordered.texts[3].endsWith("53.01662,-2.26888"),
      "ordered texts keep coords: " + JSON.stringify(ordered.texts));
    console.log("multi-spawn order unmatched-first regression ✓");
    // 沒配到的提醒放最上面，不放最新；配到的怪仍在最下面
    const batches = _test.buildMessageBatches(
      ["unpaired", "paired"], [{ lat: -38.05737, lon: 145.11513 }]);
    assert.strictEqual(batches[0].length, 3);
    assert.ok(batches[0][0].text.includes("沒有硬配") &&
      batches[0][0].text.includes("-38.05737,145.11513"),
      "mismatch warning first: " + JSON.stringify(batches));
    assert.strictEqual(batches[0][1].text, "unpaired");
    assert.strictEqual(batches[0][2].text, "paired");
    const many = _test.buildMessageBatches(
      ["u1", "u2", "u3", "u4", "p1", "p2"],
      [{ lat: 1, lon: 2 }]);
    assert.ok(many[0][0].text.includes("沒有硬配"));
    assert.strictEqual(many[1][many[1].length - 1].text, "p2",
      "paired spawn remains newest/bottom");
    console.log("mismatch warning top regression ✓");
  }
  // 雙機器人自動送完（2027-01-02 第一隻 push 月額度用完例）：
  // 17 隻貼第一隻 → reply 5＋第二隻 push 5/5/2，一隻一則；
  // 貼第二隻 → 第二隻 reply 5＋push 後續；<=5 不 push；
  // 兩隻簽名各自驗證、錯誤簽名拒絕
  {
    const ev = (token, userId) => ({
      replyToken: token, timestamp: Date.now(),
      source: { type: "user", userId: userId || "Ubot17" },
      message: { type: "text", id: token, text: "spawn" },
    });
    const texts17 = Array.from({ length: 17 }, (_, i) => "spawn" + i);
    pushes.length = 0;
    const startReplies = replies.length;
    await _test.sendSpawnMessages(ev("token-bot17-1"), texts17, [], null, {});
    const reply17 = replies[startReplies];
    assert.strictEqual(reply17.messages.length, 5, "17 reply first 5");
    assert.strictEqual(reply17._auth, "Bearer test-token",
      "17 reply via bot1");
    assert.deepStrictEqual(pushes.map((x) => x.messages.length), [5, 5, 2],
      "17 overflow push batches 5/5/2");
    assert.ok(pushes.every((x) => x._auth === "Bearer test-token-2" &&
      x.to === "Ubot17"), "17 overflow push via bot2 to same user");
    assert.deepStrictEqual(
      reply17.messages.concat(pushes.flatMap((x) => x.messages))
        .map((m) => m.text),
      texts17, "17 order preserved, one spawn per message");
    // <=5 不 push
    pushes.length = 0;
    await _test.sendSpawnMessages(
      ev("token-bot5-1"), texts17.slice(0, 5), [], null, {});
    assert.strictEqual(pushes.length, 0, "<=5 no push");
    // 第二隻 token 未設定 → 後續改來源機器人 push（log 警告）
    delete process.env.LINE_CHANNEL_ACCESS_TOKEN_2;
    pushes.length = 0;
    await _test.sendSpawnMessages(
      ev("token-bot17-2"), texts17.slice(0, 7), [], null, {});
    assert.strictEqual(pushes.length, 1, "no bot2 token overflow still pushes");
    assert.strictEqual(pushes[0]._auth, "Bearer test-token",
      "no bot2 token fallback origin push");
    process.env.LINE_CHANNEL_ACCESS_TOKEN_2 = "test-token-2";
    // 貼第二隻（簽名 secret_2＋destination Ubot2）7 隻：
    // 第二隻 reply 5＋第二隻 push 2，解析規定相同
    pushes.length = 0;
    const sevenSpawns = Array.from({ length: 7 }, (_, i) => oneSpawn(20 + i))
      .join("\n\n");
    const replyBot2 = await postEventAs(
      sevenSpawns, "token-bot2-7", "Ubot2user", 2);
    assert.strictEqual(replyBot2.messages.length, 5, "bot2 reply first 5");
    assert.strictEqual(replyBot2._auth, "Bearer test-token-2",
      "bot2 paste reply via bot2");
    assert.strictEqual(pushes.length, 1, "bot2 overflow one push batch");
    assert.strictEqual(pushes[0]._auth, "Bearer test-token-2",
      "bot2 paste overflow push via bot2");
    assert.strictEqual(pushes[0].messages.length, 2);
    assert.ok(pushes[0].messages[1].text.includes("𝑪𝑷 2426"),
      "bot2 7th spawn delivered");
    // 第一隻簽名（destination Ubot1）照常驗證、用第一隻 token 回
    const replyBot1 = await postEventAs("說明", "token-bot1-help", "Ubot1user", 1);
    assert.strictEqual(replyBot1._auth, "Bearer test-token",
      "bot1 signature reply via bot1");
    assert.ok(replyBot1.messages[0].text.includes("署名指令"));
    assert.ok(!replyBot1.messages[0].text.includes("繼續"),
      "usage no continue instruction");
    // 錯誤簽名（無 destination）→ 401 不回覆
    const repliesBefore = replies.length;
    const badRes = await callHandler(postRequest({ events: [] }, "bad-2"));
    assert.strictEqual(badRes.statusCode, 401, "invalid signature rejected");
    assert.strictEqual(replies.length, repliesBefore,
      "invalid signature no reply");
    console.log("two identical bots auto separate delivery ✓");
  }
  // 第二隻 env token 401 例：設 LINE_CHANNEL_ID_2 後自動換短期
  // token，reply/push/相片下載都用換發 token，快取＋single-flight
  // 只打一次 endpoint；換發失敗 fallback env token。第一隻不變。
  {
    process.env.LINE_CHANNEL_ID_2 = "2013525252";
    _test.resetBot2TokenCache();
    lineTokenCalls.length = 0;
    pushes.length = 0;
    const ev2 = {
      replyToken: "token-bot2-issued", timestamp: Date.now(),
      source: { type: "user", userId: "Uissued" },
      message: { type: "text", id: "issued", text: "spawn" },
    };
    const texts7 = Array.from({ length: 7 }, (_, i) => "spawn" + i);
    const repliesBefore = replies.length;
    // 同時兩筆送訊共用同一次換發（single-flight）
    await Promise.all([
      _test.sendSpawnMessages(ev2, texts7, [], null, { channelId: 2 }),
      _test.downloadLineImage({ id: "issued-img" }, { channelId: 2 }),
    ]);
    assert.strictEqual(lineTokenCalls.length, 1,
      "bot2 token single-flight one issuance");
    const form = new URLSearchParams(lineTokenCalls[0].body);
    assert.strictEqual(form.get("grant_type"), "client_credentials");
    assert.strictEqual(form.get("client_id"), "2013525252");
    assert.strictEqual(form.get("client_secret"), "test-secret-2");
    assert.strictEqual(lineTokenCalls[0].headers["Content-Type"],
      "application/x-www-form-urlencoded");
    assert.strictEqual(replies[repliesBefore]._auth,
      "Bearer issued-token-2", "bot2 reply uses issued token");
    assert.strictEqual(pushes.length, 1, "bot2 issued overflow push");
    assert.strictEqual(pushes[0]._auth, "Bearer issued-token-2",
      "bot2 push uses issued token");
    assert.strictEqual(lineContentAuth[lineContentAuth.length - 1],
      "Bearer issued-token-2", "bot2 photo download uses issued token");
    // 快取：再送一筆不重新換發
    await _test.sendSpawnMessages(
      { ...ev2, replyToken: "token-bot2-issued-2" },
      texts7.slice(0, 1), [], null, { channelId: 2 });
    assert.strictEqual(lineTokenCalls.length, 1,
      "bot2 issued token cached until expiry buffer");
    assert.strictEqual(replies[replies.length - 1]._auth,
      "Bearer issued-token-2", "cached issued token reused");
    // 第一隻仍用 env token、不打 token endpoint
    await _test.sendSpawnMessages(
      { ...ev2, replyToken: "token-bot1-env" },
      texts7.slice(0, 1), [], null, {});
    assert.strictEqual(replies[replies.length - 1]._auth,
      "Bearer test-token", "bot1 unchanged env token");
    assert.strictEqual(lineTokenCalls.length, 1,
      "bot1 does not issue token");
    // 換發失敗 → fallback env token，訊息照送
    _test.resetBot2TokenCache();
    lineTokenShouldFail = true;
    await _test.sendSpawnMessages(
      { ...ev2, replyToken: "token-bot2-fallback" },
      texts7.slice(0, 1), [], null, { channelId: 2 });
    assert.strictEqual(replies[replies.length - 1]._auth,
      "Bearer test-token-2", "issuance failure falls back env token");
    lineTokenShouldFail = false;
    delete process.env.LINE_CHANNEL_ID_2;
    _test.resetBot2TokenCache();
    console.log("bot2 short-lived token issuance/cache/fallback ✓");
  }
  // Despawns X 分鐘後 (HH:MM)：括號消失鐘點重算剩餘、扣貼上延遲
  {
    const { createRequire } = await import("node:module");
    const parser = createRequire(import.meta.url)("../lib/parser.cjs");
    // live 模式：原文 23/20/14 分鐘、鐘點 18:03/18:00/17:54，
    // 延遲 10 分鐘才貼（Kabul 當地 17:50）→ 13/10/4，兩隻都扣
    const delayNow = Date.UTC(2027, 0, 2, 13, 20, 0);
    const delayRaw = [[23, "18:03"], [20, "18:00"], [14, "17:54"]]
      .map(([m, c]) =>
        "Clefairy :femalesign: :IV~3: 100% (15/15/15) :level: 31 :power: 1007\n" +
        "Despawns " + m + " 分鐘後 (" + c + ")\n🇦🇫 Kabul, Afghanistan")
      .join("\n");
    const delayParsed = parser.parseAll(delayRaw, delayNow);
    assert.strictEqual(delayParsed.spawns.length, 3, "delay spawns parsed");
    delayParsed.spawns.forEach((sp) => { sp.coord = { lat: 34.53, lon: 69.17 }; });
    const greekMins = delayParsed.spawns.map((sp) =>
      parser.formatSpawn(sp, "sig", "el", delayNow)
        .split("\n").find((l) => l.includes("⏳")));
    assert.deepStrictEqual(greekMins, [
      "⏳ Εξαφανίζεται σε 13 λεπτά",
      "⏳ Εξαφανίζεται σε 10 λεπτά",
      "⏳ Εξαφανίζεται σε 4 λεπτά"], "bot2 Greek delay deducted");
    const devaMins = delayParsed.spawns.map((sp) =>
      parser.formatSpawn(sp, "sig", undefined, delayNow)
        .split("\n").find((l) => l.includes("⏰")));
    assert.deepStrictEqual(devaMins, [
      "⏰ 13 मिनट में गायब होगा ⏰",
      "⏰ 10 मिनट में गायब होगा ⏰",
      "⏰ 4 मिनट में गायब होगा ⏰"], "bot1 Devanagari delay deducted");
    // 沒配到座標：用原文國家時區一樣扣
    const noCoord = parser.parseAll(delayRaw, delayNow);
    assert.ok(parser.formatSpawn(noCoord.spawns[0], "sig", "el", delayNow)
      .includes("Εξαφανίζεται σε 13 λεπτά"), "no-coord country tz delay");
    // 鐘點對不起來（09:03）：保留原文 23，不亂扣
    const badClock = parser.parseAll(delayRaw.replace("18:03", "09:03"), delayNow);
    badClock.spawns[0].coord = { lat: 34.53, lon: 69.17 };
    assert.ok(parser.formatSpawn(badClock.spawns[0], "sig", "el", delayNow)
      .includes("Εξαφανίζεται σε 23 λεπτά"), "inconsistent clock keeps stated");
    // 已過期：Kabul 18:10、鐘點 18:03 → 0，不出負數
    const expiredNow = Date.UTC(2027, 0, 2, 13, 40, 0);
    const expired = parser.parseAll(delayRaw, expiredNow);
    expired.spawns[0].coord = { lat: 34.53, lon: 69.17 };
    assert.ok(parser.formatSpawn(expired.spawns[0], "sig", "el", expiredNow)
      .includes("Εξαφανίζεται σε 0 λεπτά"), "expired clamps to 0");
    // 跨午夜：Kabul 23:57、鐘點 00:10、原文 23 → 13（明天那次）
    const midnightNow = Date.UTC(2027, 0, 2, 19, 27, 0);
    const midnight = parser.parseAll(delayRaw.replace("18:03", "00:10"), midnightNow);
    midnight.spawns[0].coord = { lat: 34.53, lon: 69.17 };
    assert.ok(parser.formatSpawn(midnight.spawns[0], "sig", "el", midnightNow)
      .includes("Εξαφανίζεται σε 13 λεπτά"), "midnight crossing occurrence");
    // 沒括號鐘點：照原文分鐘，不受影響
    const plain = parser.parseAll(delayRaw.replace(" (18:03)", ""), delayNow);
    plain.spawns[0].coord = { lat: 34.53, lon: 69.17 };
    assert.ok(parser.formatSpawn(plain.spawns[0], "sig", "el", delayNow)
      .includes("Εξαφανίζεται σε 23 λεπτά"), "no clock keeps stated");
    // 希臘文單複數：1 λεπτό，其餘（含 0、2）λεπτά；天城文不變
    for (const [mins, greek] of [[1, "1 λεπτό"], [2, "2 λεπτά"], [0, "0 λεπτά"]]) {
      const one = parser.parseAll(
        "Clefairy :femalesign: :IV~3: 100% (15/15/15) :level: 31 :power: 1007\n" +
        "Despawns " + mins + " 分鐘後\n🇦🇫 Kabul, Afghanistan", delayNow);
      assert.ok(parser.formatSpawn(one.spawns[0], "sig", "el", delayNow)
        .split("\n").includes("⏳ Εξαφανίζεται σε " + greek),
        "Greek singular/plural front-only " + mins);
      assert.ok(parser.formatSpawn(one.spawns[0], "sig", undefined, delayNow)
        .includes("⏰ " + mins + " मिनट में गायब होगा ⏰"),
        "Devanagari unchanged " + mins);
    }
    console.log("despawn clock delay deduction ✓");
  }
  console.log("\nALL TESTS PASSED");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
