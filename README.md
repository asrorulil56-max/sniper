# Sniper Faster Simple — paket Vercel

Di Vercel, WSS/HTTPS browser (Helius, PublicNode, PumpPortal)
jalan langsung; relay Muse tidak dipakai. Relay sendiri ada di
`api/action.js` (meneruskan JSON-RPC ke RPC pilihanmu).

## Cara deploy
1. Upload folder ini ke GitHub (repo private disarankan).
2. Vercel → Add New Project → import repo → Deploy.
3. Buka URL Vercel, isi URL RPC Helius di Konfigurasi seperti biasa.
   Opsional env `HELIUS_RPC_URL` di Vercel → Settings → Environment
   Variables. Jangan tulis key di kode/repo.

## Beda dengan ruangan Muse
- WSS Helius/PumpPortal dari browser: jalan di Vercel.
- Kolektor pola server 24 jam + Lab server + data pola tersimpan:
  tetap di ruangan Muse, tidak ikut paket ini (serverless Vercel
  tidak jalan terus). Lab di Vercel memakai WSS browser saat
  halaman terbuka.
- Mirror penyimpanan relay Vercel hanya memori instance;
  localStorage browser tetap sumber utama di HP.

## Auto sinkron Muse <-> Vercel (tanpa Firebase)
1. Di Vercel: Settings > Environment Variables, tambah SYNC_TOKEN (bebas, minimal 8 karakter). Redeploy.
2. Awet: pasang Vercel KV (Storage) supaya bundle sinkron tidak reset; tanpa KV hub memakai memori instance.
3. Di app (Muse dan Vercel): Lab Riset > panel Sinkron, isi URL Vercel + token yang sama, tekan Auto sinkron sekarang.
Bundle terbaru menang; dompet real ikut bentuk terenkripsi PIN saja.
