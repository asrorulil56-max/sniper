// Relay sendiri Sniper Faster Simple untuk Vercel.
// Sama persis ruangan Muse: client App.jsx memanggil action
// yang sama; di sini action itu dijalankan relay Vercel ini.
// - WSS/HTTPS browser jalan langsung di Vercel.
// - Chat AI Lab (askAssistant) + AI Lab (labAiSpec) memakai
//   key AI milik pengguna dari Environment Variable Vercel:
//   GEMINI_API_KEY, atau GROQ_API_KEY, atau AI_API_KEY
//   (+ AI_BASE_URL/AI_MODEL untuk provider OpenAI-compatible).
//   Key tidak ditulis di file ini / repo / browser.
// - Mirror penyimpanan: memori instance + Vercel KV bila
//   terpasang (KV_REST_API_URL + KV_REST_API_TOKEN) untuk
//   kunci kecil (wallet ciphertext PIN, config, chat AI, Lab,
//   history); data pola megabita hanya memori + localStorage
//   HP + sinkron hub api/sync.js.
// - Kolektor pola 24 jam + executor trial server tetap di
//   ruangan Muse (serverless tidak jalan terus); hasilnya
//   masuk Vercel lewat auto sinkron.
const store = globalThis.__sfStore || (globalThis.__sfStore = new Map());
let kvLoaded = null;

const LOCAL_STORE_KEYS = [
  "sf-wallet-encrypted", "sf-rpc", "sf-config", "sf-config-trial",
  "sf-mode", "sf-trial", "sf-remember-session", "sf-sniped",
  "sf-wallet-session", "sf-dev-rug-cache", "sf-notif-dismissed",
  "sf-tip-accounts", "sf-real-history", "sf-trial-history",
  "sf-trial-executor", "sf-pattern-data", "sf-ai-chat",
  "sf-lab-experiments",
];

async function kvLoad() {
  if (!kvLoaded) {
    kvLoaded = (async () => {
      const url = process.env.KV_REST_API_URL, tok = process.env.KV_REST_API_TOKEN;
      if (!url || !tok) return;
      try {
        const r = await fetch(`${url}/get/sf-relay-store-v1`, { headers: { authorization: `Bearer ${tok}` } });
        const j = await r.json().catch(() => null);
        const bundle = j?.result ? JSON.parse(j.result) : null;
        if (bundle && typeof bundle === "object") {
          for (const [k, v] of Object.entries(bundle)) {
            if (typeof v === "string" && !store.has(k)) store.set(k, v);
          }
        }
      } catch { /* KV tidak terbaca: memori instance saja */ }
    })();
  }
  return kvLoaded;
}

async function kvSave() {
  const url = process.env.KV_REST_API_URL, tok = process.env.KV_REST_API_TOKEN;
  if (!url || !tok) return;
  const bundle = {};
  for (const k of LOCAL_STORE_KEYS) {
    if (k === "sf-pattern-data" || k === "sf-wallet-session") continue;
    const v = store.get(k);
    if (typeof v === "string" && v.length <= 300000) bundle[k] = v;
  }
  try {
    await fetch(`${url}/set/sf-relay-store-v1`, {
      method: "POST",
      headers: { authorization: `Bearer ${tok}`, "content-type": "application/json" },
      body: JSON.stringify(bundle),
    });
  } catch { /* abaikan: memori instance tetap pegang */ }
}

async function rpcForward(rpcUrl, method, params) {
  const url = rpcUrl || process.env.HELIUS_RPC_URL || "https://api.mainnet-beta.solana.com";
  const started = Date.now();
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: params ?? [] }),
  });
  const j = await r.json().catch(() => ({}));
  let host = "";
  try { host = new URL(url).hostname; } catch { host = ""; }
  if (j?.error) return { error: String(j.error?.message || j.error).slice(0, 160), host, ms: Date.now() - started, resultJson: "null" };
  return { error: "", host, ms: Date.now() - started, resultJson: JSON.stringify(j?.result ?? null) };
}

async function rpcCall(url, method, params, timeoutMs = 4000) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: params ?? [] }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || j?.error) throw new Error(j?.error?.message || `RPC HTTP ${r.status}`);
  return j?.result ?? null;
}

