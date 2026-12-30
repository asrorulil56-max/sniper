// Relay sendiri Sniper Faster Simple untuk Vercel.
// WSS/HTTPS browser jalan langsung di Vercel; relay ini hanya
// meneruskan JSON-RPC ke RPC pilihan pengguna (Helius/publik)
// dan menyimpan mirror lokal di memori instance (opsional KV).
// Key Helius tidak ditulis di file ini: RPC URL datang dari
// kolom RPC di app, atau env HELIUS_RPC_URL di Vercel.
const store = globalThis.__sfStore || (globalThis.__sfStore = new Map());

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

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST saja" });
  const { action, args = {} } = req.body || {};
  try {
    switch (action) {
      case "rpcRelay":
        return res.json(await rpcForward(args.rpcUrl, args.method, args.params));
      case "testRpc": {
        const r = await rpcForward(args.rpcUrl, "getHealth", []);
        return res.json({ ok: !r.error, ...r });
      }
      case "loadLocalStore": {
        const entries = {};
        for (const k of args.keys || []) if (store.has(k)) entries[k] = store.get(k);
        return res.json({ ok: true, entriesJson: JSON.stringify(entries), entries });
      }
      case "saveLocalStore": {
        for (const [k, v] of Object.entries(args.entries || {})) store.set(k, v);
        if (args.key && typeof args.value === "string") store.set(args.key, args.value);
        return res.json({ ok: true });
      }
      case "solPrice": {
        const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd").then((x) => x.json()).catch(() => null);
        return res.json({ ok: !!r?.solana?.usd, usd: r?.solana?.usd ?? 0 });
      }
      case "syncAuto": {
        const base = String(args.url || "").replace(/\/$/, "");
        const token = String(args.token || "");
        const local = {};
        for (const [k, v] of store.entries()) if (k.startsWith("sf-") && k !== "sf-wallet-session") local[k] = v;
        const localAt = Number(store.get("sf-sync-at") || 0);
        let remote = null;
        const gr = await fetch(`${base}/api/sync`, { headers: { "x-sync-token": token } });
        if (gr.ok) remote = await gr.json().catch(() => null);
        else if (gr.status !== 404) return res.json({ ok: false, detail: `hub sinkron jawab ${gr.status}` });
        if (remote?.values && Number(remote.at) > localAt) {
          for (const [k, v] of Object.entries(remote.values)) if (typeof v === "string") store.set(k, v);
          store.set("sf-sync-at", String(remote.at));
          return res.json({ ok: true, detail: "⬇️ tarik dari hub: data terbaru masuk Vercel" });
        }
        const at = Math.max(localAt, Date.now());
        const pr = await fetch(`${base}/api/sync`, { method: "POST", headers: { "content-type": "application/json", "x-sync-token": token }, body: JSON.stringify({ at, values: local }) });
        if (!pr.ok) return res.json({ ok: false, detail: `kirim ke hub gagal ${pr.status}` });
        store.set("sf-sync-at", String(at));
        return res.json({ ok: true, detail: "⬆️ kirim ke hub: data Vercel jadi terbaru" });
      }
      case "labList":
        return res.json({ ok: true, listJson: "[]" });
      case "labActiveTokens":
        return res.json({ ok: true, tokensJson: "[]" });
      case "patternSummary":
        return res.json({ ok: false, error: "Kolektor pola server 24 jam hanya di ruangan Muse; di Vercel WSS/HTTPS browser jalan langsung." });
      default:
        return res.json({ ok: false, error: `Action ${action} belum ada di relay Vercel (server Muse tidak ikut).` });
    }
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e?.message || e).slice(0, 160) });
  }
}
