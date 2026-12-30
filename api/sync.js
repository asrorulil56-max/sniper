// Hub sinkron Muse <-> Vercel, tanpa Firebase.
// Token: env SYNC_TOKEN di Vercel (samakan dengan token di app).
// Penyimpanan awet bila Vercel KV terpasang (KV_REST_API_URL +
// KV_REST_API_TOKEN); tanpa KV, memori instance (bisa reset).
let memory = null;
async function kvGet() {
  const url = process.env.KV_REST_API_URL, tok = process.env.KV_REST_API_TOKEN;
  if (!url || !tok) return memory;
  const r = await fetch(`${url}/get/sf-sync-bundle`, { headers: { authorization: `Bearer ${tok}` } });
  const j = await r.json().catch(() => null);
  try { return j?.result ? JSON.parse(j.result) : null; } catch { return null; }
}
async function kvSet(bundle) {
  memory = bundle;
  const url = process.env.KV_REST_API_URL, tok = process.env.KV_REST_API_TOKEN;
  if (!url || !tok) return;
  await fetch(`${url}/set/sf-sync-bundle`, { method: "POST", headers: { authorization: `Bearer ${tok}` }, body: JSON.stringify(bundle) });
}
export default async function handler(req, res) {
  const expected = process.env.SYNC_TOKEN || "";
  if (!expected || req.headers["x-sync-token"] !== expected) return res.status(401).json({ error: "token sinkron salah / SYNC_TOKEN belum diset di Vercel" });
  if (req.method === "GET") {
    const bundle = await kvGet();
    if (!bundle) return res.status(404).json({ error: "belum ada bundle" });
    return res.status(200).json(bundle);
  }
  if (req.method === "POST") {
    const bundle = req.body;
    if (!bundle || typeof bundle !== "object" || !bundle.values) return res.status(400).json({ error: "bundle tidak valid" });
    const current = await kvGet();
    if (!current || Number(bundle.at) >= Number(current.at)) await kvSet(bundle);
    return res.status(200).json({ ok: true });
  }
  return res.status(405).json({ error: "method" });
}