// --- AI (Chat AI Lab + AI Lab Riset) ---
async function aiComplete(system, user, wantJson) {
  const geminiKey = process.env.GEMINI_API_KEY || "";
  const groqKey = process.env.GROQ_API_KEY || "";
  const aiKey = process.env.AI_API_KEY || "";
  if (!geminiKey && !groqKey && !aiKey) {
    throw new Error("Chat AI di Vercel belum aktif: isi env GEMINI_API_KEY atau GROQ_API_KEY di Vercel (Settings → Environment Variables), lalu redeploy.");
  }
  if (geminiKey) {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": geminiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          temperature: 0.3,
          ...(wantJson ? { responseMimeType: "application/json" } : {}),
        },
      }),
      signal: AbortSignal.timeout(55000),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error(`Gemini ${r.status}: ${String(j?.error?.message || "gagal").slice(0, 160)}`);
    const text = (j?.candidates?.[0]?.content?.parts ?? []).map((p) => p?.text || "").join("").trim();
    if (!text) throw new Error("Gemini tidak menjawab");
    return text;
  }
  const base = groqKey
    ? "https://api.groq.com/openai/v1"
    : String(process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = groqKey
    ? (process.env.GROQ_MODEL || "llama-3.3-70b-versatile")
    : (process.env.AI_MODEL || "gpt-4o-mini");
  const r = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${groqKey || aiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      ...(wantJson ? { response_format: { type: "json_object" } } : {}),
    }),
    signal: AbortSignal.timeout(55000),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`AI ${r.status}: ${String(j?.error?.message || "gagal").slice(0, 160)}`);
  const text = String(j?.choices?.[0]?.message?.content || "").trim();
  if (!text) throw new Error("AI tidak menjawab");
  return text;
}

// --- Lab Riset (sama seperti ruangan; token didaftarkan
// kolektor ruangan/sinkron, harga realtime didorong browser
// HP lewat labPricePush saat Lab terbuka di Vercel) ---
const LAB_HORIZONS = [3, 5, 10, 15, 30, 45, 60];
const labNetRoi = (mult) => Math.round((mult * (1 - 1.25 / 100) ** 2 * (1 - 2 / 100) - 0.0021 / 0.1 - 1) * 1000) / 10;

function labSpecParse(specIn) {
  const num = (v, d, lo, hi) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
  };
  const s = specIn && typeof specIn === "object" ? specIn : {};
  return {
    name: String(s.name || "Eksperimen Lab").slice(0, 80),
    sampleSize: Math.round(num(s.sampleSize, 1000, 10, 5000)),
    entryDelaySec: Math.round(num(s.entryDelaySec, 0, 0, 55)),
    holdSec: Math.round(num(s.holdSec, 5, 1, 60)),
    tpPct: num(s.tpPct, 0, 0, 500),
    slPct: num(s.slPct, 0, 0, 95),
    mayhem: ["any", "only", "exclude"].includes(s.mayhem) ? s.mayhem : "any",
    tier: ["any", "sampel", "kandidat", "penuh"].includes(s.tier) ? s.tier : "any",
    minBuyers30: Math.round(num(s.minBuyers30, 0, 0, 1000)),
    maxDevBuySol: num(s.maxDevBuySol, 0, 0, 1000),
    minMcapUsd: num(s.minMcapUsd, 0, 0, 1e9),
    maxMcapUsd: num(s.maxMcapUsd, 0, 0, 1e9),
    requireNetIn: s.requireNetIn === true,
    noDevSell: s.noDevSell === true,
    maxTopSharePct: num(s.maxTopSharePct, 0, 0, 100),
    shapeMinI: Math.round(num(s.shapeMinI, -1, -1, 4)),
    note: String(s.note || "").slice(0, 300),
  };
}

function labEvaluateToken(spec, token) {
  const path = (Array.isArray(token.path) ? token.path : [])
    .filter((p) => Array.isArray(p) && Number(p[1]) > 0)
    .sort((a, b) => a[0] - b[0]);
  let excluded = "";
  if (spec.mayhem === "only" && token.mayhem !== true) excluded = "bukan Mayhem";
  if (!excluded && spec.mayhem === "exclude" && token.mayhem === true) excluded = "Mayhem disisihkan";
  if (!excluded && spec.minBuyers30 > 0) excluded = "pembeli tidak terbaca di Vercel";
  if (!excluded && spec.requireNetIn) excluded = "arus tidak terbaca di Vercel";
  if (!excluded && spec.noDevSell) excluded = "dev sell tidak terbaca di Vercel";
  if (!excluded && spec.maxTopSharePct > 0) excluded = "pembeli terbesar tidak terbaca di Vercel";
  if (!excluded && spec.shapeMinI >= 0) excluded = "bentuk harga tidak terbaca di Vercel";
  token.excluded = excluded;
  let entryMc = 0, entryT = spec.entryDelaySec;
  if (spec.entryDelaySec <= 0 && Number(token.mcap0Sol) > 0) {
    entryMc = Number(token.mcap0Sol); entryT = 0;
  } else {
    const entry = path.find((p) => p[0] >= spec.entryDelaySec);
    if (entry) { entryT = entry[0]; entryMc = entry[1]; }
  }
  token.roi = null;
  token.horizonRois = {};
  if (!(entryMc > 0)) { token.noEntry = true; return; }
  token.noEntry = false;
  const roiAtClose = (closeT, useTpSl) => {
    let exitMc = null;
    for (const p of path) {
      if (p[0] <= entryT) continue;
      if (p[0] > closeT) break;
      const gross = (p[1] / entryMc - 1) * 100;
      if (useTpSl && spec.tpPct > 0 && gross >= spec.tpPct) { exitMc = p[1]; break; }
      if (useTpSl && spec.slPct > 0 && gross <= -spec.slPct) { exitMc = p[1]; break; }
      exitMc = p[1];
    }
    if (exitMc == null) {
      const after = path.find((p) => p[0] > closeT && p[0] <= closeT + 5);
      if (after) exitMc = after[1];
    }
    return exitMc == null ? null : labNetRoi(exitMc / entryMc);
  };
  token.roi = roiAtClose(entryT + spec.holdSec, true);
  for (const h of LAB_HORIZONS) {
    const r = roiAtClose(entryT + h, false);
    if (r != null) token.horizonRois[h] = r;
  }
}

function labRecompute(exp) {
  const spec = exp.spec;
  const tokens = Array.isArray(exp.tokens) ? exp.tokens : [];
  for (const t of tokens) if (t.done) labEvaluateToken(spec, t);
  const done = tokens.filter((t) => t.done);
  const counted = done.filter((t) => !t.excluded && typeof t.roi === "number");
  const rois = counted.map((t) => t.roi);
  const n = rois.length;
  const wins = rois.filter((x) => x > 0).length;
  const losses = rois.filter((x) => x < 0).length;
  const total = rois.reduce((a, b) => a + b, 0);
  const sorted = [...rois].sort((a, b) => a - b);
  const horizonStats = LAB_HORIZONS.map((h) => {
    const hs = counted.map((t) => t.horizonRois?.[h]).filter((x) => typeof x === "number");
    const hw = hs.filter((x) => x > 0).length;
    const ht = hs.reduce((a, b) => a + b, 0);
    return {
      sec: h, n: hs.length,
      winPct: hs.length ? Math.round((hw / hs.length) * 1000) / 10 : 0,
      avgRoiPct: hs.length ? Math.round((ht / hs.length) * 10) / 10 : 0,
      totalRoiPct: Math.round(ht * 10) / 10,
    };
  }).filter((x) => x.n > 0);
  const bestSecond = horizonStats.length
    ? [...horizonStats].sort((a, b) => b.avgRoiPct - a.avgRoiPct || b.winPct - a.winPct)[0]
    : null;
  const groupStats = new Map();
  for (const t of counted) {
    const label = t.mayhem === true ? "Mayhem" : "Biasa";
    const g = groupStats.get(label) ?? { n: 0, wins: 0, total: 0 };
    g.n += 1; if (t.roi > 0) g.wins += 1; g.total += t.roi;
    groupStats.set(label, g);
  }
  exp.result = {
    scanned: tokens.length, filtered: tokens.length, used: tokens.length,
    collected: tokens.length, target: spec.sampleSize,
    doneCount: done.length,
    excluded: done.filter((t) => t.excluded).length,
    n, wins, losses,
    winPct: n ? Math.round((wins / n) * 1000) / 10 : 0,
    totalRoiPct: Math.round(total * 10) / 10,
    avgRoiPct: n ? Math.round((total / n) * 10) / 10 : 0,
    medianRoiPct: n ? sorted[Math.floor(n / 2)] ?? null : null,
    bestRoiPct: n ? sorted[n - 1] : null,
    worstRoiPct: n ? sorted[0] : null,
    noEntry: done.filter((t) => t.noEntry).length,
    noExit: done.filter((t) => !t.excluded && !t.noEntry && typeof t.roi !== "number").length,
    tpHit: 0, slHit: 0,
    horizonStats, bestSecond,
    wsUpdates: Number(exp.wsUpdates) || 0,
    wsBytes: Number(exp.wsBytes) || 0,
    wsCreditsEst: Math.round(((Number(exp.wsBytes) || 0) / 100000) * 2 * 10) / 10,
    wsState: exp.wsState || (exp.status === "running" ? "menunggu" : "selesai"),
    wsSubs: Number(exp.wsSubs) || 0,
    wsLastUpdateAt: Number(exp.wsLastUpdateAt) || 0,
    wsDetail: exp.wsDetail || "",
    groups: [...groupStats.entries()]
      .map(([label, g]) => ({ label, n: g.n, winPct: Math.round((g.wins / g.n) * 1000) / 10, avgRoiPct: Math.round((g.total / g.n) * 10) / 10 }))
      .filter((g) => g.n >= 3)
      .sort((a, b) => b.avgRoiPct - a.avgRoiPct)
      .slice(0, 12),
  };
  if (!exp.profile) {
    exp.profile = {
      features: { fields: {}, key: "", label: "" },
      mayhem: spec.mayhem === "only",
      exit: {
        tpPct: spec.tpPct > 0 ? spec.tpPct : 25,
        slPct: spec.slPct > 0 ? spec.slPct : 15,
        holdSec: spec.holdSec,
      },
    };
  }
  if (exp.status === "running" && tokens.length >= spec.sampleSize && done.length >= tokens.length && tokens.length > 0) {
    exp.status = "done";
    exp.finishedAt = Date.now();
    exp.tokens = [];
  }
}

function labListRead() {
  try {
    const list = JSON.parse(store.get("sf-lab-experiments") || "[]");
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
async function labListWrite(list) {
  store.set("sf-lab-experiments", JSON.stringify(list.slice(0, 50)));
  await kvSave();
}

// --- Dikroyok Sniper (port server ruangan) ---
const swarmCache = new Map();
const knownSniperMints = new Map();
async function fetchTokenSwarm(mint, creator, windowSecRaw, rpcUrl) {
  const windowSec = Math.min(30, Math.max(1, Number(windowSecRaw) || 3));
  const empty = {
    checked: false, buyers: 0, independentBuyers: 0, buyCount: 0,
    sellCount: 0, solIn: 0, solOut: 0, topSharePct: 0, knownSnipers: 0,
    clusterBuyers: 0, clusterSharePct: 0, windowSec, launchAt: 0, error: "",
  };
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(String(mint || ""))) return { ...empty, error: "mint tidak valid" };
  const cacheKey = `${mint}:${windowSec}`;
  const cached = swarmCache.get(cacheKey);
  if (cached && Date.now() - cached.at < 300) return cached.value;
  const chain = [...new Set([
    "https://api.mainnet-beta.solana.com",
    ...(rpcUrl && /^https:\/\//.test(rpcUrl) ? [rpcUrl] : []),
    ...(process.env.HELIUS_RPC_URL ? [process.env.HELIUS_RPC_URL] : []),
    "https://solana-rpc.publicnode.com",
  ])];
  let lastError = null;
  for (const url of chain) {
    try {
      const sigs = await rpcCall(url, "getSignaturesForAddress", [mint, { limit: 25, commitment: "confirmed" }], 3000);
      const okSigs = (Array.isArray(sigs) ? sigs : []).filter((x) => x && !x.err && x.signature);
      if (!okSigs.length) {
        const value = { ...empty, error: "transaksi awal belum terbaca" };
        swarmCache.set(cacheKey, { at: Date.now(), value });
        return value;
      }
      const times = okSigs.map((x) => Number(x.blockTime) || 0).filter((x) => x > 0);
      const launchAt = times.length ? Math.min(...times) : 0;
      const inWindow = okSigs.filter((x) => !launchAt || !x.blockTime || Number(x.blockTime) <= launchAt + windowSec).slice(0, 25);
      const txResults = await Promise.all(inWindow.map(async (x) => {
        try {
          return await rpcCall(url, "getTransaction", [x.signature, { maxSupportedTransactionVersion: 0, encoding: "jsonParsed", commitment: "confirmed" }], 4000);
        } catch { return null; }
      }));
      const buyerSol = new Map();
      const buyerSlots = new Map();
      let buyCount = 0, sellCount = 0, solIn = 0, solOut = 0;
      txResults.forEach((tx, idx) => {
        if (!tx?.meta || tx.meta.err) return;
        const keys = (tx.transaction?.message?.accountKeys ?? []).map((k) => (typeof k === "string" ? k : k.pubkey ?? ""));
        const pre = new Map();
        for (const b of tx.meta.preTokenBalances ?? []) {
          if (b.mint === mint && b.owner) pre.set(b.owner, Number(b.uiTokenAmount?.uiAmount) || 0);
        }
        const post = new Map();
        for (const b of tx.meta.postTokenBalances ?? []) {
          if (b.mint === mint && b.owner) post.set(b.owner, Number(b.uiTokenAmount?.uiAmount) || 0);
        }
        let curveOwner = "", curveBal = -1;
        for (const [owner, bal] of post) if (bal > curveBal) { curveBal = bal; curveOwner = owner; }
        const slot = Number(tx.slot ?? inWindow[idx]?.slot) || 0;
        const buyersHere = [], sellersHere = [];
        for (const [owner, bal] of post) {
          if (owner === creator || owner === curveOwner) continue;
          const delta = bal - (pre.get(owner) ?? 0);
          if (delta < 0) { sellCount++; sellersHere.push(owner); }
          if (delta > 0) buyersHere.push(owner);
        }
        if (sellersHere.length) {
          let transferOut = 0;
          for (const group of tx.meta.innerInstructions ?? []) {
            for (const ix of group.instructions ?? []) {
              if (ix.parsed?.type === "transfer" && ix.parsed.info?.source === curveOwner) {
                transferOut += (Number(ix.parsed.info.lamports) || 0) / 1e9;
              }
            }
          }
          if (transferOut > 0) solOut += transferOut;
          else {
            for (const owner of sellersHere) {
              const keyIdx = keys.indexOf(owner);
              if (keyIdx >= 0) solOut += Math.max(0, ((tx.meta.postBalances?.[keyIdx] ?? 0) - (tx.meta.preBalances?.[keyIdx] ?? 0)) / 1e9);
            }
          }
        }
        if (!buyersHere.length) return;
        let transferSol = 0;
        for (const group of tx.meta.innerInstructions ?? []) {
          for (const ix of group.instructions ?? []) {
            if (ix.parsed?.type === "transfer" && ix.parsed.info?.destination === curveOwner) {
              transferSol += (Number(ix.parsed.info.lamports) || 0) / 1e9;
            }
          }
        }
        for (const owner of buyersHere) {
          buyCount++;
          const keyIdx = keys.indexOf(owner);
          const spent = keyIdx >= 0
            ? Math.max(0, ((tx.meta.preBalances?.[keyIdx] ?? 0) - (tx.meta.postBalances?.[keyIdx] ?? 0)) / 1e9)
            : 0;
          const sol = transferSol > 0 ? transferSol / buyersHere.length : Math.max(0, spent - 0.0021);
          if (!buyerSol.has(owner)) buyerSlots.set(owner, slot);
          buyerSol.set(owner, (buyerSol.get(owner) ?? 0) + sol);
          solIn += sol;
        }
      });
      const buyers = buyerSol.size;
      const slotCounts = new Map();
      for (const slot of buyerSlots.values()) if (slot > 0) slotCounts.set(slot, (slotCounts.get(slot) ?? 0) + 1);
      const clusterBuyers = slotCounts.size ? Math.max(...slotCounts.values()) : 0;
      const independentBuyers = buyers - Math.max(0, clusterBuyers - 1);
      let knownSnipers = 0;
      for (const wallet of buyerSol.keys()) {
        const seen = knownSniperMints.get(wallet);
        if (seen && [...seen].filter((m) => m !== mint).length >= 3) knownSnipers++;
      }
      for (const wallet of buyerSol.keys()) {
        const seen = knownSniperMints.get(wallet) ?? new Set();
        seen.add(mint);
        knownSniperMints.set(wallet, seen);
      }
      if (knownSniperMints.size > 2000) knownSniperMints.delete(knownSniperMints.keys().next().value);
      const value = {
        checked: true, buyers, independentBuyers, buyCount, sellCount,
        solIn: Math.round(solIn * 1000) / 1000,
        solOut: Math.round(solOut * 1000) / 1000,
        topSharePct: solIn > 0 && buyerSol.size ? Math.round((Math.max(...buyerSol.values()) / solIn) * 100) : 0,
        knownSnipers, clusterBuyers,
        clusterSharePct: buyers ? Math.round((clusterBuyers / buyers) * 100) : 0,
        windowSec, launchAt: launchAt ? launchAt * 1000 : 0, error: "",
      };
      swarmCache.set(cacheKey, { at: Date.now(), value });
      if (swarmCache.size > 300) swarmCache.delete(swarmCache.keys().next().value);
      return value;
    } catch (e) { lastError = e; }
  }
  return { ...empty, error: String(lastError?.message || lastError || "RPC gagal").slice(0, 160) };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST saja" });
  const { action, args = {} } = req.body || {};
  try {
    await kvLoad();
    switch (action) {
      case "rpcRelay":
        return res.json(await rpcForward(args.rpcUrl, args.method, args.params));
      case "testRpc": {
        const r = await rpcForward(args.rpcUrl, "getHealth", []);
        let slot = 0;
        try { slot = Number(JSON.parse((await rpcForward(args.rpcUrl, "getSlot", [{ commitment: "processed" }])).resultJson)) || 0; } catch { slot = 0; }
        return res.json({ ok: !r.error, slot, host: r.host, ms: r.ms, error: r.error });
      }
      case "loadLocalStore": {
        const values = {};
        for (const k of LOCAL_STORE_KEYS) {
          if (args.excludePattern && k === "sf-pattern-data") continue;
          const v = store.get(k);
          if (typeof v === "string" && v) values[k] = v;
        }
        return res.json({ ok: true, isOwner: true, values, error: "" });
      }
      case "saveLocalStore": {
        if (args.key && typeof args.value === "string") {
          if (args.value) store.set(args.key, args.value);
          else store.delete(args.key);
          await kvSave();
        }
        if (args.entries && typeof args.entries === "object") {
          for (const [k, v] of Object.entries(args.entries)) if (typeof v === "string") store.set(k, v);
          await kvSave();
        }
        return res.json({ ok: true, isOwner: true, error: "" });
      }
      case "loadPatternData": {
        const value = store.get("sf-pattern-data") || "";
        let hash = 2166136261;
        for (let i = 0; i < value.length; i++) { hash ^= value.charCodeAt(i); hash = Math.imul(hash, 16777619); }
        const fp = `${value.length}:${(hash >>> 0).toString(36)}`;
        if (args.knownFp && args.knownFp === fp) return res.json({ ok: true, unchanged: true, fp, value: "", error: "" });
        return res.json({ ok: true, unchanged: false, fp, value, error: "" });
      }
      case "patternSettingsSave": {
        let data = {};
        try { data = JSON.parse(store.get("sf-pattern-data") || "{}") ?? {}; } catch { data = {}; }
        let patch = {};
        try { patch = JSON.parse(args.settingsJson || "{}") ?? {}; } catch { return res.json({ ok: false, error: "setting tidak terbaca" }); }
        data.settings = { ...(data.settings ?? {}), ...patch };
        store.set("sf-pattern-data", JSON.stringify(data));
        return res.json({ ok: true, error: "" });
      }
      case "patternSummary":
        return res.json({ ok: false, summaryJson: "", error: "Ringkasan pola server hanya di ruangan Muse; di Vercel pola dihitung dari data lokal/sinkron." });
      case "patternCollectorTick":
        return res.json({ ran: false, reason: "kolektor 24 jam di ruangan Muse", creates: 0, active: 0, finalized: 0, creditsToday: 0 });
      case "patternDataBackupClear":
        return res.json({ ok: false, already: true, error: "Bersih-bersih data pola hanya di ruangan Muse." });
      case "heliusLimitRefresh": {
        const rpcUrl = process.env.HELIUS_RPC_URL || store.get("sf-rpc") || "";
        let creditsToday = 0;
        try { creditsToday = Number(JSON.parse(store.get("sf-pattern-data") || "{}")?.stats?.serverCreditsToday) || 0; } catch { creditsToday = 0; }
        if (!rpcUrl) return res.json({ ok: false, creditsToday, error: "RPC Helius belum tersimpan" });
        const r = await rpcForward(rpcUrl, "getHealth", []);
        return res.json({ ok: !r.error, creditsToday, error: r.error });
      }
      case "solPrice": {
        const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd").then((x) => x.json()).catch(() => null);
        const solUsd = Number(r?.solana?.usd) || 0;
        return res.json({ ok: solUsd > 0, solUsd, usd: solUsd, fetchedAt: Date.now() });
      }
      case "tokenSwarm":
        return res.json(await fetchTokenSwarm(args.mint, args.creator || undefined, args.windowSec, args.rpcUrl || ""));
      case "askAssistant": {
        try {
          const answer = await aiComplete(
            "Kamu asisten data di app sniper pump.fun milik pengguna. Jawab bahasa Indonesia singkat dan langsung, HANYA dari data yang diberikan. Sebut angka dan jumlah sampelnya. Bila data belum cukup untuk menjawab, katakan jujur data belum cukup dan berapa sampel yang ada. Jangan mengarang ROI, profit, atau angka yang tidak ada di data. Jangan menjanjikan profit. Jangan menyebut private key, PIN, atau RPC. Bila pola/template belum terbukti (sampel kecil/belum periode segar), katakan belum terbukti.",
            `Data tersimpan pengguna (satu-satunya sumber kebenaran):\n${String(args.summary || "").slice(0, 12000)}\n\nPertanyaan pengguna: ${String(args.question || "").slice(0, 1000)}`,
            false,
          );
          return res.json({ ok: true, answer: answer.slice(0, 4000), error: "" });
        } catch (e) {
          return res.json({ ok: false, answer: "", error: String(e?.message || e).slice(0, 300) });
        }
      }
      case "labAiSpec": {
        try {
          const text = await aiComplete(
            "Kamu perancang eksperimen Lab Riset app sniper pump.fun. Ubah perintah pengguna menjadi spesifikasi eksperimen LIVE: scan token BARU mulai sekarang sampai target tercapai, tiap token dipantau maks 60 detik. Arti field: sampleSize=scan berapa token baru (10-5000), entryDelaySec=beli di detik ke berapa sejak create (0=saat launch, maks 55), holdSec=close setelah berapa detik dari entry (1-60; 'close di 5 detik' dari launch berarti entryDelaySec 0 holdSec 5), tpPct/slPct=0 bila tidak disebut, mayhem any/only/exclude, tier any/sampel/kandidat/penuh, minBuyers30=pembeli unik minimal 30 detik pertama (0=bebas), maxDevBuySol=dev buy maksimal SOL (0=bebas), minMcapUsd/maxMcapUsd=mcap awal USD (0=bebas), requireNetIn=arus masuk lebih besar dari keluar, noDevSell=dev belum sell 30 detik, maxTopSharePct=pembeli terbesar maksimal persen arus (0=bebas), shapeMinI=bentuk harga 30 detik minimal: -1 bebas, 0 dump, 1 turun, 2 datar, 3 naik, 4 naik kuat. name=nama eksperimen singkat Indonesia. note=penjelasan 1 kalimat apa yang diuji. Bila pengguna bertanya kemungkinan profit di detik berapa, tetap susun eksperimen scan token baru (holdSec sesuai yang disebut atau 60) karena server melaporkan kurva profit per detik 3/5/10/15/30/45/60. Jangan mengarang hasil; hasil dihitung server dari token baru. Jawab HANYA satu objek JSON dengan field: name, sampleSize, entryDelaySec, holdSec, tpPct, slPct, mayhem, tier, minBuyers30, maxDevBuySol, minMcapUsd, maxMcapUsd, requireNetIn, noDevSell, maxTopSharePct, shapeMinI, note.",
            `Konteks data: ${String(args.context || "").slice(0, 2000)}\n\nPerintah eksperimen pengguna: ${String(args.prompt || "").slice(0, 1000)}`,
            true,
          );
          const parsed = JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
          return res.json({ ok: true, specJson: JSON.stringify(labSpecParse(parsed)), error: "" });
        } catch (e) {
          return res.json({ ok: false, specJson: "", error: String(e?.message || e).slice(0, 300) });
        }
      }
      case "labStart": {
        let specIn = {};
        try { specIn = JSON.parse(args.specJson || "{}") ?? {}; } catch { specIn = {}; }
        const spec = labSpecParse(specIn);
        const list = labListRead();
        if (list.filter((x) => x?.status === "running").length >= 3) {
          return res.json({ ok: false, experimentJson: "", error: "maks 3 eksperimen berjalan sekaligus — hentikan/selesaikan satu dulu" });
        }
        const experiment = {
          id: `lab-${Date.now()}`, at: Date.now(), startedAt: Date.now(),
          status: "running", spec, tokens: [], result: null, profile: null,
        };
        labRecompute(experiment);
        await labListWrite([experiment, ...list]);
        return res.json({ ok: true, experimentJson: JSON.stringify(experiment), error: "" });
      }
      case "labStop": {
        const list = labListRead().map((x) => x?.id === args.id && x.status === "running"
          ? { ...x, status: "stopped", finishedAt: Date.now() } : x);
        await labListWrite(list);
        return res.json({ ok: true, error: "" });
      }
      case "labDelete": {
        await labListWrite(labListRead().filter((x) => x?.id !== args.id));
        return res.json({ ok: true, error: "" });
      }
      case "labList":
        return res.json({ ok: true, listJson: store.get("sf-lab-experiments") || "[]", error: "" });
      case "labActiveTokens": {
        const out = [];
        for (const exp of labListRead()) {
          if (exp?.status !== "running") continue;
          for (const t of Array.isArray(exp.tokens) ? exp.tokens : []) {
            if (t && !t.done && t.mint) out.push({ expId: exp.id, mint: t.mint, at: Number(t.at) || 0 });
          }
        }
        return res.json({ ok: true, tokensJson: JSON.stringify(out.slice(0, 300)) });
      }
      case "labPricePush": {
        let points = [];
        try { points = JSON.parse(args.pointsJson || "[]"); } catch { return res.json({ ok: false, accepted: 0 }); }
        if (!Array.isArray(points) || !points.length) return res.json({ ok: true, accepted: 0 });
        const list = labListRead();
        let accepted = 0;
        const nowMs = Date.now();
        for (const pt of points.slice(0, 600)) {
          const exp = list.find((e) => e?.id === pt?.expId && e?.status === "running");
          if (!exp) continue;
          const token = (Array.isArray(exp.tokens) ? exp.tokens : []).find((t) => t.mint === pt.mint && !t.done);
          if (!token) continue;
          const mcapSol = Number(pt.mcapSol);
          if (!(mcapSol > 0)) continue;
          if (token.mayhem == null && typeof pt.mayhem === "boolean") token.mayhem = pt.mayhem;
          if (!(Number(token.mcap0Sol) > 0)) token.mcap0Sol = Math.round(mcapSol * 1000) / 1000;
          const ptMs = Math.min(nowMs, Math.max(Number(token.at) || 0, Number(pt.atMs) || nowMs));
          const age = Math.max(0, (ptMs - Number(token.at)) / 1000);
          const width = age < 10 ? 0.25 : age < 30 ? 1 : 5;
          const tBucket = Math.floor(age / width) * width;
          const path = Array.isArray(token.path) ? token.path : (token.path = []);
          const existing = path.find((x) => x[0] === tBucket);
          if (existing) existing[1] = Math.round(mcapSol * 1000) / 1000;
          else path.push([tBucket, Math.round(mcapSol * 1000) / 1000]);
          token.path = path.sort((a, b) => a[0] - b[0]).slice(0, 48);
          if (pt.graduated) token.graduated = true;
          exp.wsState = "terhubung (HP)";
          exp.wsDetail = "";
          exp.wsUpdates = (Number(exp.wsUpdates) || 0) + 1;
          exp.wsBytes = (Number(exp.wsBytes) || 0) + 700;
          exp.wsLastUpdateAt = nowMs;
          if (Number(pt.subs) > 0) exp.wsSubs = Number(pt.subs);
          accepted += 1;
        }
        if (accepted) {
          for (const exp of list) if (exp?.status === "running") labRecompute(exp);
          await labListWrite(list);
        }
        return res.json({ ok: true, accepted });
      }
      case "syncAuto": {
        const base = String(args.url || "").replace(/\/$/, "");
        const token = String(args.token || "");
        const local = {};
        for (const k of LOCAL_STORE_KEYS) {
          if (k === "sf-wallet-session") continue;
          const v = store.get(k);
          if (typeof v === "string" && v) local[k] = v;
        }
        const localAt = Number(store.get("sf-sync-at") || 0);
        let remote = null;
        const gr = await fetch(`${base}/api/sync`, { headers: { "x-sync-token": token } });
        if (gr.ok) remote = await gr.json().catch(() => null);
        else if (gr.status !== 404) return res.json({ ok: false, detail: `hub sinkron jawab ${gr.status}` });
        if (remote?.values && Number(remote.at) > localAt) {
          let n = 0;
          for (const [k, v] of Object.entries(remote.values)) {
            if (typeof v === "string" && k !== "sf-wallet-session") { store.set(k, v); n++; }
          }
          store.set("sf-sync-at", String(remote.at));
          await kvSave();
          return res.json({ ok: true, detail: `⬇️ tarik dari hub: ${n} data terbaru masuk Vercel` });
        }
        const at = Math.max(localAt, Date.now());
        const pr = await fetch(`${base}/api/sync`, { method: "POST", headers: { "content-type": "application/json", "x-sync-token": token }, body: JSON.stringify({ at, values: local }) });
        if (!pr.ok) return res.json({ ok: false, detail: `kirim ke hub gagal ${pr.status}` });
        store.set("sf-sync-at", String(at));
        return res.json({ ok: true, detail: "⬆️ kirim ke hub: data Vercel jadi terbaru" });
      }
      default:
        return res.json({ ok: false, error: `Action ${action} belum ada di relay Vercel.` });
    }
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 300) });
  }
}
