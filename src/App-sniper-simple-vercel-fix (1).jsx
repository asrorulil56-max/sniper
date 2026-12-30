// @ts-nocheck
// Ruangan BARU "Sniper Faster Simple": basis persis file unggahan
// Aisyah App__2_.jsx.txt (standalone simple 28 Des malam, tanpa
// Firebase, tanpa analisa pola, tanpa multi dompet). Adaptasi
// hanya agar jalan di Space Muse: sfServerAction diarahkan ke
// typed actions server ruangan ini (relay/deteksi + mirror
// penyimpanan awet), export App bernama untuk main.tsx, dan
// @ts-nocheck karena file unggahan JSX tanpa tipe. Trial saldo
// custom + Ekuitas Bersih + RPC publik default apa adanya.
// ============================================================
// ⚡ SNIPER FASTER — JSX standalone terbaru (sinkron Space live
// 2026-12-28 malam).
//
// Versi simple: TANPA fitur analisa pola/kumpul data.
// - Saldo kas virtual trial bisa dicustom/diedit semaunya
//   kapan saja (ikon pensil di dekat saldo).
// - Ekuitas trial = Ekuitas Bersih nilai jual (price impact +
//   fee curve), sama dengan yang masuk saldo saat close.
// - RPC belum diset = otomatis RPC publik.
//
// GitHub + Vercel (server Muse diganti server sendiri):
// - GitHub = simpan kode saja (repo ini / file ini).
// - Vercel = yang menjalankan web + server api/action.js.
// - Key Helius JANGAN ditulis di file/repo ini dan jangan
//   pakai nama VITE_*. Isi di Vercel → project → Settings →
//   Environment Variables: HELIUS_API_KEY saja.
//   Server membaca key dari env; kolom RPC di app kosongkan.
// - Tampilan sama seperti Space (hijau gelap, teks terang
//   terbaca): CSS tema dibawa file ini sendiri, tidak
//   bergantung tema project host.
// - Tanpa server pun file ini jalan dari browser (RPC publik
//   otomatis, atau isi RPC manual di app), deteksi PumpPortal
//   + Helius Scan browser bila RPC Helius terpasang.
//
// Private key wallet hanya lokal terenkripsi PIN di browser
// ini, tidak pernah ke GitHub/Vercel/server mana pun.
// Penyimpanan standalone = localStorage browser domain ini
// (bukan database server Space), jadi data tidak pindah
// antar browser/HP dan bisa hilang bila data browser dibersihkan.
// Tutorial HP langkah demi langkah: README.md di paket
// sniper-faster-github.zip.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
// Paket Vercel: sama persis ruangan Muse, beda hanya shim ini.
// Action server ruangan diganti relay sendiri api/action.js di
// repo yang sama (termasuk Chat AI Lab: askAssistant/labAiSpec).
const spaceApi = new Proxy({}, { get: (_t, name) => async (args = {}) => {
  const r = await fetch("/api/action", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: String(name), args }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error || `api/action ${r.status}`);
  return j;
} });
const FIELDS = new Proxy({}, { get: () => new Proxy({}, { get: () => ({}) }) });

// --- Tema standalone (sama persis theme.css Space) ---
// File ini dipakai di project host yang temanya bisa apa saja,
// jadi variabel warna + gaya khusus app disuntik sendiri sekali.
// Tanpa ini var(--bg)/var(--text) kosong dan teks jadi tidak
// terbaca di atas latar host.
const SF_THEME_CSS = `
:root{color-scheme:dark;--bg:#06110b;--surface:#0c1a12;--surface2:#12241a;--text:#e8f5ec;--dim:#8fb59c;--border:#1e3a2a;--accent:#22e584;--on-accent:#04140b;--red:#ff5d5d;--yellow:#ffd166;--radius:14px}
body{background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.pb-main-safe{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 9rem)}
@keyframes pulse-dot{0%,100%{opacity:1}50%{opacity:.25}}
.live-dot{animation:pulse-dot 1.1s ease-in-out infinite}
.list-scroll{scrollbar-width:thin;scrollbar-color:var(--border) transparent;-webkit-overflow-scrolling:touch}
.list-scroll::-webkit-scrollbar{width:4px}
.list-scroll::-webkit-scrollbar-thumb{background:var(--border);border-radius:999px}
.sniper-btn{transition:transform .12s ease,filter .12s ease,box-shadow .25s ease;touch-action:manipulation;-webkit-tap-highlight-color:transparent;will-change:transform}
.sniper-btn:active:not(:disabled){transform:scale(.955);filter:brightness(1.18)}
.sniper-label{animation:sniper-pop .35s ease}
@keyframes sniper-pop{0%{transform:scale(.82)}55%{transform:scale(1.14)}100%{transform:scale(1)}}
.sniper-glow-yellow{animation:sniper-glow-yellow 1.6s ease-in-out infinite}
.sniper-glow-red{animation:sniper-glow-red 1.6s ease-in-out infinite}
@keyframes sniper-glow-yellow{0%,100%{box-shadow:0 0 0 0 rgba(255,209,102,0)}50%{box-shadow:0 0 20px 3px rgba(255,209,102,.45)}}
@keyframes sniper-glow-red{0%,100%{box-shadow:0 0 0 0 rgba(255,93,93,0)}50%{box-shadow:0 0 20px 3px rgba(255,93,93,.45)}}
.confirm-pop{animation:confirm-pop .18s ease}
@keyframes confirm-pop{from{opacity:0;transform:scale(.92) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
@media (prefers-reduced-motion:reduce){.live-dot,.sniper-label,.sniper-glow-yellow,.sniper-glow-red,.confirm-pop{animation:none}.sniper-btn{transition:none}.sniper-btn:active:not(:disabled){transform:none}}
`;
if (typeof document !== "undefined" && !document.getElementById("sf-theme")) {
  const sfStyle = document.createElement("style");
  sfStyle.id = "sf-theme";
  sfStyle.textContent = SF_THEME_CSS;
  document.head.appendChild(sfStyle);
}

// Kripto wallet burner di HP pengguna sendiri.
//
// Private key TIDAK PERNAH dikirim ke server app, chat, atau log:
// - Impor/generate + enkripsi (PIN -> PBKDF2 -> AES-GCM) jalan di
//   browser ini; yang disimpan hanya ciphertext-nya di localStorage HP ini.
// - Transaksi dibuat server dalam keadaan UNSIGNED (hanya alamat
//   publik yang dikirim), ditandatangani di sini dengan kunci yang
//   sedang terbuka di memori, lalu yang dikirim untuk broadcast
//   hanya transaksi yang sudah bertanda tangan.
// - Kunci terbuka hidup di memori halaman. Bila pengguna memilih
//   "simpan sesi login", secret key dienkripsi ulang dengan kunci
//   perangkat AES-GCM non-extractable di IndexedDB HP ini (bukan
//   PIN, bukan plaintext, tidak ke server), jadi app dibuka lagi
//   wallet langsung terbuka tanpa PIN. Tombol Kunci menghapus
//   sesi itu; siapa pun yang bisa membuka app di HP ini bisa
//   memakai wallet burner tersebut, jadi saldonya harus kecil.
//
// Ed25519 + base58 ditulis sendiri (BigInt) supaya tidak perlu
// library wallet besar; teruji terhadap vektor RFC 8032.
const B58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function base58Encode(bytes) {
    let zeros = 0;
    while (zeros < bytes.length && bytes[zeros] === 0)
        zeros++;
    let n = 0n;
    for (const b of bytes)
        n = (n << 8n) | BigInt(b);
    let out = "";
    while (n > 0n) {
        out = B58_ALPHABET[Number(n % 58n)] + out;
        n /= 58n;
    }
    return "1".repeat(zeros) + out;
}
function base58Decode(text) {
    const clean = text.trim();
    if (!clean)
        throw new Error("Kosong.");
    let n = 0n;
    for (const ch of clean) {
        const v = B58_ALPHABET.indexOf(ch);
        if (v < 0)
            throw new Error("Ada huruf yang bukan base58.");
        n = n * 58n + BigInt(v);
    }
    let zeros = 0;
    while (zeros < clean.length && clean[zeros] === "1")
        zeros++;
    const body = [];
    while (n > 0n) {
        body.unshift(Number(n & 0xffn));
        n >>= 8n;
    }
    return new Uint8Array([...new Array(zeros).fill(0), ...body]);
}
function isValidSolanaAddress(text) {
    try {
        return base58Decode(text).length === 32;
    }
    catch {
        return false;
    }
}
// --- Ed25519 (RFC 8032) ---
const P = (1n << 255n) - 19n;
const L = (1n << 252n) + 27742317777372353535851937790883648493n;
const mod = (a, m = P) => ((a % m) + m) % m;
function modPow(base, exp, m = P) {
    let result = 1n;
    let b = mod(base, m);
    let e = exp;
    while (e > 0n) {
        if (e & 1n)
            result = (result * b) % m;
        b = (b * b) % m;
        e >>= 1n;
    }
    return result;
}
const inv = (a) => modPow(a, P - 2n);
const D = mod(-121665n * inv(121666n));
const I = modPow(2n, (P - 1n) / 4n);
function xRecover(y) {
    const xx = mod((y * y - 1n) * inv(D * y * y + 1n));
    let x = modPow(xx, (P + 3n) / 8n);
    if (mod(x * x - xx) !== 0n)
        x = mod(x * I);
    if (x & 1n)
        x = P - x;
    return x;
}
const BY = mod(4n * inv(5n));
const B = { x: xRecover(BY), y: BY };
const IDENTITY = { x: 0n, y: 1n };
function pointAdd(p1, p2) {
    const t = mod(D * p1.x * p2.x * p1.y * p2.y);
    return {
        x: mod((p1.x * p2.y + p2.x * p1.y) * inv(1n + t)),
        y: mod((p1.y * p2.y + p1.x * p2.x) * inv(1n - t)),
    };
}
function scalarMult(point, scalar) {
    let result = IDENTITY;
    let addend = point;
    let s = scalar;
    while (s > 0n) {
        if (s & 1n)
            result = pointAdd(result, addend);
        addend = pointAdd(addend, addend);
        s >>= 1n;
    }
    return result;
}
function encodePoint(point) {
    const bytes = bigintToLe(point.y, 32);
    if (point.x & 1n)
        bytes[31] = (bytes[31] ?? 0) | 0x80;
    return bytes;
}
function bigintToLe(value, length) {
    const out = new Uint8Array(length);
    let v = value;
    for (let i = 0; i < length; i++) {
        out[i] = Number(v & 0xffn);
        v >>= 8n;
    }
    return out;
}
function leToBigint(bytes) {
    let v = 0n;
    for (let i = bytes.length - 1; i >= 0; i--)
        v = (v << 8n) | BigInt(bytes[i] ?? 0);
    return v;
}
async function sha512(data) {
    const buf = await crypto.subtle.digest("SHA-512", data);
    return new Uint8Array(buf);
}
function concatBytes(...parts) {
    const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
    let at = 0;
    for (const p of parts) {
        out.set(p, at);
        at += p.length;
    }
    return out;
}
async function keypairFromSeed(seed) {
    if (seed.length !== 32)
        throw new Error("Seed private key harus 32 byte.");
    const h = await sha512(seed);
    const aBytes = h.slice(0, 32);
    aBytes[0] = (aBytes[0] ?? 0) & 248;
    aBytes[31] = ((aBytes[31] ?? 0) & 63) | 64;
    const a = leToBigint(aBytes);
    const publicBytes = encodePoint(scalarMult(B, a));
    return {
        publicKey: base58Encode(publicBytes),
        secretKey: concatBytes(seed, publicBytes),
    };
}
async function generateBurnerKeypair() {
    return keypairFromSeed(crypto.getRandomValues(new Uint8Array(32)));
}
// Terima format ekspor Solflare/Phantom: base58 64 byte, base58
// 32 byte (seed), atau array JSON [1,2,...] 64/32 angka.
async function parsePrivateKey(text) {
    const clean = text.trim();
    if (!clean)
        throw new Error("Private key-nya kosong.");
    let bytes;
    if (clean.startsWith("[")) {
        let arr;
        try {
            arr = JSON.parse(clean);
        }
        catch {
            throw new Error("Format array JSON private key tidak valid.");
        }
        if (!Array.isArray(arr) || !arr.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)) {
            throw new Error("Format array JSON private key tidak valid.");
        }
        bytes = new Uint8Array(arr);
    }
    else {
        try {
            bytes = base58Decode(clean);
        }
        catch {
            throw new Error("Private key bukan base58 yang valid. Salin persis dari ekspor Solflare.");
        }
    }
    if (bytes.length === 32)
        return keypairFromSeed(bytes);
    if (bytes.length === 64) {
        const kp = await keypairFromSeed(bytes.slice(0, 32));
        // Separuh kedua harus public key dari seed-nya; kalau tidak
        // cocok, kuncinya rusak/salah salin — jangan dipakai.
        const expected = base58Decode(kp.publicKey);
        const given = bytes.slice(32);
        if (!expected.every((v, i) => v === given[i])) {
            throw new Error("Private key tidak cocok dengan alamat publiknya (salah salin/rusak).");
        }
        return kp;
    }
    throw new Error(`Private key terbaca ${bytes.length} byte, harusnya 64 byte (ekspor Solflare) atau 32 byte seed.`);
}
// Tanda tangan cepat: WebCrypto Ed25519 native (Chrome Android
// modern) ±1ms, kunci di-cache per wallet dan dihangatkan saat
// wallet dibuka, jadi hot path buy tidak membayar scalarMult
// bigint JS murni (puluhan ms di HP). Bila WebCrypto Ed25519
// tidak tersedia/gagal, jatuh ke implementasi JS di bawah —
// hasil tanda tangan identik (Ed25519 deterministik).
const edKeyCache = new Map();
function ed25519Key(keypair) {
    let cached = edKeyCache.get(keypair.publicKey);
    if (!cached) {
        // PKCS#8 DER untuk seed Ed25519: prefix tetap + seed 32 byte.
        const prefix = new Uint8Array([
            0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04,
            0x20,
        ]);
        const der = concatBytes(prefix, keypair.secretKey.slice(0, 32));
        cached = crypto.subtle.importKey("pkcs8", der, { name: "Ed25519" }, false, [
            "sign",
        ]);
        // Kegagalan import jangan di-cache selamanya.
        cached.catch(() => edKeyCache.delete(keypair.publicKey));
        edKeyCache.set(keypair.publicKey, cached);
    }
    return cached;
}
function warmSigner(keypair) {
    void ed25519Key(keypair).catch(() => { });
}
async function signMessage(keypair, message) {
    try {
        const key = await ed25519Key(keypair);
        const sig = await crypto.subtle.sign({ name: "Ed25519" }, key, message);
        return new Uint8Array(sig);
    }
    catch {
        /* WebCrypto Ed25519 tidak tersedia: JS murni di bawah. */
    }
    const seed = keypair.secretKey.slice(0, 32);
    const publicBytes = keypair.secretKey.slice(32);
    const h = await sha512(seed);
    const aBytes = h.slice(0, 32);
    aBytes[0] = (aBytes[0] ?? 0) & 248;
    aBytes[31] = ((aBytes[31] ?? 0) & 63) | 64;
    const a = leToBigint(aBytes);
    const prefix = h.slice(32);
    const r = mod(leToBigint(await sha512(concatBytes(prefix, message))), L);
    const rBytes = encodePoint(scalarMult(B, r));
    const k = mod(leToBigint(await sha512(concatBytes(rBytes, publicBytes, message))), L);
    const s = mod(r + k * a, L);
    return concatBytes(rBytes, bigintToLe(s, 32));
}
// Tanda tangani transaksi Solana serialized (legacy / v0) yang
// dibuat server: cari slot tanda tangan alamat kita di daftar
// signer, tanda tangani message-nya, sisipkan tanda tangannya.
async function signSerializedTx(keypair, txBytes) {
    let at = 0;
    const readCompact = () => {
        let value = 0;
        let shift = 0;
        for (;;) {
            const byte = txBytes[at++];
            if (byte === undefined)
                throw new Error("Transaksi tidak valid.");
            value |= (byte & 0x7f) << shift;
            if (!(byte & 0x80))
                return value;
            shift += 7;
            if (shift > 28)
                throw new Error("Transaksi tidak valid.");
        }
    };
    const sigCount = readCompact();
    const sigStart = at;
    at += sigCount * 64;
    const messageStart = at;
    const message = txBytes.slice(messageStart);
    // Message: [versi?] header(3) compact(jumlah akun) kunci akun...
    let mAt = 0;
    const first = message[mAt];
    if (first === undefined)
        throw new Error("Transaksi tidak valid.");
    if (first & 0x80)
        mAt++; // versioned (v0)
    const numSigners = message[mAt] ?? 0;
    mAt += 3;
    let keyCount = 0;
    let shift = 0;
    for (;;) {
        const byte = message[mAt++];
        if (byte === undefined)
            throw new Error("Transaksi tidak valid.");
        keyCount |= (byte & 0x7f) << shift;
        if (!(byte & 0x80))
            break;
        shift += 7;
    }
    const ourKey = base58Decode(keypair.publicKey);
    let signerIndex = -1;
    for (let i = 0; i < Math.min(numSigners, keyCount); i++) {
        const key = message.slice(mAt + i * 32, mAt + i * 32 + 32);
        if (key.length === 32 && key.every((v, j) => v === ourKey[j])) {
            signerIndex = i;
            break;
        }
    }
    if (signerIndex < 0 || signerIndex >= sigCount) {
        throw new Error("Transaksi ini bukan untuk alamat wallet burner kamu, dibatalkan.");
    }
    const signature = await signMessage(keypair, message);
    const out = txBytes.slice();
    out.set(signature, sigStart + signerIndex * 64);
    return out;
}
const toB64 = (bytes) => {
    let bin = "";
    for (const b of bytes)
        bin += String.fromCharCode(b);
    return btoa(bin);
};
const fromB64 = (text) => new Uint8Array([...atob(text)].map((c) => c.charCodeAt(0)));
async function pinKey(pin, salt, iterations) {
    const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: salt, iterations }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function encryptWallet(keypair, pin) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const iterations = 310_000;
    const key = await pinKey(pin, salt, iterations);
    const plain = new TextEncoder().encode(base58Encode(keypair.secretKey));
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, plain);
    return {
        v: 1,
        publicKey: keypair.publicKey,
        salt: toB64(salt),
        iv: toB64(iv),
        ciphertext: toB64(new Uint8Array(cipher)),
        iterations,
        createdAt: Date.now(),
    };
}
async function decryptWallet(encrypted, pin) {
    const key = await pinKey(pin, fromB64(encrypted.salt), encrypted.iterations);
    let plain;
    try {
        plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(encrypted.iv) }, key, fromB64(encrypted.ciphertext));
    }
    catch {
        throw new Error("PIN salah (atau data wallet rusak). Coba lagi ya.");
    }
    const keypair = await parsePrivateKey(new TextDecoder().decode(plain));
    if (keypair.publicKey !== encrypted.publicKey) {
        throw new Error("Data wallet tidak cocok dengan alamatnya, dibatalkan.");
    }
    return keypair;
}
// --- Sesi login tersimpan di HP ini (tanpa PIN saat dibuka lagi) ---
//
// Secret key dienkripsi AES-GCM dengan kunci perangkat acak yang
// dibuat non-extractable dan disimpan di IndexedDB origin ini;
// ciphertext-nya di localStorage. Kunci perangkat tidak bisa
// diekspor/dibaca sebagai byte oleh JS, dan private key tidak
// pernah plaintext atau dikirim ke server. Konsekuensinya sama
// seperti "tetap login" di app lain: siapa pun yang bisa membuka
// app di HP/browser ini bisa memakai wallet burner-nya, jadi
// tombol Kunci menghapus blob + kunci perangkat sekaligus.
const SESSION_BLOB_KEY = "sf-wallet-session";
const SESSION_DB = "sf-wallet-session-db";
const SESSION_STORE = "keys";
const KV_STORE = "kv";
const SESSION_KEY_ID = "device-key";
const SESSION_RAW_KEY = "sf-wallet-session-key";
// Semua operasi sesi diserialkan: simpan/muat/hapus yang jalan
// bersamaan dulu bisa saling menimpa kunci perangkat + blob
// sehingga verifikasi gagal dan sesi disebut belum tersimpan.
let sessionQueue = Promise.resolve();
function queueSession(fn) {
    const run = sessionQueue.then(fn, fn);
    sessionQueue = run.catch(() => { });
    return run;
}
function openSessionDb() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(SESSION_DB, 2);
        req.onupgradeneeded = () => {
            if (!req.result.objectStoreNames.contains(SESSION_STORE)) {
                req.result.createObjectStore(SESSION_STORE);
            }
            if (!req.result.objectStoreNames.contains(KV_STORE)) {
                req.result.createObjectStore(KV_STORE);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error("IndexedDB gagal dibuka."));
    });
}
async function idbDeviceKey(mode, key) {
    const db = await openSessionDb();
    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(SESSION_STORE, mode === "get" ? "readonly" : "readwrite");
            const store = tx.objectStore(SESSION_STORE);
            const req = mode === "get"
                ? store.get(SESSION_KEY_ID)
                : mode === "put"
                    ? store.put(key, SESSION_KEY_ID)
                    : store.delete(SESSION_KEY_ID);
            let result = null;
            req.onsuccess = () => {
                result = mode === "get" ? (req.result ?? null) : null;
            };
            // WAJIB tunggu tx.oncomplete: resolve di req.onsuccess lalu
            // db.close() bisa membatalkan put sebelum commit — itu sebab
            // kunci perangkat sesi hilang dan sesi tidak pernah tersimpan.
            tx.oncomplete = () => resolve(result);
            req.onerror = () => reject(req.error ?? new Error("IndexedDB gagal."));
            tx.onerror = () => reject(tx.error ?? new Error("IndexedDB gagal."));
            tx.onabort = () => reject(tx.error ?? new Error("IndexedDB dibatalkan."));
        });
    }
    finally {
        db.close();
    }
}
function hasWalletSession() {
    try {
        return !!localStorage.getItem(SESSION_BLOB_KEY);
    }
    catch {
        return false;
    }
}
// Mirror persisten: localStorage di iframe app bisa dibersihkan
// browser antar reload, jadi nilai penting (wallet terenkripsi,
// RPC, centang sesi, blob sesi) juga disimpan di IndexedDB origin
// yang sama dan dipulihkan saat localStorage kosong. Tetap lokal
// di HP ini, tidak pernah ke server.
async function mirrorLocal(key, value) {
    try {
        if (value === null)
            localStorage.removeItem(key);
        else
            localStorage.setItem(key, value);
    }
    catch {
        /* IndexedDB di bawah tetap dicoba */
    }
    try {
        const db = await openSessionDb();
        try {
            await new Promise((resolve, reject) => {
                const tx = db.transaction(KV_STORE, "readwrite");
                const store = tx.objectStore(KV_STORE);
                const req = value === null ? store.delete(key) : store.put(value, key);
                // Tunggu commit transaksi, bukan cuma request sukses,
                // supaya db.close() tidak membatalkan tulisannya.
                tx.oncomplete = () => resolve();
                req.onerror = () => reject(req.error ?? new Error("IndexedDB gagal."));
                tx.onerror = () => reject(tx.error ?? new Error("IndexedDB gagal."));
                tx.onabort = () => reject(tx.error ?? new Error("IndexedDB dibatalkan."));
            });
        }
        finally {
            db.close();
        }
    }
    catch {
        /* localStorage mungkin masih menyimpan */
    }
    try {
        await navigator.storage?.persist?.();
    }
    catch {
        /* abaikan */
    }
}
async function loadMirror(key) {
    try {
        const local = localStorage.getItem(key);
        if (local !== null)
            return local;
    }
    catch {
        /* lanjut IndexedDB */
    }
    try {
        const db = await openSessionDb();
        try {
            const value = await new Promise((resolve, reject) => {
                const tx = db.transaction(KV_STORE, "readonly");
                const req = tx.objectStore(KV_STORE).get(key);
                let result = null;
                req.onsuccess = () => {
                    result = typeof req.result === "string" ? req.result : null;
                };
                tx.oncomplete = () => resolve(result);
                req.onerror = () => reject(req.error ?? new Error("IndexedDB gagal."));
                tx.onerror = () => reject(tx.error ?? new Error("IndexedDB gagal."));
            });
            if (value !== null) {
                try {
                    localStorage.setItem(key, value);
                }
                catch {
                    /* nilai tetap dikembalikan ke pemanggil */
                }
            }
            return value;
        }
        finally {
            db.close();
        }
    }
    catch {
        return null;
    }
}
function saveWalletSession(keypair) {
    return queueSession(async () => {
        let deviceKey = null;
        let keyMode = "idb";
        try {
            deviceKey = await idbDeviceKey("get");
            if (!deviceKey) {
                deviceKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
                    "encrypt",
                    "decrypt",
                ]);
                await idbDeviceKey("put", deviceKey);
                // Verifikasi kunci benar-benar awet terbaca ulang.
                if (!(await idbDeviceKey("get")))
                    throw new Error("kunci perangkat tidak terbaca ulang");
            }
        }
        catch {
            // Browser/iframe menolak CryptoKey di IndexedDB: cadangan
            // bahan kunci AES lokal di HP ini saja (tidak ke server).
            deviceKey = null;
        }
        if (!deviceKey) {
            keyMode = "raw";
            const raw = crypto.getRandomValues(new Uint8Array(32));
            await mirrorLocal(SESSION_RAW_KEY, toB64(raw));
            const check = await loadMirror(SESSION_RAW_KEY);
            if (check !== toB64(raw))
                throw new Error("penyimpanan lokal HP menolak menyimpan sesi");
            deviceKey = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
                "encrypt",
                "decrypt",
            ]);
        }
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const plain = new TextEncoder().encode(base58Encode(keypair.secretKey));
        const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, deviceKey, plain);
        const blob = {
            v: 1,
            publicKey: keypair.publicKey,
            iv: toB64(iv),
            ciphertext: toB64(new Uint8Array(cipher)),
            savedAt: Date.now(),
            keyMode,
        };
        const rawBlob = JSON.stringify(blob);
        await mirrorLocal(SESSION_BLOB_KEY, rawBlob);
        if ((await loadMirror(SESSION_BLOB_KEY)) !== rawBlob) {
            throw new Error("blob sesi tidak terbaca ulang dari penyimpanan lokal");
        }
        return rawBlob;
    });
}
function clearWalletSession() {
    return queueSession(async () => {
        await mirrorLocal(SESSION_BLOB_KEY, null);
        await mirrorLocal(SESSION_RAW_KEY, null);
        try {
            await idbDeviceKey("delete");
        }
        catch {
            /* blob sudah terhapus; kunci perangkat yatim tidak berguna */
        }
    });
}
// Kembalikan keypair dari sesi tersimpan, atau null bila tidak
// ada/rusak/tidak cocok. Blob ciphertext boleh dipulihkan dari
// server Space (externalBlob) bila penyimpanan lokal dibersihkan,
// tapi kunci pembukanya tetap hanya ada di HP ini. Kegagalan
// baca TIDAK menghapus sesi (dulu penghapusan otomatis saat
// verifikasi gagal ikut menghancurkan sesi yang baru disimpan).
function loadWalletSession(publicKey, externalBlob) {
    return queueSession(async () => {
        try {
            let raw = await loadMirror(SESSION_BLOB_KEY);
            if (!raw && externalBlob) {
                raw = externalBlob;
                await mirrorLocal(SESSION_BLOB_KEY, raw);
            }
            if (!raw)
                return null;
            const blob = JSON.parse(raw);
            if (blob.v !== 1 || blob.publicKey !== publicKey)
                return null;
            let deviceKey = null;
            if (blob.keyMode !== "raw") {
                deviceKey = await idbDeviceKey("get").catch(() => null);
            }
            if (!deviceKey) {
                const rawKey = await loadMirror(SESSION_RAW_KEY);
                if (rawKey) {
                    deviceKey = await crypto.subtle.importKey("raw", fromB64(rawKey), "AES-GCM", false, ["encrypt", "decrypt"]);
                }
            }
            if (!deviceKey)
                return null;
            const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(blob.iv) }, deviceKey, fromB64(blob.ciphertext));
            const keypair = await parsePrivateKey(new TextDecoder().decode(plain));
            return keypair.publicKey === publicKey ? keypair : null;
        }
        catch {
            return null;
        }
    });
}
// Alamat associated token account (ATA) wallet untuk satu
// mint: PDA program ATA dengan seed [owner, tokenProgram, mint].
// Dipakai tombol Send token untuk menemukan/membuat akun token
// tujuan. Bump dicari 255 turun sampai hash-nya di luar kurva
// Ed25519 (syarat PDA).
const ATA_PROGRAM = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
function isOnCurve(bytes) {
    const masked = bytes.slice();
    masked[31] = (masked[31] ?? 0) & 0x7f;
    const y = leToBigint(masked);
    if (y >= P)
        return false;
    const yy = mod(y * y);
    const denom = mod(D * yy + 1n);
    if (denom === 0n)
        return false;
    const xx = mod(mod(yy - 1n) * inv(denom));
    if (xx === 0n)
        return true;
    // Kriteria Euler: xx residu kuadratik mod P <=> titik ada.
    return modPow(xx, (P - 1n) / 2n) === 1n;
}
async function deriveAssociatedTokenAddress(owner, mint, tokenProgramId) {
    const seeds = [base58Decode(owner), base58Decode(tokenProgramId), base58Decode(mint)];
    const programBytes = base58Decode(ATA_PROGRAM);
    const marker = new TextEncoder().encode("ProgramDerivedAddress");
    for (let bump = 255; bump >= 1; bump--) {
        const data = concatBytes(...seeds, new Uint8Array([bump]), programBytes, marker);
        const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
        if (!isOnCurve(hash))
            return base58Encode(hash);
    }
    throw new Error("Gagal menurunkan alamat token tujuan.");
}
// Sisipkan instruksi tip (transfer SOL ke tip account Jito)
// ke transaksi UNSIGNED legacy/v0-tanpa-ALT sebelum
// ditandatangani, untuk kirim multi-jalur Sniper Faster.
// Signature akhir sama di semua jalur broadcast, jadi tidak
// bisa dobel buy. Mengembalikan null bila format transaksi
// tidak aman dimodifikasi (mis. ada address lookup table).
function addTipInstruction(txBytes, payerPublicKey, tipAccount, lamports) {
    try {
        let at = 0;
        const readCompact = () => {
            let value = 0;
            let shift = 0;
            for (;;) {
                const byte = txBytes[at++];
                if (byte === undefined)
                    throw new Error("tx");
                value |= (byte & 0x7f) << shift;
                if (!(byte & 0x80))
                    return value;
                shift += 7;
                if (shift > 28)
                    throw new Error("tx");
            }
        };
        const sigCount = readCompact();
        at += sigCount * 64;
        const message = txBytes.slice(at);
        let m = 0;
        const versioned = ((message[m] ?? 0) & 0x80) !== 0;
        if (versioned)
            m++;
        const numSigners = message[m] ?? 0;
        const numReadonlySigned = message[m + 1] ?? 0;
        let numReadonlyUnsigned = message[m + 2] ?? 0;
        m += 3;
        const readMsgCompact = () => {
            let value = 0;
            let shift = 0;
            for (;;) {
                const byte = message[m++];
                if (byte === undefined)
                    throw new Error("msg");
                value |= (byte & 0x7f) << shift;
                if (!(byte & 0x80))
                    return value;
                shift += 7;
                if (shift > 28)
                    throw new Error("msg");
            }
        };
        const keyCount = readMsgCompact();
        const keys = [];
        for (let i = 0; i < keyCount; i++) {
            keys.push(message.slice(m, m + 32));
            m += 32;
        }
        const blockhash = message.slice(m, m + 32);
        m += 32;
        const ixCount = readMsgCompact();
        const ixs = [];
        for (let i = 0; i < ixCount; i++) {
            const program = message[m++] ?? 0;
            const accCount = readMsgCompact();
            const accounts = [];
            for (let j = 0; j < accCount; j++)
                accounts.push(message[m++] ?? 0);
            const dataLen = readMsgCompact();
            const data = message.slice(m, m + dataLen);
            m += dataLen;
            ixs.push({ program, accounts, data });
        }
        if (versioned) {
            const lookups = readMsgCompact();
            if (lookups > 0)
                return null; // ALT: indeks bergeser, jangan utak-atik
        }
        const payerBytes = base58Decode(payerPublicKey);
        const payerIndex = keys.findIndex((k) => k.every((b, i) => b === payerBytes[i]));
        if (payerIndex < 0 || payerIndex >= numSigners)
            return null;
        const tipBytes = base58Decode(tipAccount);
        const systemBytes = new Uint8Array(32);
        const findKey = (target) => keys.findIndex((k) => k.every((b, i) => b === target[i]));
        // Tip account harus writable non-signer: sisipkan sebelum
        // bagian readonly unsigned, geser indeks sesudahnya.
        let tipIndex = findKey(tipBytes);
        if (tipIndex < 0) {
            const insertAt = keys.length - numReadonlyUnsigned;
            keys.splice(insertAt, 0, tipBytes);
            for (const ix of ixs) {
                if (ix.program >= insertAt)
                    ix.program++;
                ix.accounts = ix.accounts.map((a) => (a >= insertAt ? a + 1 : a));
            }
            tipIndex = insertAt;
        }
        let systemIndex = findKey(systemBytes);
        if (systemIndex < 0) {
            keys.push(systemBytes);
            systemIndex = keys.length - 1;
            numReadonlyUnsigned++;
        }
        const data = new Uint8Array(12);
        const view = new DataView(data.buffer);
        view.setUint32(0, 2, true); // SystemProgram::Transfer
        view.setBigUint64(4, BigInt(Math.round(lamports)), true);
        ixs.push({ program: systemIndex, accounts: [payerIndex, tipIndex], data });
        const compact = (value) => {
            const out = [];
            let v = value;
            for (;;) {
                const byte = v & 0x7f;
                v >>= 7;
                if (v === 0) {
                    out.push(byte);
                    break;
                }
                out.push(byte | 0x80);
            }
            return out;
        };
        const parts = [];
        if (versioned)
            parts.push(0x80);
        parts.push(numSigners, numReadonlySigned, numReadonlyUnsigned);
        parts.push(...compact(keys.length));
        for (const k of keys)
            parts.push(...k);
        parts.push(...blockhash);
        parts.push(...compact(ixs.length));
        for (const ix of ixs) {
            parts.push(ix.program, ...compact(ix.accounts.length), ...ix.accounts);
            parts.push(...compact(ix.data.length), ...ix.data);
        }
        const newMessage = new Uint8Array(parts);
        const out = new Uint8Array(1 + sigCount * 64 + newMessage.length);
        out[0] = sigCount;
        out.set(newMessage, 1 + sigCount * 64);
        return out;
    }
    catch {
        return null;
    }
}
// --- Template transaksi buy pump.fun lokal (buy_v3) ---
// Format siap sebelum koin lahir: saat mint muncul app tinggal
// menurunkan PDA mint-spesifik, isi jumlah + blockhash cache,
// tanda tangan, broadcast. Nol request buat-transaksi ke
// PumpPortal di hot path (dulu 345-440ms dari sandbox).
// Layout buy_v3 diverifikasi 2026-12-28 dari tx create_v2
// onchain (17 akun, discriminator sha256("global:buy_v3"))
// dan simulasi template ini sukses (err null, 53.265 CU
// termasuk buat ATA). Akun statis (global, event authority,
// fee config) + buyback fee recipient dari dokumentasi pump
// (pumpdocs.fun/docs/buy + /fee-recipients).
const PUMP_PROGRAM_ID = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
const WSOL_MINT = "So11111111111111111111111111111111111111112";
const SPL_TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const SYSTEM_PROGRAM_ID = "11111111111111111111111111111111";
const COMPUTE_BUDGET_PROGRAM = "ComputeBudget111111111111111111111111111111";
const PUMP_GLOBAL = "4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf";
const PUMP_EVENT_AUTHORITY = "Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1";
const PUMP_FEE_CONFIG = "8Wf5TiAheLUqBrKXeYg2JtAFFMWtKdG2BSFgqUcPVwTt";
// Buyback fee recipient resmi pump (8 alamat, diacak).
const PUMP_BUYBACK_RECIPIENTS = [
    "5YxQFdt3Tr9zJLvkFccqXVUwhdTWJQc1fFg2YPbxvxeD",
    "9M4giFFMxmFGXtc3feFzRai56WbBqehoSeRE5GK7gf7",
    "GXPFM2caqTtQYC2cJ5yJRi9VDkpsYZXzYdwYpGnLmtDL",
    "3BpXnfJaUTiwXnJNe7Ej1rcbzqTTQUvLShZaWazebsVR",
    "5cjcW9wExnJJiqgLjq7DEG75Pm6JBgE1hNv4B2vHXUW6",
    "EHAAiTxcdDwQ3U4bU6YcMsQGaekdzLS3B5SmYo46kJtL",
    "5eHhjP8JaYkz83CWwvGU2uMUXefd3AazWGx4gpcuEEYD",
    "A7hAgCzFw14fejgCp387JUJRMNyz4j89JKnhtKU8piqW",
];
// Tip account resmi Helius Sender (dokumentasi Sender
// 2026-12-28): tip ke salah satu akun ini + priority fee
// wajib supaya Sender menerima transaksi.
const HELIUS_SENDER_TIP_ACCOUNTS = [
    "4ACfpUFoaSD9bfPdeu6DBt89gB6ENTeHBXCAi87NhDEE",
    "D2L6yPZ2FmmmTKPgzaMKdhu6EWZcTpLy1Vhx8uvZe7NZ",
    "9bnz4RShgq1hAnLnZbP8kbgBg1kEmcJBYQq3gQbmnSta",
    "5VY91ws6B2hMmBFRsXkoAAdsPHBJwRfBht4DXox3xkwn",
    "2nyhqdwKcJZR2vcqCyrYsaPVdAnFoJjiksCXJ7hfEYgD",
    "2q5pghRs6arqVjRvT5gfgWfWcHWmw1ZuCzphgd5KfWGJ",
    "wyvPkWjVZz1M8fHQnMMCDTQDbkManefNNhweYk5WkcF",
    "3KCKozbAaF75qEU33jtzozcJ29yJuaLJTy2jFdzUY8bT",
    "4vieeGHPYPG2MmyPRcYjdiDmmhN3ww7hsFNap8pVN3Ey",
    "4TQLFNWK8AovT1gFvda5jfw2oJeRMKEmw7aH6MGBJ3or",
];
async function derivePda(seeds, programId) {
    const programBytes = base58Decode(programId);
    const marker = new TextEncoder().encode("ProgramDerivedAddress");
    for (let bump = 255; bump >= 1; bump--) {
        const data = concatBytes(...seeds, new Uint8Array([bump]), programBytes, marker);
        const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
        if (!isOnCurve(hash))
            return base58Encode(hash);
    }
    throw new Error("Gagal menurunkan PDA.");
}
// Cache PDA yang hanya tergantung wallet (assoc quote user +
// user volume accumulator): diturunkan sekali, hot path
// tinggal PDA mint-spesifik.
const walletPdaCache = new Map();
function walletPdas(user) {
    let cached = walletPdaCache.get(user);
    if (!cached) {
        cached = (async () => ({
            assocQuoteUser: await deriveAssociatedTokenAddress(user, WSOL_MINT, SPL_TOKEN_PROGRAM),
            userVolumeAccumulator: await derivePda([new TextEncoder().encode("user_volume_accumulator"), base58Decode(user)], PUMP_PROGRAM_ID),
        }))();
        walletPdaCache.set(user, cached);
    }
    return cached;
}
// Bangun transaksi buy unsigned legacy dari template lokal.
// tips: transfer SOL tip (Jito dan/atau Helius Sender) ikut
// di transaksi yang sama, jadi signature sama di semua jalur
// broadcast dan tidak mungkin dobel beli.
async function buildPumpBuyTemplateTx(args) {
    const enc = (s) => new TextEncoder().encode(s);
    const bondingCurve = await derivePda([enc("bonding-curve"), base58Decode(args.mint)], PUMP_PROGRAM_ID);
    const [assocBaseBondingCurve, assocQuoteBondingCurve, userAta, wallet] = await Promise.all([
        deriveAssociatedTokenAddress(bondingCurve, args.mint, TOKEN_2022_PROGRAM_ID),
        deriveAssociatedTokenAddress(bondingCurve, WSOL_MINT, SPL_TOKEN_PROGRAM),
        deriveAssociatedTokenAddress(args.user, args.mint, TOKEN_2022_PROGRAM_ID),
        walletPdas(args.user),
    ]);
    const buyback = PUMP_BUYBACK_RECIPIENTS[Math.floor(Math.random() * PUMP_BUYBACK_RECIPIENTS.length)] ??
        PUMP_BUYBACK_RECIPIENTS[0] ??
        "";
    // Batas CU ketat: simulasi template 53.265 CU termasuk buat
    // ATA; 100rb memberi ruang init user volume accumulator
    // tanpa membengkakkan rank fee/CU.
    const CU_LIMIT = 100_000;
    const cuPriceMicroLamports = args.priorityFeeLamports > 0
        ? Math.max(1, Math.round((args.priorityFeeLamports * 1_000_000) / CU_LIMIT))
        : 0;
    const cuLimitData = new Uint8Array(5);
    cuLimitData[0] = 2;
    new DataView(cuLimitData.buffer).setUint32(1, CU_LIMIT, true);
    const cuPriceData = new Uint8Array(9);
    cuPriceData[0] = 3;
    new DataView(cuPriceData.buffer).setBigUint64(1, BigInt(cuPriceMicroLamports), true);
    const buyData = new Uint8Array(24);
    buyData.set([0x07, 0x05, 0x1d, 0xc4, 0xf5, 0x17, 0x65, 0x50]); // buy_v3
    new DataView(buyData.buffer).setBigUint64(8, args.tokenAmountRaw, true);
    new DataView(buyData.buffer).setBigUint64(16, args.maxSolLamports, true);
    const ixs = [
        { program: COMPUTE_BUDGET_PROGRAM, accounts: [], data: cuLimitData },
        { program: COMPUTE_BUDGET_PROGRAM, accounts: [], data: cuPriceData },
        {
            program: ATA_PROGRAM,
            accounts: [
                { key: args.user, signer: true, writable: true },
                { key: userAta, writable: true },
                { key: args.user },
                { key: args.mint },
                { key: SYSTEM_PROGRAM_ID },
                { key: TOKEN_2022_PROGRAM_ID },
            ],
            data: new Uint8Array([1]), // create idempotent
        },
        {
            program: PUMP_PROGRAM_ID,
            accounts: [
                { key: PUMP_GLOBAL },
                { key: args.mint },
                { key: WSOL_MINT },
                { key: TOKEN_2022_PROGRAM_ID },
                { key: SPL_TOKEN_PROGRAM },
                { key: bondingCurve, writable: true },
                { key: assocBaseBondingCurve, writable: true },
                { key: assocQuoteBondingCurve, writable: true },
                { key: args.user, signer: true, writable: true },
                { key: userAta, writable: true },
                { key: wallet.assocQuoteUser, writable: true },
                { key: wallet.userVolumeAccumulator, writable: true },
                { key: PUMP_FEE_CONFIG },
                { key: buyback, writable: true },
                { key: SYSTEM_PROGRAM_ID },
                { key: PUMP_EVENT_AUTHORITY },
                { key: PUMP_PROGRAM_ID },
            ],
            data: buyData,
        },
    ];
    for (const tip of args.tips) {
        if (!(tip.lamports > 0) || !tip.account)
            continue;
        const data = new Uint8Array(12);
        const view = new DataView(data.buffer);
        view.setUint32(0, 2, true); // SystemProgram::Transfer
        view.setBigUint64(4, BigInt(Math.round(tip.lamports)), true);
        ixs.push({
            program: SYSTEM_PROGRAM_ID,
            accounts: [
                { key: args.user, signer: true, writable: true },
                { key: tip.account, writable: true },
            ],
            data,
        });
    }
    // Susun pesan legacy: signer+writable dulu, lalu writable,
    // lalu readonly (urutan wajib format transaksi Solana).
    const metas = new Map();
    const addMeta = (key, signer = false, writable = false) => {
        const m = metas.get(key) ?? { signer: false, writable: false };
        m.signer = m.signer || signer;
        m.writable = m.writable || writable;
        metas.set(key, m);
    };
    addMeta(args.user, true, true);
    for (const ix of ixs) {
        for (const a of ix.accounts)
            addMeta(a.key, !!a.signer, !!a.writable);
        addMeta(ix.program);
    }
    const keys = [...metas.entries()]
        .sort((a, b) => Number(b[1].signer) - Number(a[1].signer) || Number(b[1].writable) - Number(a[1].writable))
        .map(([k]) => k);
    const indexOf = new Map(keys.map((k, i) => [k, i]));
    const numSigners = keys.filter((k) => metas.get(k)?.signer).length;
    const numReadonlySigned = keys.filter((k) => metas.get(k)?.signer && !metas.get(k)?.writable).length;
    const numReadonlyUnsigned = keys.filter((k) => !metas.get(k)?.signer && !metas.get(k)?.writable).length;
    const compact = (n) => {
        const out = [];
        let v = n;
        for (;;) {
            const byte = v & 0x7f;
            v >>= 7;
            if (!v) {
                out.push(byte);
                break;
            }
            out.push(byte | 0x80);
        }
        return out;
    };
    const message = [numSigners, numReadonlySigned, numReadonlyUnsigned, ...compact(keys.length)];
    for (const k of keys)
        message.push(...base58Decode(k));
    message.push(...base58Decode(args.blockhash), ...compact(ixs.length));
    for (const ix of ixs) {
        message.push(indexOf.get(ix.program) ?? 0, ...compact(ix.accounts.length));
        for (const a of ix.accounts)
            message.push(indexOf.get(a.key) ?? 0);
        message.push(...compact(ix.data.length), ...ix.data);
    }
    const out = new Uint8Array(1 + 64 + message.length);
    out[0] = 1;
    out.set(message, 65);
    return out;
}

// --- Pengganti action server Space: semua dari browser ---
// Standalone tidak punya server Muse, jadi jalur yang di Space
// lewat server di sini langsung dari browser: penyimpanan
// localStorage, harga bonding curve PublicNode/RPC pengguna,
// dompet RPC, riwayat dev pump.fun, Helius Scan (bila RPC
// Helius terpasang) untuk deteksi, bundle/Sender langsung.
// Private key tetap hanya lokal terenkripsi PIN.
const SF_PUBLIC_RPC = "https://solana-rpc.publicnode.com";
const SF_PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
const SF_WSOL = "So11111111111111111111111111111111111111112";
async function sfRpc(url, method, params, timeoutMs = 6000) {
  const startedAt = Date.now();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.error) {
    throw new Error(data?.error?.message || ("RPC HTTP " + res.status));
  }
  return { result: data?.result, host: new URL(url).hostname, ms: Date.now() - startedAt };
}
function sfUrls(rpcUrl) {
  const urls = [];
  try {
    const u = new URL(String(rpcUrl || "").trim());
    if (u.protocol === "https:") urls.push(u.toString());
  } catch {}
  if (!urls.includes(SF_PUBLIC_RPC)) urls.push(SF_PUBLIC_RPC);
  return urls;
}
async function sfRpcAny(rpcUrl, method, params, timeoutMs = 6000) {
  let lastError;
  for (const url of sfUrls(rpcUrl)) {
    try { return await sfRpc(url, method, params, timeoutMs); }
    catch (e) { lastError = e; }
  }
  throw lastError || new Error("RPC gagal");
}
function sfB64Bytes(b64) {
  const raw = atob(b64 || "");
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}
async function sfCurve(mint) {
  return derivePda([new TextEncoder().encode("bonding-curve"), base58Decode(mint)], SF_PUMP_PROGRAM);
}
function sfCurvePrice(bytes) {
  if (!bytes || bytes.length < 49) return { priceSol: 0, complete: false, mayhem: null, liquiditySol: -1, virtualSol: 0, virtualTokenUi: 0, realSol: 0 };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const virtualToken = Number(view.getBigUint64(8, true));
  const virtualSol = Number(view.getBigUint64(16, true));
  return {
    priceSol: virtualToken > 0 ? virtualSol / 1e9 / (virtualToken / 1e6) : 0,
    complete: bytes[48] !== 0,
    mayhem: bytes.length > 81 ? bytes[81] !== 0 : null,
    liquiditySol: bytes.length >= 40 ? Number(view.getBigUint64(32, true)) / 1e9 : -1,
    virtualSol: virtualSol / 1e9,
    virtualTokenUi: virtualToken / 1e6,
    realSol: bytes.length >= 40 ? Number(view.getBigUint64(32, true)) / 1e9 : 0,
  };
}
async function sfDexPairs(mint) {
  const res = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + mint, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error("DexScreener HTTP " + res.status);
  const data = await res.json().catch(() => null);
  return Array.isArray(data?.pairs) ? data.pairs : [];
}
const browserApi = {
  async loadLocalStore(args = {}) {
    const values = {};
    for (const key of ["sf-wallet-encrypted","sf-rpc","sf-config","sf-config-trial","sf-mode","sf-trial","sf-remember-session","sf-sniped","sf-wallet-session","sf-dev-rug-cache","sf-notif-dismissed","sf-tip-accounts","sf-real-history","sf-trial-history","sf-trial-executor","sf-pattern-data","sf-ai-chat","sf-lab-experiments"]) {
      if (args.excludePattern && key === "sf-pattern-data") continue;
      try {
        const v = localStorage.getItem(key);
        if (v) values[key] = v;
      } catch {}
    }
    return { ok: true, values, error: "" };
  },
  async loadPatternData() {
    try { return { ok: true, unchanged: false, fp: "", value: localStorage.getItem("sf-pattern-data") || "", error: "" }; }
    catch { return { ok: true, unchanged: false, fp: "", value: "", error: "" }; }
  },
  async saveLocalStore({ key, value }) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      return { ok: true, error: "" };
    } catch (e) {
      return { ok: false, error: String(e?.message || e) };
    }
  },
  async tipAccounts() {
    try {
      const r = await sfRpc("https://mainnet.block-engine.jito.wtf/api/v1/bundles", "getTipAccounts", []);
      return { accounts: Array.isArray(r.result) ? r.result : [], error: "" };
    } catch (e) {
      return { accounts: [], error: String(e?.message || e) };
    }
  },
  async tokenPrice({ mint }) {
    try {
      const pairs = await sfDexPairs(mint);
      const best = pairs
        .filter((p) => p?.quoteToken?.address === SF_WSOL)
        .sort((a, b) => (b?.liquidity?.usd || 0) - (a?.liquidity?.usd || 0))[0] || pairs[0];
      return {
        priceSol: Number(best?.priceNative) || 0,
        priceUsd: Number(best?.priceUsd) || 0,
        symbol: best?.baseToken?.symbol || "",
      };
    } catch {
      return { priceSol: 0, priceUsd: 0, symbol: "" };
    }
  },
  async solPrice() {
    try {
      const pairs = await sfDexPairs(SF_WSOL);
      const best = pairs
        .filter((p) => ["USDC", "USDT"].includes(p?.quoteToken?.symbol))
        .sort((a, b) => (b?.liquidity?.usd || 0) - (a?.liquidity?.usd || 0))[0];
      return { solUsd: Number(best?.priceUsd) || 0, fetchedAt: Date.now() };
    } catch {
      return { solUsd: 0, fetchedAt: Date.now() };
    }
  },
  async tokenPriceFast({ mint, rpcUrl }) {
    const startedAt = Date.now();
    try {
      const curve = await sfCurve(mint);
      const r = await sfRpcAny(rpcUrl, "getAccountInfo", [curve, { encoding: "base64", commitment: "processed" }]);
      const parsed = sfCurvePrice(sfB64Bytes(r.result?.value?.data?.[0]));
      return {
        priceSol: parsed.priceSol,
        mcapSol: parsed.priceSol * 1_000_000_000,
        complete: parsed.complete,
        slot: r.result?.context?.slot || 0,
        ms: Date.now() - startedAt,
        source: "browser · " + r.host + " · bonding curve",
        error: parsed.priceSol > 0 ? "" : "bonding curve kosong",
      };
    } catch (e) {
      return { priceSol: 0, mcapSol: 0, complete: false, slot: 0, ms: Date.now() - startedAt, source: "browser · bonding curve", error: String(e?.message || e) };
    }
  },
  async tokenPricesFast({ mints, rpcUrl }) {
    const startedAt = Date.now();
    try {
      const curves = await Promise.all(mints.map((m) => sfCurve(m)));
      const r = await sfRpcAny(rpcUrl, "getMultipleAccounts", [curves, { encoding: "base64", commitment: "processed" }]);
      const prices = mints.map((mint, i) => {
        const parsed = sfCurvePrice(sfB64Bytes(r.result?.value?.[i]?.data?.[0]));
        return { mint, priceSol: parsed.priceSol, complete: parsed.complete, mayhem: parsed.mayhem, virtualSol: parsed.virtualSol, virtualTokenUi: parsed.virtualTokenUi, realSol: parsed.realSol };
      });
      return { prices, ms: Date.now() - startedAt, source: "browser · " + r.host + " · bonding curve", error: "" };
    } catch (e) {
      return { prices: [], ms: Date.now() - startedAt, source: "browser · bonding curve", error: String(e?.message || e) };
    }
  },
  async walletInfo({ owner, rpcUrl }) {
    const programs = ["TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"];
    let lastError = "";
    for (const url of sfUrls(rpcUrl)) {
      try {
        const bal = await sfRpc(url, "getBalance", [owner, { commitment: "processed" }]);
        const balanceSol = (Number(bal.result?.value) || 0) / 1e9;
        const tokens = [];
        let tokenError = "";
        for (const programId of programs) {
          try {
            const r = await sfRpc(url, "getTokenAccountsByOwner", [owner, { programId }, { encoding: "jsonParsed", commitment: "processed" }], 8000);
            for (const acc of r.result?.value || []) {
              const info = acc?.account?.data?.parsed?.info;
              const amountUi = Number(info?.tokenAmount?.uiAmount) || 0;
              if (!info?.mint || !(amountUi > 0)) continue;
              tokens.push({
                mint: info.mint,
                amountUi,
                amountRaw: String(info.tokenAmount?.amount || ""),
                decimals: Number(info.tokenAmount?.decimals) || 6,
                tokenAccount: acc.pubkey || "",
                programId,
              });
            }
          } catch (e) {
            tokenError = String(e?.message || e);
          }
        }
        if (tokenError && tokens.length === 0) {
          return { balanceSol, tokens: [], source: "browser · " + bal.host + " · saldo saja (" + tokenError + ")", error: "" };
        }
        return { balanceSol, tokens, source: "browser · " + bal.host, error: "" };
      } catch (e) {
        lastError = String(e?.message || e);
      }
    }
    return { balanceSol: 0, tokens: [], source: "browser", error: lastError || "gagal baca dompet" };
  },
  async testRpc({ rpcUrl }) {
    const startedAt = Date.now();
    try {
      const r = await sfRpc(String(rpcUrl || "").trim(), "getSlot", [{ commitment: "processed" }]);
      return { ok: true, slot: Number(r.result) || 0, ms: Date.now() - startedAt, host: r.host, error: "" };
    } catch (e) {
      return { ok: false, slot: 0, ms: Date.now() - startedAt, host: "", error: String(e?.message || e) };
    }
  },
  async rpcRelay({ rpcUrl, method, params }) {
    try {
      const r = await sfRpc(rpcUrl, method, params, 8000);
      return { resultJson: JSON.stringify(r.result ?? null), host: r.host, ms: r.ms, error: "" };
    } catch (e) {
      return { resultJson: "null", host: "", ms: 0, error: String(e?.message || e) };
    }
  },
  async tradeLocal(args) {
    const startedAt = Date.now();
    try {
      const res = await fetch("https://pumpportal.fun/api/trade-local", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...args, denominatedInSol: String(args.denominatedInSol), pool: "pump" }),
        signal: AbortSignal.timeout(10000),
      });
      const buf = new Uint8Array(await res.arrayBuffer());
      if (!res.ok || buf.length < 100) throw new Error("PumpPortal HTTP " + res.status);
      let bin = "";
      for (const b of buf) bin += String.fromCharCode(b);
      return { txBase64: btoa(bin), error: "", ms: Date.now() - startedAt };
    } catch (e) {
      return { txBase64: "", error: String(e?.message || e), ms: Date.now() - startedAt };
    }
  },
  async sendBundle({ txBase64 }) {
    const startedAt = Date.now();
    const regions = [
      { region: "singapore", url: "https://singapore.mainnet.block-engine.jito.wtf/api/v1/bundles" },
      { region: "tokyo", url: "https://tokyo.mainnet.block-engine.jito.wtf/api/v1/bundles" },
      { region: "global", url: "https://mainnet.block-engine.jito.wtf/api/v1/bundles" },
    ];
    try {
      const winner = await Promise.any(regions.map(async (entry) => {
        const r = await sfRpc(entry.url, "sendBundle", [[txBase64], { encoding: "base64" }]);
        if (!r.result) throw new Error("bundle kosong");
        return { bundleId: String(r.result), region: entry.region, url: entry.url };
      }));
      return { ...winner, ms: Date.now() - startedAt, error: "" };
    } catch (e) {
      return { bundleId: "", region: "", url: "", ms: Date.now() - startedAt, error: String(e?.message || e) };
    }
  },
  async sendSender({ txBase64, rpcUrl, swqosOnly }) {
    const startedAt = Date.now();
    try {
      const apiKey = new URL(String(rpcUrl || "")).searchParams.get("api-key") || "";
      if (!apiKey) throw new Error("api-key Helius tidak ada");
      const url = "https://beta.helius-rpc.com/fast?api-key=" + encodeURIComponent(apiKey) + (swqosOnly ? "&swqos_only=true" : "");
      const r = await sfRpc(url, "sendTransaction", [txBase64, { encoding: "base64", skipPreflight: true, maxRetries: 0 }]);
      return { signature: String(r.result || ""), ms: Date.now() - startedAt, error: r.result ? "" : "Sender kosong" };
    } catch (e) {
      return { signature: "", ms: Date.now() - startedAt, error: String(e?.message || e).replace(/api-key=[^&\s]+/g, "api-key=…") };
    }
  },
  async confirmTx({ signature, waitMs, returnOnProcessed }) {
    const startedAt = Date.now();
    let processedSlot = 0;
    while (Date.now() - startedAt < waitMs) {
      try {
        const r = await sfRpc(SF_PUBLIC_RPC, "getSignatureStatuses", [[signature], { searchTransactionHistory: false }], 2500);
        const value = r.result?.value?.[0];
        if (value?.err) return { status: "failed", slot: value.slot || 0, ms: Date.now() - startedAt, source: "browser · PublicNode", error: "" };
        if (value?.confirmationStatus === "confirmed" || value?.confirmationStatus === "finalized") {
          return { status: "confirmed", slot: value.slot || 0, ms: Date.now() - startedAt, source: "browser · PublicNode", error: "" };
        }
        if (value?.confirmationStatus === "processed") {
          processedSlot = value.slot || 0;
          if (returnOnProcessed) return { status: "processed", slot: processedSlot, ms: Date.now() - startedAt, source: "browser · PublicNode", error: "" };
        }
      } catch {}
      await new Promise((res) => setTimeout(res, 150));
    }
    return { status: processedSlot ? "processed" : "unseen", slot: processedSlot, ms: Date.now() - startedAt, source: "browser · PublicNode", error: "" };
  },
  async checkMayhem({ mint, rpcUrl }) {
    const startedAt = Date.now();
    try {
      const curve = await sfCurve(mint);
      const r = await sfRpcAny(rpcUrl, "getAccountInfo", [curve, { encoding: "base64", commitment: "processed" }]);
      const parsed = sfCurvePrice(sfB64Bytes(r.result?.value?.data?.[0]));
      return { mayhem: parsed.mayhem, ms: Date.now() - startedAt, source: "browser · " + r.host + " · bonding curve", error: parsed.mayhem === null ? "bonding curve kosong" : "" };
    } catch (e) {
      return { mayhem: null, ms: Date.now() - startedAt, source: "browser · bonding curve", error: String(e?.message || e) };
    }
  },
  async checkRugSignals({ mint, dev, rpcUrl }) {
    const startedAt = Date.now();
    try {
      const curve = await sfCurve(mint);
      const curveAta = await deriveAssociatedTokenAddress(curve, mint, "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");
      const [curveInfo, largest, devAccounts] = await Promise.all([
        sfRpcAny(rpcUrl, "getAccountInfo", [curve, { encoding: "base64", commitment: "processed" }]),
        sfRpcAny(rpcUrl, "getTokenLargestAccounts", [mint, { commitment: "processed" }]),
        dev
          ? sfRpcAny(rpcUrl, "getTokenAccountsByOwner", [dev, { mint }, { encoding: "jsonParsed", commitment: "processed" }]).catch(() => null)
          : Promise.resolve(null),
      ]);
      const parsed = sfCurvePrice(sfB64Bytes(curveInfo.result?.value?.data?.[0]));
      const totalSupplyRaw = 1_000_000_000_000_000;
      const holders = (largest.result?.value || [])
        .filter((h) => h.address !== curveAta)
        .map((h) => Number(h.amount) || 0)
        .sort((a, b) => b - a);
      let devTokenPct = -1;
      if (dev && devAccounts) {
        const devRaw = (devAccounts.result?.value || []).reduce(
          (sum, a) => sum + (Number(a?.account?.data?.parsed?.info?.tokenAmount?.amount) || 0),
          0,
        );
        devTokenPct = (devRaw / totalSupplyRaw) * 100;
      }
      return {
        topHolderPct: holders.length ? ((holders[0] || 0) / totalSupplyRaw) * 100 : 0,
        top10Pct: (holders.slice(0, 10).reduce((s, n) => s + n, 0) / totalSupplyRaw) * 100,
        liquiditySol: parsed.liquiditySol,
        devTokenPct,
        ms: Date.now() - startedAt,
        error: "",
      };
    } catch (e) {
      return { topHolderPct: -1, top10Pct: -1, liquiditySol: -1, devTokenPct: -1, ms: Date.now() - startedAt, error: String(e?.message || e) };
    }
  },
  async watchNewCoins({ waitMs, rpcUrl, knownMints, fast, filters }) {
    const startedAt = Date.now();
    let apiKey = "";
    try { apiKey = new URL(String(rpcUrl || "")).searchParams.get("api-key") || ""; } catch {}
    if (!apiKey) {
      await new Promise((res) => setTimeout(res, Math.min(waitMs || 10000, 10000)));
      return { coins: [], ms: Date.now() - startedAt, error: "standalone tanpa RPC Helius: deteksi hanya PumpPortal" };
    }
    const known = new Set(knownMints || []);
    let lastError = "";
    while (Date.now() - startedAt < (waitMs || 10000)) {
      try {
        const res = await fetch("https://mainnet.helius-rpc.com/v1/parsed-events/scan?api-key=" + encodeURIComponent(apiKey), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            address: SF_PUMP_PROGRAM,
            match: { programs: [{ programId: SF_PUMP_PROGRAM, instructions: ["create", "create_v2"] }] },
            limit: 5,
            time: { gte: Math.floor(Date.now() / 1000) - 8 },
          }),
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) throw new Error("Helius Scan HTTP " + res.status);
        const data = await res.json().catch(() => null);
        const coins = [];
        for (const item of data?.data || []) {
          const parsed = item?.parsed;
          if (!parsed || parsed.error) continue;
          for (const ix of parsed.instructions || []) {
            if (ix.programId !== SF_PUMP_PROGRAM) continue;
            if (ix.instructionName !== "create" && ix.instructionName !== "create_v2") continue;
            const accounts = ix.decoded?.accounts || [];
            const mint = accounts.find((a) => a.name === "mint")?.pubkey || "";
            if (!mint || known.has(mint)) continue;
            const args = ix.decoded?.args || {};
            let mayhem = null;
            for (const [key, value] of Object.entries(args)) {
              if (/mayhem/i.test(key) && typeof value === "boolean") mayhem = value;
            }
            coins.push({
              mint,
              symbol: String(args.symbol || args.name || mint.slice(0, 6)),
              dev: accounts.find((a) => ["creator", "user", "payer"].includes(a.name))?.pubkey || "",
              devRug: null,
              ageSec: parsed.blockTime ? Math.max(0, Date.now() / 1000 - parsed.blockTime) : 0,
              mayhem,
              uri: String(args.uri || ""),
              source: "Helius Scan browser",
            });
          }
        }
        if (coins.length) return { coins, ms: Date.now() - startedAt, error: "" };
      } catch (e) {
        lastError = String(e?.message || e).replace(/api-key=[^&\s]+/g, "api-key=…");
        break;
      }
      await new Promise((res) => setTimeout(res, fast ? 350 : 1000));
    }
    return { coins: [], ms: Date.now() - startedAt, error: lastError };
  },
  async checkDevRug({ dev, mint }) {
    const startedAt = Date.now();
    const empty = { ok: false, rugCount: 0, priorCount: 0, totalCreated: 0, bestMcapUsd: 0, bestSymbol: "", avgMcapUsd: 0, recentBestMcapUsd: 0, recentBestSymbol: "", recentBestCreatedAt: 0, recentCount: 0, ms: 0, cached: false, error: "riwayat dev belum terbaca dari pump.fun" };
    try {
      const pages = await Promise.all([0, 50].map(async (offset) => {
        const res = await fetch(
          "https://frontend-api-v3.pump.fun/coins-v2/user-created-coins/" + dev + "?offset=" + offset + "&limit=50&includeNsfw=true",
          { signal: AbortSignal.timeout(10000) },
        );
        if (!res.ok) throw new Error("pump.fun HTTP " + res.status);
        return res.json();
      }));
      const all = pages.flatMap((p) => (Array.isArray(p?.coins) ? p.coins : []));
      const totalCreated = Number(pages[0]?.count) || all.length;
      const prior = all.filter((c) => c?.mint && c.mint !== mint);
      const now = Date.now();
      let rugCount = 0, bestMcapUsd = 0, bestSymbol = "", sum = 0;
      let recentBestMcapUsd = 0, recentBestSymbol = "", recentBestCreatedAt = 0, recentCount = 0;
      for (const c of prior) {
        const mcap = Number(c.usd_market_cap) || 0;
        sum += mcap;
        if (mcap < 1000) rugCount++;
        if (mcap > bestMcapUsd) { bestMcapUsd = mcap; bestSymbol = c.symbol || ""; }
        const createdAt = Number(c.created_timestamp) || 0;
        if (createdAt && now - createdAt <= 24 * 3600 * 1000) {
          recentCount++;
          if (mcap > recentBestMcapUsd) {
            recentBestMcapUsd = mcap;
            recentBestSymbol = c.symbol || "";
            recentBestCreatedAt = createdAt;
          }
        }
      }
      return {
        ok: true,
        rugCount,
        priorCount: prior.length,
        totalCreated,
        bestMcapUsd,
        bestSymbol,
        avgMcapUsd: prior.length ? sum / prior.length : 0,
        recentBestMcapUsd,
        recentBestSymbol,
        recentBestCreatedAt,
        recentCount,
        ms: Date.now() - startedAt,
        cached: false,
        error: "",
      };
    } catch {
      return { ...empty, ms: Date.now() - startedAt };
    }
  },
  async trialPreview(args) {
    const startedAt = Date.now();
    const empty = { priceSol: 0, priceAfterSol: 0, mcapSol: 0, tokensOutUi: 0, solOut: 0, feeSol: 0, priceImpactPct: 0, minReceivedUi: 0, virtualSol: 0, virtualTokenUi: 0, realSol: 0, complete: false, mayhem: null, slot: 0, source: "browser · bonding curve", error: "" };
    try {
      const curve = await sfCurve(args.mint);
      const r = await sfRpcAny("", "getAccountInfo", [curve, { encoding: "base64", commitment: "processed" }], 3500);
      const b64 = r.result?.value?.data?.[0] || "";
      if (!b64) throw new Error("akun bonding curve belum terbaca");
      const bytes = sfB64Bytes(b64);
      if (bytes.length < 49) throw new Error("data bonding curve tidak terbaca");
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const vTok = view.getBigUint64(8, true), vSol = view.getBigUint64(16, true);
      const rTok = view.getBigUint64(24, true), rSol = view.getBigUint64(32, true);
      const complete = bytes[48] !== 0;
      if (complete) throw new Error("bonding curve sudah complete/migrasi");
      const priceSol = Number(vSol) / 1e9 / (Number(vTok) / 1e6);
      let tokensOutUi = 0, solOut = 0, feeSol = 0, priceAfterSol = priceSol;
      if (args.side === "beli") {
        const solIn = BigInt(Math.round((args.amountSol || 0) * 1e9));
        const fee = solIn / 100n, net = solIn - fee;
        let out = vTok - (vTok * vSol) / (vSol + net);
        if (out > rTok) out = rTok;
        tokensOutUi = Number(out) / 1e6; feeSol = Number(fee) / 1e9;
        priceAfterSol = Number(vSol + net) / 1e9 / (Number(vTok - out) / 1e6);
      } else {
        const tokIn = BigInt(Math.round((args.tokenAmountUi || 0) * 1e6));
        let gross = vSol - (vSol * vTok) / (vTok + tokIn);
        if (gross > rSol) gross = rSol;
        const fee = gross / 100n;
        solOut = Number(gross - fee) / 1e9; feeSol = Number(fee) / 1e9;
        priceAfterSol = Number(vSol - gross) / 1e9 / (Number(vTok + tokIn) / 1e6);
      }
      const received = args.side === "beli" ? tokensOutUi : solOut;
      return { ...empty, priceSol, priceAfterSol, mcapSol: priceSol * 1e9, tokensOutUi, solOut, feeSol,
        priceImpactPct: priceSol > 0 ? Math.abs(priceAfterSol / priceSol - 1) * 100 : 0,
        minReceivedUi: received * Math.max(0, 1 - (args.slippagePct || 0) / 100),
        virtualSol: Number(vSol) / 1e9, virtualTokenUi: Number(vTok) / 1e6, realSol: Number(rSol) / 1e9, complete,
        mayhem: bytes.length > 81 ? bytes[81] !== 0 : null,
        slot: r.result?.context?.slot || 0, ms: Date.now() - startedAt };
    } catch (e) {
      return { ...empty, ms: Date.now() - startedAt, error: String(e?.message || e) };
    }
  },
  async tokenImage({ mint, uri }) {
    const fixIpfs = (u) => String(u || "").replace(/^ipfs:\/\//, "https://gateway.pinata.cloud/ipfs/").replace(/^https?:\/\/ipfs\.io\/ipfs\//, "https://gateway.pinata.cloud/ipfs/");
    try {
      if (uri) {
        const res = await fetch(fixIpfs(uri), { signal: AbortSignal.timeout(8000) });
        if (res.ok) {
          const meta = await res.json().catch(() => null);
          if (meta?.image) return { imageUrl: fixIpfs(meta.image), error: "" };
        }
      }
      const pairs = await sfDexPairs(mint);
      const img = pairs.find((p) => p?.info?.imageUrl)?.info?.imageUrl || "";
      return { imageUrl: img, error: img ? "" : "ikon token tidak ditemukan" };
    } catch (e) {
      return { imageUrl: "", error: String(e?.message || e) };
    }
  },
  async tokenSocials({ mint, uri }) {
    const fixIpfs = (u) => String(u || "").replace(/^ipfs:\/\//, "https://gateway.pinata.cloud/ipfs/").replace(/^https?:\/\/ipfs\.io\/ipfs\//, "https://gateway.pinata.cloud/ipfs/");
    const norm = (raw, kind) => {
      let url = typeof raw === "string" ? raw.trim() : "";
      if (!url) return "";
      if (kind === "twitter" && /^@?[A-Za-z0-9_]{1,30}$/.test(url)) url = `https://x.com/${url.replace(/^@/, "")}`;
      if (kind === "telegram" && /^@?[A-Za-z0-9_]{3,64}$/.test(url)) url = `https://t.me/${url.replace(/^@/, "")}`;
      if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== "https:") return "";
        const host = parsed.hostname.toLowerCase();
        if (kind === "twitter" && !["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(host)) return "";
        if (kind === "telegram" && !["t.me", "www.t.me", "telegram.me", "www.telegram.me"].includes(host)) return "";
        return parsed.toString();
      } catch { return ""; }
    };
    try {
      if (uri) {
        const res = await fetch(fixIpfs(uri), { signal: AbortSignal.timeout(8000) });
        if (res.ok) {
          const meta = await res.json().catch(() => null);
          if (meta) return {
            twitter: norm(meta.twitter ?? meta.twitterUrl ?? meta.x ?? meta.xUrl, "twitter"),
            telegram: norm(meta.telegram ?? meta.telegramUrl, "telegram"),
            website: norm(meta.website ?? meta.websiteUrl ?? meta.web, "website"),
            checked: true, error: "",
          };
        }
      }
      const pairs = await sfDexPairs(mint);
      for (const pair of pairs) {
        const socials = { twitter: "", telegram: "", website: norm(pair?.info?.websites?.[0]?.url, "website"), checked: true, error: "" };
        for (const item of pair?.info?.socials ?? []) {
          if (item.type === "twitter") socials.twitter = norm(item.url, "twitter");
          if (item.type === "telegram") socials.telegram = norm(item.url, "telegram");
        }
        if (socials.twitter || socials.telegram || socials.website) return socials;
      }
      return { twitter: "", telegram: "", website: "", checked: false, error: "metadata sosial belum terbaca" };
    } catch (e) {
      return { twitter: "", telegram: "", website: "", checked: false, error: String(e?.message || e) };
    }
  },
};











// --- Pengganti server Muse: server sendiri di Vercel ---
// GitHub hanya menyimpan kode. Yang menjalankan server adalah
// Vercel lewat api/action.js di repo yang sama. Key Helius
// TIDAK ada di file ini / repo / browser: key dibaca server
// dari Environment Variable HELIUS_API_KEY di Vercel.
//
// Sama seperti Space: satu mode saja untuk pemakai app ini.
// RPC belum diset = RPC publik otomatis; bila server Vercel
// terpasang dengan HELIUS_API_KEY, relay/deteksi memakai
// Helius dari server itu. Tanpa server (mis. GitHub Pages
// saja) app jatuh ke jalur browser di atas.
async function sfServerAction(name, args) {
  const fn = spaceApi[name];
  if (typeof fn !== "function") throw new Error("SF_NO_SERVER");
  return await fn(args || {});
}
const api = new Proxy({}, {
  get(_t, name) {
    return async (args) => {
      try {
        return await sfServerAction(String(name), args);
      } catch (e) {
        if (browserApi[name] && name !== "loadLocalStore" && name !== "saveLocalStore") {
          return browserApi[name](args);
        }
        throw e;
      }
    };
  },
});
function SafeAreaTopScrim() { return null; }

// ⚡ SNIPER FASTER — app khusus snipe koin baru pump.fun.
//
// - TANPA Firebase, tanpa dashboard pola. Penyimpanan lokal
//   browser di browser ini terbukti tidak awet di HP pengguna
//   (wallet/RPC/konfigurasi hilang tiap buka lagi), jadi yang
//   harus awet disimpan di browser ini sendiri: wallet
//   hanya ciphertext terenkripsi PIN (private key plaintext +
//   PIN tidak pernah ke server), RPC, konfigurasi USD.
// - Feed/deteksi koin baru hanya dua jalur atas permintaan
//   pengguna: WebSocket PumpPortal subscribeNewToken langsung
//   dari browser (jalan terus untuk daftar scan) dibalapkan
//   HTTP long-poll server sendiri saat auto snipe ON (server
//   memakai RPC Helius pengguna). Tanpa GeckoTerminal.
//   Mint pertama terbaca menang.
// - Buy langsung tanpa dialog: buat transaksi PumpPortal
//   (pool pump eksplisit) dibalapkan browser vs server, sisip
//   tip Jito, tanda tangan lokal WebCrypto Ed25519, broadcast
//   multi-jalur Helius + PublicNode + Jito tx + mode batch
//   Jito bundle (sendBundle Singapore/Tokyo/global + relay
//   server) signature sama skipPreflight. Koneksi dihangatkan
//   background saat auto ON. Status terkirim tampil dulu,
//   konfirmasi onchain + slot/urutan pembeli menyusul.
// - Tombol Stop Scan: stream + deteksi server + polling harga
//   feed + refresh dompet otomatis berhenti (irit kuota);
//   posisi terkonfirmasi tetap dicek TP/SL.
// - Target pembeli awal/kedua setelah dev itu probabilistik,
//   bukan jaminan; hasil asli dicatat di log.
// - Mode trial/real (toggle lambang 🧪/⚡ di pojok kanan atas
//   dompet): trial menyembunyikan semua yang real (dompet asli,
//   Wallet+RPC/PIN, posisi asli), real menyembunyikan dompet
//   trial + semua yang berhubungan. Setingan wallet + RPC
//   tinggal di tombol gerigi Konfigurasi (mode real), password/
//   PIN buka kunci overlay di atas dompet saja, tombol sniper
//   tepat di atas tombol search CA, history order tidak
//   ditampilkan semua — tersimpan, dibuka lewat tombol History.
//   Buy/sell trial hanya preview
//   onchain mainnet (bonding curve asli, estimasi transaksi
//   real) + jeda latency transaksi real (ms, bisa diedit),
//   lalu preview diulang dan hasil disesuaikan ke estimasi
//   terbaru. Saldo kas virtual trial bisa dicustom/diedit
//   semaunya kapan saja lewat ikon edit di dekat saldo
//   (posisi/history tidak dihapus, PnL tidak ikut berubah),
//   tanpa broadcast, tanpa wallet terbuka. Testnet tidak
//   dipakai: pump.fun mainnet, koin/curve realnya tidak ada
//   di testnet. Mode real tidak disentuh jalurnya.
const WALLET_KEY = "sf-wallet-encrypted";
const REMEMBER_KEY = "sf-remember-session";
const CONFIG_KEY = "sf-config";
const RPC_KEY = "sf-rpc";
const SNIPED_KEY = "sf-sniped";
const SESSION_KEY = "sf-wallet-session";
const DEV_RUG_KEY = "sf-dev-rug-cache";
const TRIAL_KEY = "sf-trial";
const REAL_HISTORY_KEY = "sf-real-history";
const TRIAL_HISTORY_KEY = "sf-trial-history";
const TRIAL_EXECUTOR_KEY = "sf-trial-executor";
const TRIAL_CONFIG_KEY = "sf-config-trial";
const MODE_KEY = "sf-mode";
const NOTIF_DISMISS_KEY = "sf-notif-dismissed";
const TIP_KEY = "sf-tip-accounts";
// Data pengumpulan pola harga: kunci sendiri, terpisah dari
// wallet/trial — reset trial & hapus wallet tidak menyentuhnya.
const PATTERN_KEY = "sf-pattern-data";
const AI_CHAT_KEY = "sf-ai-chat";
const PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
const PUBLIC_RPC = "https://solana-rpc.publicnode.com";
const JITO_TX_URL = "https://mainnet.block-engine.jito.wtf/api/v1/transactions";
// Mode batch/bundle: transaksi yang sama (tip sudah di dalam)
// juga dikirim sebagai Jito bundle 1-tx (sendBundle) ke region
// terdekat dari Indonesia + global, dibalapkan jalur biasa.
// Bundle ikut lelang tip 50ms di block engine dan tip hanya
// terbayar bila bundle landing; signature sama di semua jalur
// jadi tidak mungkin dobel beli. CORS + format sendBundle
// teruji 2026-12-27 (region singapore ada, ACAO terbuka).
const JITO_BUNDLE_URLS = [
    "https://singapore.mainnet.block-engine.jito.wtf/api/v1/bundles",
    "https://tokyo.mainnet.block-engine.jito.wtf/api/v1/bundles",
    "https://mainnet.block-engine.jito.wtf/api/v1/bundles",
];
const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const SYSTEM_PROGRAM = "11111111111111111111111111111111";
const DEFAULT_CONFIG = {
    buyUsd: 2,
    slippage: 25,
    priorityFeeUsd: 0.06,
    tipUsd: 0.06,
    useJito: true,
    batchBundle: true,
    templateBuy: true,
    senderRace: true,
    scanOn: true,
    serverDetect: true,
    filtersOn: true,
    minScore: 25,
    skipMayhem: true,
    skipDevRug: true,
    antiRugLevel: "normal",
    // Template filter hanya aktif bila Aisyah menekan Terapkan;
    // default tetap Score Simple + setting custom apa adanya.
    scoreMode: "simple",
    templateName: "",
    filterVersion: "v1",
    researchMinScore: 65,
    // Filter V3: satu seekbar Level 0-100%. Level rendah
    // longgar, level tinggi makin ketat; kombinasinya
    // dihitung v3Derived. TP/SL/hold tidak disentuh V3.
    v3Level: 65,
    requireSwarm: false,
    swarmMinBuyers: 5,
    swarmMinSol: 3,
    swarmWindowSec: 3,
    requireSocial: false,
    socialMinCount: 1,
    devWinnerAvgMcapUsd: 10_000,
    devWinnerRecentMcapUsd: 10_000,
    maxAgeSec: 180,
    maxDevBuyUsd: 0,
    minMcapUsd: 0,
    maxMcapUsd: 0,
    maxOpen: 3,
    capUsd: 18,
    cooldownSec: 5,
    maxTopHolderPct: 25,
    maxTop10Pct: 40,
    minLiquidityUsd: 0,
    skipDevSellFast: true,
    blacklist: "",
    maxSlippagePct: 50,
    maxTipUsd: 2,
    autoSell: true,
    takeProfitPct: 50,
    stopLossPct: 30,
    holdSec: 300,
    instantSellTopHolder: true,
    instantSellMaxReceivedPct: 60,
    trialStartUsd: 100,
    trialLatencyMs: 0,
    // Template scalping aktif ("" = manual). Selama template
    // aktif setting konfigurasi manual OFF; manualBackup =
    // JSON setting manual sebelum template dipakai.
    activeTemplate: "",
    manualBackup: "",
    // Filter by Pola: beberapa pola tersimpan sekaligus jadi
    // gerbang auto buy (lolos bila kemiripan fitur >=70% ke
    // SALAH SATU pola aktif); TP/SL/hold posisi ikut pola
    // paling mirip saat buy. patternFilters = JSON daftar
    // pola aktif; tiga field patternFilter* di bawah cermin
    // pola pertama (config lama satu pola tetap terbaca).
    patternFilters: "",
    patternFilterKey: "",
    patternFilterName: "",
    patternFilterFeatures: "",
};
// 20 template scalping <1 menit (hipotesis trial, bukan
// jaminan profit). Template yang berlaku penuh: filter +
// TP/SL/hold dari template, setting manual OFF sampai
// tombol Kembali manual ditekan. Ukuran beli/cap tetap
// milik pengguna.
// 20 template dari riset GitHub scalping pump.fun
// (29 Des 2026): Chainstack, Diablo Scalper, postmortem
// snipe5, DoradoDevs, m3n4ce, Charon. Bukti profit yang
// bisa diaudit hampir tidak ada — postmortem live rinci
// berakhir rugi, 66 varian aturan sederhana Diablo semua
// rugi. Ini titik awal uji paper, BUKAN jaminan profit.
// Filter riset yang app belum punya (dip %, curve %,
// holder count) diadaptasi ke swarm/score/mcap/umur yang
// ada dan dilabeli adaptasi.
const SCALP_TEMPLATES = [
  { name:"1 · Timer Snipe 15dtk", desc:"Baseline Chainstack TP40/SL40 hold15 (SL diperketat ke 25)", cfg:{filterVersion:"v1",minScore:0,antiRugLevel:"normal",requireSwarm:false,maxAgeSec:15,slippage:15,takeProfitPct:40,stopLossPct:25,holdSec:15,cooldownSec:5} },
  { name:"2 · Dip-Bounce 10%", desc:"Adaptasi Diablo dip≥10% sale≥0,2SOL → swarm 3/0,5SOL", cfg:{filterVersion:"v1",minScore:25,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:3,swarmMinSol:0.5,swarmWindowSec:5,maxAgeSec:60,slippage:5,takeProfitPct:30,stopLossPct:20,holdSec:10,cooldownSec:5} },
  { name:"3 · Deep Dump Bounce", desc:"Adaptasi Diablo dip≥15%, hold 10dtk", cfg:{filterVersion:"v1",minScore:25,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:3,swarmMinSol:1,swarmWindowSec:5,maxAgeSec:60,slippage:5,takeProfitPct:35,stopLossPct:20,holdSec:10,cooldownSec:5} },
  { name:"4 · Deep Dump Hold 30", desc:"Diablo deep+mid curve, arus balik 3dtk (adaptasi swarm)", cfg:{filterVersion:"v1",minScore:30,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:4,swarmMinSol:1,swarmWindowSec:5,minMcapUsd:8000,maxMcapUsd:40000,maxAgeSec:90,slippage:5,takeProfitPct:40,stopLossPct:20,holdSec:30,cooldownSec:5} },
  { name:"5 · New-Coin Dip", desc:"Diablo curve<25% + bundle gate m3n4ce (adaptasi mcap kecil+HARD)", cfg:{filterVersion:"v1",minScore:25,antiRugLevel:"hard",requireSwarm:true,swarmMinBuyers:3,swarmMinSol:0.5,swarmWindowSec:3,maxMcapUsd:15000,maxAgeSec:30,slippage:5,takeProfitPct:30,stopLossPct:20,holdSec:10,cooldownSec:5} },
  { name:"6 · Confirm-Then-Scalp", desc:"m3n4ce skor≥55 adaptasi V1+V2, buyer unik+inflow", cfg:{filterVersion:"v1v2",minScore:40,researchMinScore:65,antiRugLevel:"hard",requireSwarm:true,swarmMinBuyers:8,swarmMinSol:2,swarmWindowSec:10,maxTop10Pct:35,maxAgeSec:45,slippage:10,takeProfitPct:50,stopLossPct:20,holdSec:45,cooldownSec:5} },
  { name:"7 · Momentum Mcap", desc:"snipe5: mcap $8–20rb, buy≥1,3SOL/3dtk, fase hijau satu-satunya", cfg:{filterVersion:"v1",minScore:30,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:5,swarmMinSol:1.3,swarmWindowSec:3,minMcapUsd:8000,maxMcapUsd:20000,maxAgeSec:180,slippage:12,takeProfitPct:25,stopLossPct:20,holdSec:45,cooldownSec:5} },
  { name:"8 · Anti-Quiet Arus Hidup", desc:"snipe5 quiet-coin: buy≥2SOL/3dtk hindari gap-dump", cfg:{filterVersion:"v1",minScore:25,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:6,swarmMinSol:2,swarmWindowSec:3,maxAgeSec:180,slippage:10,takeProfitPct:25,stopLossPct:18,holdSec:30,cooldownSec:5} },
  { name:"9 · Swarm Buyer Unik", desc:"Dorado buyer≥5/30dtk ratio≥2 + definisi swarm KOL Brain", cfg:{filterVersion:"v1",minScore:35,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:8,swarmMinSol:0.5,swarmWindowSec:15,maxAgeSec:60,slippage:10,takeProfitPct:30,stopLossPct:18,holdSec:40,cooldownSec:5} },
  { name:"10 · Skor Arus Dorado", desc:"Dorado skor≥15 klaim 458 trade (tidak teraudit), adaptasi score45", cfg:{filterVersion:"v1",minScore:45,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:5,swarmMinSol:0.5,swarmWindowSec:10,maxAgeSec:60,slippage:15,takeProfitPct:35,stopLossPct:15,holdSec:55,cooldownSec:5} },
  { name:"11 · Bundle-Safe Bersih", desc:"Bundle<10% top10≤30% sosial≥1 (filter terminal+m3n4ce)", cfg:{filterVersion:"v1",minScore:35,antiRugLevel:"hard",requireSwarm:false,requireSocial:true,socialMinCount:1,maxTopHolderPct:10,maxTop10Pct:30,maxAgeSec:60,slippage:10,takeProfitPct:40,stopLossPct:22,holdSec:50,cooldownSec:5} },
  { name:"12 · Dev-Buy Sweet Spot", desc:"Dev buy 0,3–2SOL belum jual (tracker+m3n4ce), adaptasi maks $120", cfg:{filterVersion:"v1",minScore:35,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:5,swarmMinSol:1,swarmWindowSec:10,maxDevBuyUsd:120,maxAgeSec:60,slippage:10,takeProfitPct:35,stopLossPct:20,holdSec:40,cooldownSec:5} },
  { name:"13 · Creator Terbukti", desc:"Riwayat creator + sosial 2, adaptasi V2≥70 HARD", cfg:{filterVersion:"v2",researchMinScore:70,antiRugLevel:"hard",requireSwarm:false,requireSocial:true,socialMinCount:2,maxTop10Pct:35,maxAgeSec:90,slippage:10,takeProfitPct:50,stopLossPct:25,holdSec:55,cooldownSec:5} },
  { name:"14 · Sosial Lengkap", desc:"TG+X+web hidup; efek sosial gagal replikasi, sinyal lemah", cfg:{filterVersion:"v1",minScore:35,antiRugLevel:"hard",requireSwarm:true,swarmMinBuyers:4,swarmMinSol:1,swarmWindowSec:10,requireSocial:true,socialMinCount:3,maxAgeSec:90,slippage:10,takeProfitPct:40,stopLossPct:20,holdSec:45,cooldownSec:5} },
  { name:"15 · Late-Curve Momentum", desc:"m3n4ce curve55–85% adaptasi mcap≥$30rb, keluar sebelum migrasi", cfg:{filterVersion:"v1",minScore:40,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:8,swarmMinSol:1,swarmWindowSec:10,minMcapUsd:30000,maxTop10Pct:35,maxAgeSec:180,slippage:10,takeProfitPct:30,stopLossPct:15,holdSec:55,cooldownSec:5} },
  { name:"16 · Almost-Bonded Scalp", desc:"Curve75–90% adaptasi mcap≥$45rb arus≥1,3SOL/3dtk", cfg:{filterVersion:"v1",minScore:35,antiRugLevel:"hard",requireSwarm:true,swarmMinBuyers:5,swarmMinSol:1.3,swarmWindowSec:3,minMcapUsd:45000,maxAgeSec:180,slippage:8,takeProfitPct:20,stopLossPct:15,holdSec:30,cooldownSec:5} },
  { name:"17 · Sinyal Wallet Publik", desc:"Wallet publik terlacak buy (adaptasi swarm dikenal), bukan insider", cfg:{filterVersion:"v1",minScore:40,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:4,swarmMinSol:1,swarmWindowSec:10,maxAgeSec:90,slippage:10,takeProfitPct:30,stopLossPct:20,holdSec:45,cooldownSec:5} },
  { name:"18 · Order-Flow Exit", desc:"Dorado exit imbalance negatif; entry swarm, SL15", cfg:{filterVersion:"v1",minScore:35,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:8,swarmMinSol:0.5,swarmWindowSec:15,maxAgeSec:60,slippage:10,takeProfitPct:35,stopLossPct:15,holdSec:55,cooldownSec:5} },
  { name:"19 · Sell-Into-Spike", desc:"Diablo jual ke spike +15%/3dtk; entry momentum mcap", cfg:{filterVersion:"v1",minScore:30,antiRugLevel:"normal",requireSwarm:true,swarmMinBuyers:5,swarmMinSol:1.3,swarmWindowSec:3,minMcapUsd:8000,maxMcapUsd:20000,maxAgeSec:180,slippage:10,takeProfitPct:25,stopLossPct:20,holdSec:50,cooldownSec:5} },
  { name:"20 · Konservatif Fee-Aware", desc:"Charon likuiditas≥$15rb + skor kuat, TP realistis di atas biaya", cfg:{filterVersion:"v1v2",minScore:50,researchMinScore:65,antiRugLevel:"hard",requireSwarm:true,swarmMinBuyers:8,swarmMinSol:1,swarmWindowSec:10,requireSocial:true,socialMinCount:1,maxTop10Pct:30,minMcapUsd:15000,maxAgeSec:180,slippage:10,takeProfitPct:25,stopLossPct:15,holdSec:55,cooldownSec:5} },
  { name:"21 · Copet Cepat", desc:"Momentum 6dtk pertama: masuk ≤2dtk tanpa tunggu swarm, dev buy sedang (maks ±2SOL), Score≥60 HARD, keluar ≤5dtk", cfg:{filterVersion:"v1",minScore:60,antiRugLevel:"hard",requireSwarm:false,maxDevBuyUsd:240,maxMcapUsd:6000,maxAgeSec:2,slippage:8,takeProfitPct:25,stopLossPct:10,holdSec:5,cooldownSec:3} },
  { name:"22 · Copet Konfirmasi", desc:"Tunggu bukti pembeli: swarm ≥3 pembeli/0,5SOL dalam 2dtk, masuk ≤4dtk, dev buy maks ±2SOL, Score≥55 HARD, keluar ≤4dtk", cfg:{filterVersion:"v1",minScore:55,antiRugLevel:"hard",requireSwarm:true,swarmMinBuyers:3,swarmMinSol:0.5,swarmWindowSec:2,maxDevBuyUsd:240,maxMcapUsd:8000,maxAgeSec:4,slippage:8,takeProfitPct:25,stopLossPct:10,holdSec:4,cooldownSec:3} },
];
// Biaya transaksi real yang ikut dihitung trial: rent akun
// token (ATA) buy pertama per mint ±0,00204 SOL (tidak balik
// kecuali akun ditutup) + fee jaringan dasar 5.000 lamport.
const ATA_RENT_SOL = 0.00203928;
const BASE_FEE_SOL = 0.000005;
// Nilai jual bersih posisi trial dari reserves bonding curve,
// rumus yang sama dengan preview sell server: SOL kotor =
// virtualSol x tokenIn/(virtualToken+tokenIn) (price impact
// jual sekaligus, dibatasi SOL asli kurva), dikurangi fee
// curve 1%, priority fee sell, dan fee jaringan. Inilah yang
// benar-benar masuk saldo saat close, jadi ekuitas yang
// tampil = kas + nilai ini, seperti dompet asli sesudah jual.
function netExitSol(args) {
    const { tokenAmountUi, virtualSol, virtualTokenUi, realSol } = args;
    if (!(tokenAmountUi > 0) || !(virtualSol > 0) || !(virtualTokenUi > 0)) {
        return null;
    }
    let grossSol = (virtualSol * tokenAmountUi) / (virtualTokenUi + tokenAmountUi);
    if (realSol > 0)
        grossSol = Math.min(grossSol, realSol);
    return Math.max(0, grossSol * 0.99 - args.prioritySol - BASE_FEE_SOL);
}
// "1,25" / "1.25" -> raw integer sesuai decimals, tanpa float.
function parseDecimalToRaw(text, decimals) {
    const clean = text.trim().replace(/\s/g, "").replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(clean))
        return null;
    const [whole = "0", frac = ""] = clean.split(".");
    if (frac.length > decimals)
        return null;
    try {
        return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(frac.padEnd(decimals, "0") || "0");
    }
    catch {
        return null;
    }
}
const fmtAmount = (n) => n.toLocaleString("id-ID", { maximumFractionDigits: n >= 1000 ? 0 : n >= 1 ? 2 : 6 });
// Estimasi USD: format dolar standar ($1,234.56), kecil tetap terbaca.
const fmtUsd = (usd) => usd > 0
    ? `≈ $${usd.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: usd >= 1 ? 2 : 4,
    })}`
    : "";
const parseAmountText = (text) => {
    const n = Number(text.trim().replace(",", "."));
    return Number.isFinite(n) && n > 0 ? n : 0;
};

// Score komposisi awal 0-100 seperti filter Score lama:
// sinyal yang tersedia saat koin lahir (Mayhem, dev buy,
// mcap, umur, riwayat dev/winner, konsentrasi holder bila
// sudah terbaca). Data belum terbaca diberi nilai tengah,
// bukan nol, supaya auto buy tidak menunggu cek background.
// Ambang default 25 dan bisa dicustom; 0 = filter score mati.
function minScoreOf(cfg) {
    const raw = cfg?.minScore;
    const n = raw === undefined || raw === null || raw === "" ? 25 : Number(raw);
    return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 25;
}
function coinScoreBreakdown(coin, extras = {}) {
    // V3 tanpa mode eksplisit: rincian gabungan V1+V2 supaya
    // transparan komponen mana yang menahan koin.
    if (!extras.scoreMode && extras.cfg && v3Active(extras.cfg)) {
        return [
            ...coinScoreBreakdown(coin, { ...extras, scoreMode: "simple" }).map((x) => ({ ...x, key: `v1-${x.key}`, label: `V1 · ${x.label}` })),
            ...researchScoreBreakdown(coin, extras).map((x) => ({ ...x, key: `v2-${x.key}`, label: `V2 · ${x.label}` })),
        ];
    }
    if ((extras.scoreMode ?? (extras.cfg && v2Active(extras.cfg) && !v1Active(extras.cfg) ? "riset" : "simple")) === "riset") return researchScoreBreakdown(coin, extras);
    const parts = [];
    const add = (key, label, points, max, detail) => parts.push({ key, label, points, max, detail });
    add("mayhem", "Mayhem", coin?.mayhem === false ? 15 : coin?.mayhem === true ? 0 : 7, 15,
        coin?.mayhem === false ? "bukan Mayhem" : coin?.mayhem === true ? "Mayhem Mode" : "belum terbaca (nilai tengah)");
    const devBuyKnown = coin?.devBuySol != null && Number.isFinite(Number(coin.devBuySol));
    const devBuy = devBuyKnown ? Number(coin.devBuySol) : NaN;
    add("devBuy", "Dev/creator buy awal", !devBuyKnown ? 5 : devBuy <= 0 ? 5 : devBuy < 0.1 ? 6 : devBuy <= 1 ? 15 : devBuy <= 3 ? 12 : devBuy <= 10 ? 6 : 0, 15,
        !devBuyKnown ? "belum terbaca (nilai tengah)" : devBuy > 0 ? `${devBuy.toFixed(2)} SOL` : "0 SOL (terkonfirmasi dev tidak beli)");
    const rate = Number(extras.solUsd) || 0;
    const mcapUsd = Number(extras.mcapUsd) || (Number(coin?.mcapSol) > 0 && rate > 0 ? Number(coin.mcapSol) * rate : 0);
    add("mcap", "Mcap awal", !(mcapUsd > 0) ? 5 : mcapUsd < 1000 ? 0 : mcapUsd < 2500 ? 8 : mcapUsd < 6000 ? 12 : mcapUsd < 15000 ? 15 : mcapUsd < 50000 ? 10 : 5, 15,
        mcapUsd > 0 ? `$${Math.round(mcapUsd).toLocaleString("en-US")}` : "belum terbaca (nilai tengah)");
    const age = Number(coin?.ageSec);
    add("age", "Umur saat terdeteksi", !Number.isFinite(age) ? 5 : age <= 2 ? 10 : age <= 10 ? 8 : age <= 30 ? 5 : age <= 180 ? 2 : 0, 10,
        Number.isFinite(age) ? `${age.toFixed(1).replace(".", ",")} dtk` : "belum terbaca (nilai tengah)");
    const stats = extras.devStats ?? coin?.devRug ?? null;
    add("creator", "Riwayat creator/dev", extras.devWinner ? 25 : !stats ? 7 : stats.rugCount > 0 ? (stats.avgMcapUsd >= 5000 ? 6 : 0) : stats.priorCount > 0 ? 15 : 10, 25,
        extras.devWinner ? "dev winner" : !stats ? "belum terbaca (nilai tengah)" : stats.rugCount > 0 ? `pernah rug ${stats.rugCount}x, rata-rata mcap $${Math.round(stats.avgMcapUsd || 0).toLocaleString("en-US")}` : stats.priorCount > 0 ? `${stats.priorCount} koin sebelumnya, tanpa rug` : "creator baru, belum ada riwayat");
    const sig = extras.rugSignals ?? null;
    if (!sig || sig.topHolderPct < 0) {
        add("topHolder", "Top holder / bundle", 5, 10, "belum terbaca (nilai tengah)");
        add("top10", "Top 10 holder / bundle", 5, 10, "belum terbaca (nilai tengah)");
    } else {
        add("topHolder", "Top holder / bundle", sig.topHolderPct <= 10 ? 10 : sig.topHolderPct <= 25 ? 7 : sig.topHolderPct <= 40 ? 3 : 0, 10,
            `${sig.topHolderPct.toFixed(1).replace(".", ",")}% supply`);
        add("top10", "Top 10 holder / bundle", sig.top10Pct <= 25 ? 10 : sig.top10Pct <= 40 ? 7 : sig.top10Pct <= 60 ? 3 : 0, 10,
            `${sig.top10Pct.toFixed(1).replace(".", ",")}% supply`);
    }
    return parts;
}
function coinScore(coin, extras = {}) {
    // Score V3 = gabungan tertimbang Score V1 (45%) + Score
    // V2 Riset Creator (55%). Gate-nya tetap dua-duanya wajib
    // mencapai ambang level, bukan cuma rata-rata ini.
    if (!extras.scoreMode && extras.cfg && v3Active(extras.cfg)) {
        const v1 = coinScore(coin, { ...extras, scoreMode: "simple" });
        const v2 = coinScore(coin, { ...extras, scoreMode: "riset" });
        return Math.min(100, Math.max(0, Math.round(v1 * 0.45 + v2 * 0.55)));
    }
    const total = coinScoreBreakdown(coin, extras).reduce((a, x) => a + x.points, 0);
    return Math.min(100, Math.max(0, Math.round(total)));
}
function antiRugLevelOf(cfg) {
    return ["off", "normal", "hard"].includes(cfg?.antiRugLevel) ? cfg.antiRugLevel : "normal";
}
// Filter V1 = filter sekarang persis (Score Simple custom,
// Anti Rug Creator level pilihan, sosial, Dikroyok Sniper).
// Filter V2 = baru dari riset (Score Riset Creator ambang 65
// + HARD veto creator/funder/supply).
// Filter V3 = satu seekbar Level 0-100%: Muse yang
// mengombinasikan semua filter (Score V1+V2, Anti Rug
// Creator HARD, Dikroyok Sniper, sosial, supply/bundle/top
// holder, dev buy, mcap, momentum/arus). TP/SL/hold ikut
// settingan bot, V3 tidak mengubahnya. Dirancang paling
// akurat menurut riset, belum terbukti profit sebelum data
// trial cukup — akurasi per level dibuktikan History/
// Ringkasan Detail Order, bukan klaim.
// V1/V2/V3 bisa salah satu atau kombinasi (AND: semua yang
// aktif wajib lolos; manual hanya bisa memperketat V3).
const FILTER_VERSIONS = ["v1", "v2", "v3", "v1v2", "v1v3", "v2v3", "v1v2v3"];
function filterVersionOf(cfg) {
    if (FILTER_VERSIONS.includes(cfg?.filterVersion)) return cfg.filterVersion;
    return cfg?.scoreMode === "riset" ? "v2" : "v1";
}
function v1Active(cfg) { return filterVersionOf(cfg).includes("v1"); }
function v2Active(cfg) { return filterVersionOf(cfg).includes("v2"); }
function v3Active(cfg) { return filterVersionOf(cfg).includes("v3"); }
function filterVersionLabel(cfgOrVersion) {
    const v = typeof cfgOrVersion === "string" ? cfgOrVersion : filterVersionOf(cfgOrVersion);
    const parts = ["v1", "v2", "v3"].filter((x) => v.includes(x)).map((x) => x.toUpperCase());
    return parts.length ? parts.join("+") : "V1";
}
function toggleFilterVersion(cfg, ver) {
    const active = new Set(["v1", "v2", "v3"].filter((x) => filterVersionOf(cfg).includes(x)));
    if (active.has(ver)) {
        if (active.size <= 1) return filterVersionOf(cfg);
        active.delete(ver);
    } else active.add(ver);
    return ["v1", "v2", "v3"].filter((x) => active.has(x)).join("");
}
function researchMinScoreOf(cfg) {
    const n = Number(cfg?.researchMinScore);
    return Number.isFinite(n) && n > 0 ? Math.min(100, n) : 65;
}
function v3LevelOf(cfg) {
    const n = Number(cfg?.v3Level);
    return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 65;
}
// Kombinasi otomatis Filter V3 dari Level. Semua ambang
// bergerak searah: level naik = makin ketat di semua sisi.
// Jangkar riset: Level ±65 ≈ Score Riset 65 + HARD veto;
// sosial baru wajib di level tinggi (efeknya lemah menurut
// riset), Dikroyok Sniper wajib mulai Level 35, Anti Rug
// HARD fail-closed mulai Level 30.
function v3Derived(cfg) {
    const level = v3LevelOf(cfg);
    const t = level / 100;
    return {
        v3Level: level,
        minScore: Math.round(10 + 55 * t),
        researchMinScore: Math.round(40 + 40 * t),
        antiRugLevel: level >= 30 ? "hard" : "normal",
        requireSwarm: level >= 35,
        swarmMinBuyers: Math.round(3 + 7 * t),
        swarmMinSol: Math.round((0.5 + 3.5 * t) * 10) / 10,
        swarmWindowSec: Math.round(10 - 7 * t),
        requireSocial: level >= 55,
        socialMinCount: level >= 85 ? 2 : 1,
        maxTopHolderPct: Math.round(25 - 15 * t),
        maxTop10Pct: Math.round(45 - 20 * t),
        maxDevBuyUsd: Math.round(600 - 450 * t),
        minMcapUsd: Math.round(1200 + 4800 * t),
        maxMcapUsd: Math.round(120000 - 70000 * t),
        minLiquidityUsd: Math.round(1500 * t * t),
        maxAgeSec: Math.round(180 - 150 * t),
        skipMayhem: true,
        skipDevRug: true,
        skipDevSellFast: true,
        // Gate arus/supply khusus V3 (di luar field manual):
        v3MaxClusterPct: Math.round(70 - 40 * t),
        v3MaxSellRatio: Math.round((0.9 - 0.6 * t) * 100) / 100,
        v3MaxDevSharePct: Math.round(15 - 7 * t),
    };
}
// Config efektif yang benar-benar menggerbang auto buy.
// V3 saja = kombinasi level apa adanya (manual diabaikan,
// settingnya cuma seekbar). V3 dikombinasi V1/V2 = yang
// lebih ketat yang berlaku per komponen (AND). Field di
// luar filter (buy, cap, cooldown, TP/SL/hold) tidak diubah.
// Filter by Pola ganda: cfg.patternFilters = JSON
// [{key,name,mayhem,features,exit:{tpPct,slPct,holdSec}}].
// Config lama satu pola (patternFilterKey/Name/Features)
// dibaca sebagai satu pola. Koin lolos bila mirip >=70% ke
// SALAH SATU pola aktif (ATAU — pola adalah bentuk
// alternatif, AND antar pola nyaris mustahil); TP/SL/hold
// posisi ikut pola paling mirip yang cocok.
const PATTERN_FILTER_MAX = 20;
function patternFiltersOf(cfg) {
    const out = [];
    const push = (entry) => {
        if (!entry || typeof entry !== "object" || !entry.key || out.some((x) => x.key === String(entry.key))) return;
        let features = entry.features ?? null;
        if (typeof features === "string") { try { features = JSON.parse(features); } catch { features = null; } }
        if (!features?.fields) return;
        const exit = entry.exit && Number(entry.exit.tpPct) > 0
            ? { tpPct: Number(entry.exit.tpPct), slPct: Number(entry.exit.slPct) || 0, holdSec: Number(entry.exit.holdSec) || 0,
                profitDurationAvgSec: Number(entry.exit.profitDurationAvgSec) > 0 ? Number(entry.exit.profitDurationAvgSec) : null,
                profitDurationN: Math.max(0, Math.round(Number(entry.exit.profitDurationN) || 0)) }
            : null;
        out.push({
            key: String(entry.key),
            name: String(entry.name || "Pola"),
            mayhem: entry.mayhem === true || features.fields?.mayhem?.v === "Mayhem",
            trust: entry.trust === true,
            trustScore: Number(entry.trustScore) > 0 ? Math.round(Number(entry.trustScore)) : null,
            features,
            exit,
        });
    };
    try {
        const arr = JSON.parse(cfg?.patternFilters || "[]");
        if (Array.isArray(arr)) arr.forEach(push);
    } catch { /* daftar pola rusak: jatuh ke pola lama */ }
    if (!out.length && cfg?.patternFilterKey) {
        push({ key: cfg.patternFilterKey, name: cfg.patternFilterName, features: cfg.patternFilterFeatures, exit: null });
    }
    return out.slice(0, PATTERN_FILTER_MAX);
}
// Ada pola Mayhem aktif? Mayhem otomatis TIDAK di-skip;
// semua pola Biasa = setting default Mayhem skip.
function patternFilterIsMayhem(cfg) {
    return patternFiltersOf(cfg).some((entry) => entry.mayhem);
}
function coinPatternFeatures(coin, rate) {
    return patternFeaturesOf({
        mcap0Sol: coin?.mcapSol ?? 0,
        mcap0Usd: coin?.mcapSol > 0 && rate > 0 ? coin.mcapSol * rate : 0,
        devBuySol: coin?.devBuySol ?? null,
        mayhem: coin?.mayhem ?? null,
        snaps: {},
        f30: coin?.swarm?.checked ? {
            buyers: coin.swarm.independentBuyers ?? coin.swarm.buyers ?? 0,
            solIn: coin.swarm.solIn ?? 0,
            solOut: typeof coin.swarm.solOut === "number" ? coin.swarm.solOut : null,
            topSharePct: typeof coin.swarm.topSharePct === "number" ? coin.swarm.topSharePct : null, devSell: null,
        } : null,
    });
}
// Kemiripan koin ke tiap pola aktif, urut cocok dulu lalu
// kemiripan tertinggi. Pola Mayhem hanya cocok koin Mayhem
// (atau belum terbaca, diputuskan cek bonding curve sebelum
// broadcast); pola Biasa tidak pernah cocok koin Mayhem,
// walau pola Mayhem lain ikut aktif.
function matchPatternFilters(cfg, coin, rate) {
    const pats = patternFiltersOf(cfg);
    if (!pats.length || !coin) return [];
    const feats = coinPatternFeatures(coin, rate);
    return pats.map((entry) => {
        const mayhemOk = entry.mayhem ? coin.mayhem !== false : coin.mayhem !== true;
        if (entry.trust) {
            // Trust (filter pasti profit): fleksibel toleransi
            // 10% pada karakter inti/unik — kemiripan inti
            // >=90% (bucket tetangga masih dapat nilai 85%),
            // hal sepele (mcap awal) tidak dihitung sama
            // sekali. Minimal 2 karakter inti terbaca; inti
            // belum cukup terbaca = tidak lolos fail-closed.
            const t = trustPatternSimilarity(feats, entry.features);
            return { ...entry, similarity: t.similarity, coreKnown: t.coreKnown,
                matched: mayhemOk && t.coreKnown >= 2 && t.similarity >= 90 };
        }
        const similarity = patternFeatureSimilarity(feats, entry.features);
        return { ...entry, similarity, coreKnown: null, matched: mayhemOk && similarity >= 70 };
    }).sort((a, b) => (Number(b.matched) - Number(a.matched)) || (b.similarity - a.similarity));
}
function bestPatternMatch(cfg, coin, rate) {
    return matchPatternFilters(cfg, coin, rate).find((m) => m.matched) ?? null;
}
function patternExitOfMatch(match) {
    return match?.exit
        ? { takeProfitPct: match.exit.tpPct, stopLossPct: match.exit.slPct, holdSec: match.exit.holdSec, patternName: match.name,
            trust: match.trust === true,
            profitDurationAvgSec: match.exit.profitDurationAvgSec ?? null,
            profitDurationN: match.exit.profitDurationN ?? 0 }
        : null;
}
// Label keterangan filter yang meloloskan satu order
// terealisasi, dari snapshot filtersUsed saat buy: pola yang
// cocok (bisa beberapa), template, versi V1/V2/V3, manual /
// filter OFF. History lama tanpa snapshot = jujur kosong.
function orderFilterLabels(record) {
    const f = record?.filtersUsed;
    if (!f) return ["Filter tidak tercatat (history lama)"];
    const labels = [];
    if (!f.auto) labels.push("Buy manual (override filter)");
    else if (!f.filtersOn) labels.push("Filter OFF (mode cepat)");
    const used = Array.isArray(f.patternFiltersUsed) ? f.patternFiltersUsed : [];
    const matched = used.filter((entry) => entry?.matched);
    for (const entry of matched) {
        labels.push(entry.trust
            ? `🛡️ Trust ${entry.name}${entry.mayhem ? " ⚠️ MAYHEM" : ""}${typeof entry.similarity === "number" ? ` · inti mirip ${entry.similarity}% (toleransi 10%)` : ""}`
            : `🧬 Pola ${entry.name}${entry.mayhem ? " ⚠️ MAYHEM" : ""}${typeof entry.similarity === "number" ? ` · mirip ${entry.similarity}%` : ""}`);
    }
    if (f.auto && f.filtersOn && used.length && !matched.length) {
        labels.push("🧬 Filter by Pola aktif, tidak ada pola cocok tercatat saat buy (Biasa/Mayhem ≥70%, Trust inti ≥90%)");
    }
    if (f.scalpTemplate) labels.push(`🧩 Template ${f.scalpTemplate}`);
    else if (f.templateName && !String(f.templateName).startsWith("Pola ")) labels.push(String(f.templateName));
    if (f.filtersOn) {
        labels.push(`Filter ${filterVersionLabel(f.filterVersion || "v1")}${f.v3Level != null ? ` Level ${f.v3Level}%` : ""}`);
    }
    return labels.length ? labels : ["Filter manual"];
}
function effectiveFilterCfg(cfg) {
    if (!cfg || !v3Active(cfg)) return cfg;
    const d = v3Derived(cfg);
    if (!v1Active(cfg) && !v2Active(cfg)) return { ...cfg, ...d, skipMayhem: patternFilterIsMayhem(cfg) ? false : d.skipMayhem };
    const minPositive = (a, b) => {
        const x = Number(a) > 0 ? Number(a) : 0;
        const y = Number(b) > 0 ? Number(b) : 0;
        return x && y ? Math.min(x, y) : x || y;
    };
    const rugRank = { off: 0, normal: 1, hard: 2 };
    const manualRug = v1Active(cfg) ? antiRugLevelOf(cfg) : "off";
    const requireSwarm = Boolean((v1Active(cfg) && cfg.requireSwarm) || d.requireSwarm);
    const requireSocial = Boolean((v1Active(cfg) && cfg.requireSocial) || d.requireSocial);
    return {
        ...cfg,
        ...d,
        minScore: v1Active(cfg) ? Math.max(minScoreOf(cfg), d.minScore) : d.minScore,
        researchMinScore: v2Active(cfg) ? Math.max(researchMinScoreOf(cfg), d.researchMinScore) : d.researchMinScore,
        antiRugLevel: rugRank[manualRug] > rugRank[d.antiRugLevel] ? manualRug : d.antiRugLevel,
        requireSwarm,
        swarmMinBuyers: requireSwarm ? Math.max(v1Active(cfg) && cfg.requireSwarm ? Math.max(1, Number(cfg.swarmMinBuyers) || 5) : 0, d.requireSwarm ? d.swarmMinBuyers : 0) : d.swarmMinBuyers,
        swarmMinSol: requireSwarm ? Math.max(v1Active(cfg) && cfg.requireSwarm ? Math.max(0, Number(cfg.swarmMinSol) || 0) : 0, d.requireSwarm ? d.swarmMinSol : 0) : d.swarmMinSol,
        swarmWindowSec: requireSwarm ? Math.min(v1Active(cfg) && cfg.requireSwarm ? Math.min(30, Math.max(1, Number(cfg.swarmWindowSec) || 3)) : 30, d.requireSwarm ? d.swarmWindowSec : 30) : d.swarmWindowSec,
        requireSocial,
        socialMinCount: requireSocial ? Math.max(v1Active(cfg) && cfg.requireSocial ? Math.min(3, Math.max(1, Number(cfg.socialMinCount) || 1)) : 0, d.requireSocial ? d.socialMinCount : 0) : d.socialMinCount,
        maxTopHolderPct: minPositive(cfg.maxTopHolderPct, d.maxTopHolderPct),
        maxTop10Pct: minPositive(cfg.maxTop10Pct, d.maxTop10Pct),
        maxDevBuyUsd: minPositive(cfg.maxDevBuyUsd, d.maxDevBuyUsd),
        minMcapUsd: Math.max(Number(cfg.minMcapUsd) || 0, d.minMcapUsd),
        maxMcapUsd: minPositive(cfg.maxMcapUsd, d.maxMcapUsd),
        minLiquidityUsd: Math.max(Number(cfg.minLiquidityUsd) || 0, d.minLiquidityUsd),
        maxAgeSec: minPositive(cfg.maxAgeSec, d.maxAgeSec),
        skipMayhem: patternFilterIsMayhem(cfg) ? false : Boolean(cfg.skipMayhem || d.skipMayhem),
        skipDevRug: Boolean(cfg.skipDevRug || d.skipDevRug),
        skipDevSellFast: Boolean(cfg.skipDevSellFast || d.skipDevSellFast),
    };
}
// Gate arus/supply khusus V3: cluster bundle, tekanan sell
// awal, dan porsi token dev. Data belum terbaca di level
// HARD sudah fail-closed lewat Anti Rug HARD; di level
// rendah gate ini hanya menolak bila datanya sudah terbaca
// dan memang jelek.
function v3GateSkip(coin, cfg, extras = {}) {
    if (!v3Active(cfg)) return "";
    const d = cfg.v3MaxClusterPct != null ? cfg : { ...cfg, ...v3Derived(cfg) };
    const swarm = extras.swarm ?? coin?.swarm ?? null;
    if (swarm?.checked) {
        if (Number(swarm.clusterSharePct) > d.v3MaxClusterPct)
            return `Filter V3 Level ${d.v3Level}%: cluster bundle ${Math.round(swarm.clusterSharePct)}% > ${d.v3MaxClusterPct}%`;
        if (swarm.buyCount > 0 && swarm.sellCount / swarm.buyCount > d.v3MaxSellRatio)
            return `Filter V3 Level ${d.v3Level}%: tekanan sell awal ${swarm.sellCount}/${swarm.buyCount} buy terlalu tinggi`;
    }
    const sig = extras.rugSignals ?? null;
    if (sig && sig.devTokenPct > d.v3MaxDevSharePct)
        return `Filter V3 Level ${d.v3Level}%: dev pegang ${sig.devTokenPct.toFixed(1).replace(".", ",")}% > ${d.v3MaxDevSharePct}%`;
    return "";
}
function socialCount(socials) {
    if (!socials?.checked) return null;
    return [socials.twitter, socials.telegram, socials.website].filter(Boolean).length;
}
function swarmOfCoin(coin, extras = {}) {
    return extras.swarm ?? coin?.swarm ?? null;
}
function swarmMet(swarm, cfg) {
    if (!swarm?.checked) return false;
    return swarm.independentBuyers >= Math.max(1, Number(cfg.swarmMinBuyers) || 5) &&
        swarm.solIn >= Math.max(0, Number(cfg.swarmMinSol) || 0);
}
function swarmGateSkip(coin, cfg, extras = {}) {
    if (!cfg.requireSwarm) return "";
    const swarm = swarmOfCoin(coin, extras);
    const needBuyers = Math.max(1, Number(cfg.swarmMinBuyers) || 5);
    const needSol = Math.max(0, Number(cfg.swarmMinSol) || 0);
    const win = Math.min(30, Math.max(1, Number(cfg.swarmWindowSec) || 3));
    if (!swarm?.checked)
        return `Dikroyok Sniper belum terbaca (butuh ≥${needBuyers} pembeli independen + ≥${needSol} SOL dalam ${win} dtk)`;
    if (swarmMet(swarm, cfg)) return "";
    return `belum dikroyok sniper: ${swarm.independentBuyers}/${needBuyers} pembeli independen · ${Number(swarm.solIn || 0).toFixed(2)}/${needSol} SOL dalam ${win} dtk`;
}
// Score template Riset Creator (hipotesis trial, bukan jaminan
// profit): creator 25, funder/cluster 20, supply 20, demand
// organik 15, dev buy+retensi 10, kualitas lampau 5,
// sosial/copycat 3, timing 2. Data funder/dev-funded/copycat
// yang belum bisa diverifikasi diberi nilai tengah + label
// jujur, dan veto HARD di bawah yang memutuskan fail-closed.
function researchScoreBreakdown(coin, extras = {}) {
    const parts = [];
    const add = (key, label, points, max, detail) => parts.push({ key, label, points: Math.round(Math.min(max, Math.max(0, points))), max, detail });
    const stats = extras.devStats ?? coin?.devRug ?? null;
    const sig = extras.rugSignals ?? null;
    const swarm = swarmOfCoin(coin, extras);
    const socials = extras.socials ?? coin?.socials ?? null;
    if (!stats) add("creator", "Riwayat creator", 7, 25, "belum terbaca (nilai tengah)");
    else {
        const dead = Number(stats.deadRatePct ?? (stats.priorCount ? (stats.rugCount / stats.priorCount) * 100 : 0));
        let pts = stats.priorCount === 0 ? 12 : dead >= 80 ? 0 : dead >= 60 ? 5 : dead >= 40 ? 10 : dead >= 20 ? 16 : 21;
        if ((stats.matureMigrationCount ?? 0) >= 2) pts += 4;
        else if ((stats.migrationCount ?? 0) >= 1) pts += 2;
        if ((stats.launches24h ?? stats.recentCount ?? 0) > 5) pts -= 6;
        add("creator", "Riwayat creator", pts, 25, `${stats.priorCount} token lampau · dead-rate ${Math.round(dead)}% · migrasi ${stats.migrationCount ?? 0} (matang ${stats.matureMigrationCount ?? 0}) · launch 24j ${stats.launches24h ?? stats.recentCount ?? 0}`);
    }
    if (!swarm?.checked) add("cluster", "Funder/cluster", 10, 20, "funder belum terverifikasi (nilai tengah); cluster dibaca dari slot buy awal");
    else {
        const share = Number(swarm.clusterSharePct) || 0;
        add("cluster", "Funder/cluster", share >= 70 ? 4 : share >= 50 ? 9 : share >= 35 ? 14 : 18, 20,
            `cluster slot terbesar ${swarm.clusterBuyers} pembeli (${Math.round(share)}%) · funder belum terverifikasi`);
    }
    if (!sig || sig.topHolderPct < 0) add("supply", "Struktur supply", 8, 20, "bundle/top10/dev-funded belum terbaca (nilai tengah)");
    else {
        let pts = 20;
        if (sig.top10Pct > 35) pts -= 10; else if (sig.top10Pct > 25) pts -= 5;
        if (sig.topHolderPct >= 12) pts -= 6; else if (sig.topHolderPct > 8) pts -= 3;
        if (sig.devTokenPct > 10) pts -= 6; else if (sig.devTokenPct > 5) pts -= 3;
        add("supply", "Struktur supply", pts, 20, `top holder ${sig.topHolderPct.toFixed(1).replace(".", ",")}% · top10 ${sig.top10Pct.toFixed(1).replace(".", ",")}% · dev pegang ${sig.devTokenPct >= 0 ? `${sig.devTokenPct.toFixed(1).replace(".", ",")}%` : "?"} · dev-funded belum terverifikasi`);
    }
    if (!swarm?.checked) add("demand", "Demand organik (dikroyok sniper)", 5, 15, "serangan buy awal belum terbaca");
    else {
        const pts = Math.min(15, swarm.independentBuyers * 1.6 + Math.min(6, swarm.solIn) + Math.min(3, swarm.knownSnipers));
        add("demand", "Demand organik (dikroyok sniper)", pts, 15,
            `${swarm.independentBuyers} pembeli independen (${swarm.buyers} unik) · ${Number(swarm.solIn || 0).toFixed(2)} SOL masuk · ${swarm.buyCount} buy/${swarm.sellCount} sell · sniper dikenal ${swarm.knownSnipers}`);
    }
    const devBuy = Number(coin?.devBuySol);
    let devPts = !(devBuy > 0) ? 4 : devBuy < 0.1 ? 5 : devBuy <= 1 ? 8 : devBuy <= 3 ? 6 : devBuy <= 10 ? 3 : 0;
    if (sig && sig.devTokenPct >= 0) {
        if (devBuy > 0.05 && sig.devTokenPct < 0.1) devPts = 0;
        else if (sig.devTokenPct > 0) devPts += 2;
    }
    add("devRetain", "Dev buy + retensi", devPts, 10, devBuy > 0 ? `dev buy ${devBuy.toFixed(2)} SOL${sig && sig.devTokenPct >= 0 ? ` · sisa token dev ${sig.devTokenPct.toFixed(1).replace(".", ",")}%` : ""}` : "dev buy 0/belum terbaca");
    if (!stats) add("past", "Kualitas token lampau", 2, 5, "belum terbaca");
    else add("past", "Kualitas token lampau", stats.avgMcapUsd >= 10000 ? 5 : stats.avgMcapUsd >= 5000 ? 4 : stats.bestMcapUsd >= 10000 ? 3 : stats.priorCount ? 1 : 2, 5,
        `rata-rata mcap $${Math.round(stats.avgMcapUsd || 0).toLocaleString("en-US")} · terbaik $${Math.round(stats.bestMcapUsd || 0).toLocaleString("en-US")}`);
    const sc = socialCount(socials);
    add("social", "Sosial/copycat", coin?.copycatSuspect ? 0 : sc == null ? 1 : sc >= 2 ? 3 : sc === 1 ? 2 : 1, 3,
        coin?.copycatSuspect ? "copycat jelas (simbol sama token lain sesi ini)" : sc == null ? "sosial belum terbaca" : `${sc} sosial terbaca`);
    const age = Number(coin?.ageSec);
    add("timing", "Timing", !Number.isFinite(age) ? 1 : age <= 3 ? 2 : age <= 10 ? 1 : 0, 2,
        Number.isFinite(age) ? `umur ${age.toFixed(1).replace(".", ",")} dtk` : "umur belum terbaca");
    return parts;
}
// Veto Anti Rug HARD template Riset Creator. Proxy jujur untuk
// data yang belum bisa dibaca langsung (funder/dev-funded/
// dev-sell berulang) tidak dikarang: yang belum terverifikasi
// + supply tidak bersih = fail-closed.
function researchVetoSkip(coin, cfg, extras = {}) {
    // Veto HARD berlaku untuk V2, dan untuk V3 mulai Level
    // 30 (sejalan Anti Rug HARD fail-closed di level itu).
    if (!v2Active(cfg) && !(v3Active(cfg) && v3LevelOf(cfg) >= 30)) return "";
    const stats = extras.devStats ?? coin?.devRug ?? null;
    const sig = extras.rugSignals ?? null;
    const swarm = swarmOfCoin(coin, extras);
    const totalCreated = Number(stats?.totalCreated ?? stats?.priorCount ?? 0);
    const dead = Number(stats?.deadRatePct ?? (stats?.priorCount ? (stats.rugCount / stats.priorCount) * 100 : 0));
    if (stats && totalCreated >= 20 && (stats.matureMigrationCount ?? 0) <= 1)
        return `Veto Riset HARD: creator ${totalCreated} token, migrasi matang cuma ${stats.matureMigrationCount ?? 0}`;
    if (stats && (stats.launches24h ?? stats.recentCount ?? 0) > 5)
        return `Veto Riset HARD: creator launch ${stats.launches24h ?? stats.recentCount} token/24 jam`;
    if (stats && stats.priorCount >= 5 && dead >= 80)
        return `Veto Riset HARD: dead-rate creator ${Math.round(dead)}% dari ${stats.priorCount} token`;
    if (coin?.complete && Number(coin.ageSec) < 60)
        return "Veto Riset HARD: instant/self-graduation (sudah migrasi di detik awal)";
    if (coin?.copycatSuspect)
        return "Veto Riset HARD: copycat jelas (simbol sama token lain sesi ini)";
    if (sig && sig.devTokenPct > 10)
        return `Veto Riset HARD: dev share ${sig.devTokenPct.toFixed(1).replace(".", ",")}% > 10%`;
    if (sig && sig.top10Pct > 35)
        return `Veto Riset HARD: top10 efektif ${sig.top10Pct.toFixed(1).replace(".", ",")}% > 35%`;
    if (sig && sig.topHolderPct >= 12)
        return `Veto Riset HARD: bundle/top holder dipegang ${sig.topHolderPct.toFixed(1).replace(".", ",")}% ≥ 12%${swarm?.checked ? ` · cluster buy ${Math.round(swarm.clusterSharePct)}%` : ""}`;
    if (sig && sig.devTokenPct >= 0 && sig.topHolderPct >= 0 && sig.devTokenPct + sig.topHolderPct >= 25)
        return `Veto Riset HARD: creator+cluster ±${(sig.devTokenPct + sig.topHolderPct).toFixed(1).replace(".", ",")}% ≥ 25%`;
    const devBuy = Number(coin?.devBuySol) || 0;
    if (sig && devBuy > 0.05 && sig.devTokenPct >= 0) {
        const initialSharePct = Math.min(80, 107.3 * (1 - 30 / (30 + devBuy)));
        if (initialSharePct > 0.5 && sig.devTokenPct < initialSharePct * 0.75)
            return "Veto Riset HARD: dev sell/transfer ≥25% sebelum entry";
        if (Number(coin.ageSec) <= 10 && sig.devTokenPct < 0.1)
            return "Veto Riset HARD: dev sell ≤10 detik";
    }
    const supplyClean = !!sig && sig.topHolderPct >= 0 && sig.topHolderPct < 12 && sig.top10Pct >= 0 && sig.top10Pct <= 35 && sig.devTokenPct >= 0 && sig.devTokenPct <= 10;
    if ((!stats || !sig || sig.topHolderPct < 0) && !supplyClean)
        return "Veto Riset HARD: data creator/supply belum terverifikasi + supply belum bersih (fail-closed)";
    return "";
}
function exitRulesOf(cfg, position) {
    // Posisi yang diloloskan Filter by Pola membawa exit
    // polanya sendiri (TP/SL/hold pola paling mirip saat
    // buy); posisi lain ikut settingan bot yang aktif.
    const pe = position?.patternExit ?? position?.filtersUsed?.patternExit;
    if (pe && Number(pe.takeProfitPct) > 0) {
        return { takeProfitPct: Number(pe.takeProfitPct), stopLossPct: Number(pe.stopLossPct) || 0, holdSec: Number(pe.holdSec) || 0, nyopet: false };
    }
    return { takeProfitPct: cfg.takeProfitPct, stopLossPct: cfg.stopLossPct, holdSec: cfg.holdSec, nyopet: false };
}
// Snapshot filter yang dipakai saat buy + fakta koin saat itu,
// nempel di posisi lalu ikut ke history saat close, supaya
// dropdown history + Ringkasan Detail Order bisa menilai setting mana
// yang sering profit. Trial dan real memakai bentuk sama,
// datanya tetap terpisah per mode.
function filtersSnapshot(rawCfg, coin, auto) {
    // Snapshot mencatat ambang EFEKTIF yang menggerbang buy
    // (kombinasi V3 level / yang lebih ketat bila kombinasi),
    // plus V3+level supaya Ringkasan Detail Order bisa menilai akurasi/ROI
    // per level dari data, bukan klaim.
    const cfg = effectiveFilterCfg(rawCfg);
    const patternMatches = coin
        ? matchPatternFilters(cfg, coin, Number(coin.solUsd) || 0)
        : patternFiltersOf(cfg).map((entry) => ({ ...entry, similarity: null, matched: false }));
    const matchedPatterns = patternMatches.filter((m) => m.matched);
    const bestMatch = matchedPatterns[0] ?? null;
    const patternExit = auto && cfg.filtersOn ? patternExitOfMatch(bestMatch) : null;
    return {
        auto: Boolean(auto),
        filtersOn: Boolean(cfg.filtersOn),
        minScore: minScoreOf(cfg),
        coinScore: typeof coin?.score === "number" ? coin.score : null,
        coinScoreBreakdown: Array.isArray(coin?.scoreBreakdown) ? coin.scoreBreakdown : [],
        antiRugLevel: v2Active(cfg) ? "hard" : antiRugLevelOf(cfg),
        scoreMode: v3Active(cfg) ? "v3" : v2Active(cfg) && !v1Active(cfg) ? "riset" : "simple",
        templateName: cfg.activeTemplate || (bestMatch ? `Pola ${bestMatch.name}` : v3Active(cfg) ? `Filter V3 Level ${v3LevelOf(cfg)}%` : v2Active(cfg) ? "Riset Creator" : ""),
        scalpTemplate: cfg.activeTemplate || "",
        filterVersion: filterVersionOf(cfg),
        researchMinScore: researchMinScoreOf(cfg),
        v1Score: typeof coin?.v1Score === "number" ? coin.v1Score : null,
        v2Score: typeof coin?.v2Score === "number" ? coin.v2Score : null,
        v1Pass: typeof coin?.v1Pass === "boolean" ? coin.v1Pass : null,
        v2Pass: typeof coin?.v2Pass === "boolean" ? coin.v2Pass : null,
        v3Level: v3Active(cfg) ? v3LevelOf(cfg) : null,
        v3Score: typeof coin?.v3Score === "number" ? coin.v3Score : null,
        v3Pass: typeof coin?.v3Pass === "boolean" ? coin.v3Pass : null,
        requireSwarm: Boolean(cfg.requireSwarm),
        swarmMinBuyers: Math.max(1, Number(cfg.swarmMinBuyers) || 5),
        swarmMinSol: Math.max(0, Number(cfg.swarmMinSol) || 0),
        swarmWindowSec: Math.min(30, Math.max(1, Number(cfg.swarmWindowSec) || 3)),
        coinSwarm: coin?.swarm ? {
            checked: Boolean(coin.swarm.checked),
            buyers: coin.swarm.buyers ?? 0,
            independentBuyers: coin.swarm.independentBuyers ?? 0,
            buyCount: coin.swarm.buyCount ?? 0,
            sellCount: coin.swarm.sellCount ?? 0,
            solIn: coin.swarm.solIn ?? 0,
            knownSnipers: coin.swarm.knownSnipers ?? 0,
            clusterBuyers: coin.swarm.clusterBuyers ?? 0,
            clusterSharePct: coin.swarm.clusterSharePct ?? 0,
            latencyMs: coin.swarm.latencyMs ?? null,
            fast: Boolean(coin.swarm.fast),
        } : null,
        requireSocial: Boolean(cfg.requireSocial),
        socialMinCount: Math.min(3, Math.max(1, Number(cfg.socialMinCount) || 1)),
        coinSocials: coin?.socials ? {
            twitter: coin.socials.twitter || "",
            telegram: coin.socials.telegram || "",
            website: coin.socials.website || "",
            checked: Boolean(coin.socials.checked),
        } : null,
        skipMayhem: Boolean(cfg.skipMayhem),
        skipDevRug: Boolean(cfg.skipDevRug),
        maxAgeSec: cfg.maxAgeSec ?? 0,
        maxDevBuyUsd: cfg.maxDevBuyUsd ?? 0,
        minMcapUsd: cfg.minMcapUsd ?? 0,
        maxMcapUsd: cfg.maxMcapUsd ?? 0,
        maxTopHolderPct: cfg.maxTopHolderPct ?? 0,
        maxTop10Pct: cfg.maxTop10Pct ?? 0,
        minLiquidityUsd: cfg.minLiquidityUsd ?? 0,
        skipDevSellFast: Boolean(cfg.skipDevSellFast),
        buyUsd: cfg.buyUsd ?? 0,
        takeProfitPct: patternExit?.takeProfitPct ?? cfg.takeProfitPct ?? 0,
        stopLossPct: patternExit?.stopLossPct ?? cfg.stopLossPct ?? 0,
        holdSec: patternExit?.holdSec ?? cfg.holdSec ?? 0,
        // Keterangan filter yang meloloskan order ini untuk
        // Ringkasan Detail Order: semua pola aktif + kemiripan
        // + mana yang cocok (bisa beberapa sekaligus).
        patternFiltersUsed: patternMatches.map((m) => ({
            key: m.key, name: m.name, mayhem: m.mayhem, trust: m.trust === true,
            similarity: m.similarity, coreKnown: m.coreKnown ?? null, matched: m.matched, exit: m.exit,
        })),
        patternMatchedNames: matchedPatterns.map((m) => m.name),
        patternExit,
        coinAgeSec: coin?.ageSec ?? null,
        coinMayhem: coin?.mayhem ?? null,
        coinDevBuySol: coin?.devBuySol ?? null,
        coinSource: coin?.source ?? "",
    };
}
// Histori pola konfigurasi: satu pola = kombinasi konfigurasi
// filter+score+buy+TP/SL/hold yang sama. Nama random permanen
// diturunkan deterministik dari kunci pola+mode, jadi nama
// pola yang sama tidak berubah antar reload/reset wallet,
// dan Trial/Real tetap terpisah.
const PATTERN_BOOL_FIELDS = ["filtersOn", "skipMayhem", "skipDevRug", "skipDevSellFast", "requireSocial", "requireSwarm"];
const PATTERN_STR_FIELDS = ["antiRugLevel", "scoreMode", "templateName", "filterVersion", "scalpTemplate"];
const PATTERN_NUM_FIELDS = ["minScore", "socialMinCount", "maxAgeSec", "maxDevBuyUsd", "minMcapUsd", "maxMcapUsd", "maxTopHolderPct", "maxTop10Pct", "minLiquidityUsd", "buyUsd", "takeProfitPct", "stopLossPct", "holdSec", "swarmMinBuyers", "swarmMinSol", "swarmWindowSec", "researchMinScore", "v3Level"];
function patternKeyFromSnapshot(f) {
    if (!f) return "tidak-tercatat";
    return [...PATTERN_BOOL_FIELDS.map((k) => `${k}=${f[k] ? 1 : 0}`),
        ...PATTERN_STR_FIELDS.map((k) => `${k}=${f[k] || (k === "antiRugLevel" ? "normal" : k === "scoreMode" ? "simple" : "")}`),
        ...PATTERN_NUM_FIELDS.map((k) => `${k}=${Number(f[k] ?? (k === "minScore" ? 25 : k === "socialMinCount" ? 1 : 0))}`)].join("|");
}
function patternName(key, modeLabel) {
    const animals = [["🦊", "Rubah"], ["🐺", "Serigala"], ["🦅", "Elang"], ["🐯", "Harimau"], ["🦁", "Singa"], ["🐆", "Macan"], ["🦉", "Hantu"], ["🐙", "Gurita"], ["🦈", "Hiu"], ["🐲", "Naga"], ["🦌", "Rusa"], ["🐇", "Kelinci"], ["🦥", "Kungkang"], ["🐢", "Kura"], ["🦎", "Kadal"], ["🐝", "Lebah"]];
    const traits = ["Petir", "Senja", "Bara", "Angin", "Bulan", "Sungai", "Batu", "Awan", "Api", "Emas", "Perak", "Hijau", "Biru", "Merah", "Hitam", "Putih"];
    let h = 2166136261;
    const text = `${modeLabel}|${key}`;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    const a = animals[Math.abs(h) % animals.length];
    const t = traits[Math.abs(h >> 8) % traits.length];
    return `${a[0]} ${a[1]} ${t} ${Math.abs(h >> 16) % 90 + 10}`;
}
function patternStats(records, modeLabel) {
    const groups = new Map();
    for (const r of Array.isArray(records) ? records : []) {
        const f = r.filtersUsed;
        const key = patternKeyFromSnapshot(f);
        const g = groups.get(key) ?? {
            key, name: patternName(key, modeLabel), snapshot: f ?? null,
            n: 0, wins: 0, losses: 0, totalPct: 0, totalUsd: 0, usdCount: 0,
            totalBuyUsd: 0, pairedUsd: 0, pairedCount: 0, bestRoiPct: null, worstRoiPct: null,
            scoreTotal: 0, scoreCount: 0,
        };
        g.n += 1;
        if (r.pnlPct > 0) g.wins += 1; else if (r.pnlPct < 0) g.losses += 1;
        g.totalPct += r.pnlPct || 0;
        g.bestRoiPct = g.bestRoiPct == null ? (r.pnlPct || 0) : Math.max(g.bestRoiPct, r.pnlPct || 0);
        g.worstRoiPct = g.worstRoiPct == null ? (r.pnlPct || 0) : Math.min(g.worstRoiPct, r.pnlPct || 0);
        const buyUsd = Number(r.amountUsd ?? r.filtersUsed?.buyUsd);
        if (typeof r.pnlUsd === "number") { g.totalUsd += r.pnlUsd; g.usdCount += 1; }
        // ROI modal hanya dari trade yang PnL USD + modalnya
        // sama-sama tercatat; data campuran tidak lengkap =
        // fallback jumlah ROI per trade di bawah.
        if (buyUsd > 0 && typeof r.pnlUsd === "number") {
            g.totalBuyUsd += buyUsd;
            g.pairedUsd += r.pnlUsd;
            g.pairedCount += 1;
        }
        if (typeof f?.coinScore === "number") { g.scoreTotal += f.coinScore; g.scoreCount += 1; }
        groups.set(key, g);
    }
    return [...groups.values()].map((g) => ({
        ...g,
        winPct: g.n ? (g.wins / g.n) * 100 : 0,
        minusPct: g.n ? (g.losses / g.n) * 100 : 0,
        avgPct: g.n ? g.totalPct / g.n : 0,
        // ROI total ditimbang modal: total PnL USD / total modal
        // buy. Bila modal/PnL USD history lama tidak lengkap,
        // fallback jumlah ROI per trade (totalPct).
        totalRoiPct: g.pairedCount === g.n && g.totalBuyUsd > 0 ? (g.pairedUsd / g.totalBuyUsd) * 100 : g.totalPct,
        avgRoiPct: g.n ? g.totalPct / g.n : 0,
        layakDilirik: g.n > 0 && (g.wins / g.n) * 100 < 50 && (g.pairedCount === g.n && g.totalBuyUsd > 0 ? (g.pairedUsd / g.totalBuyUsd) * 100 : g.totalPct) > 0,
        avgUsd: g.usdCount ? g.totalUsd / g.usdCount : null,
        avgScore: g.scoreCount ? g.scoreTotal / g.scoreCount : null,
    }));
}
function patternSimilarity(a, b) {
    if (!a || !b) return 0;
    let points = 0, total = 0;
    for (const k of PATTERN_BOOL_FIELDS) { total += 2; if (Boolean(a[k]) === Boolean(b[k])) points += 2; }
    for (const k of PATTERN_STR_FIELDS) { total += 2; const dflt = k === "antiRugLevel" ? "normal" : k === "scoreMode" ? "simple" : ""; if ((a[k] || dflt) === (b[k] || dflt)) points += 2; }
    for (const k of PATTERN_NUM_FIELDS) {
        total += 1;
        const x = Number(a[k] ?? (k === "minScore" ? 25 : 0));
        const y = Number(b[k] ?? (k === "minScore" ? 25 : 0));
        if (x === y) points += 1;
        else if (k === "minScore" && Math.abs(x - y) <= 5) points += 0.7;
        else if ((k === "takeProfitPct" || k === "stopLossPct") && Math.abs(x - y) <= 10) points += 0.7;
        else if (x > 0 && y > 0 && Math.abs(x - y) / Math.max(x, y) <= 0.25) points += 0.7;
        else if (x > 0 && y > 0 && Math.abs(x - y) / Math.max(x, y) <= 0.5) points += 0.35;
    }
    return total ? Math.round((points / total) * 100) : 0;
}
function fmtUsdSigned(n) {
    return `${n >= 0 ? "+" : "-"}$${Math.abs(Number(n || 0)).toFixed(2)}`;
}
// --- Pengumpulan + pencarian pola harga (riset 29 Des 2026) ---
// Arsitektur hemat kuota, BUKAN subscribe trade semua token:
// Tier 0 semua event create PumpPortal dicatat (gratis menurut
// halaman fees PumpPortal), Tier 1 tape trade hanya sampel
// deterministik hash mint (default 1/4), Tier 2 tape token
// yang lolos filter murah dari event create saja. Helius tidak
// dipakai untuk pengumpulan ini sama sekali. Tape disimpan
// sparse (bucket agregat hanya bila ada trade) + snapshot
// horizon tetap, label = ROI bersih simulasi fill realistis.
// Bukti publik cenderung negatif (simulasi besar: semua exit
// rule rugi rata-rata; paper-trading beli-saat-launch rugi
// sebelum biaya) — pola di sini belum terbukti profit sampai
// ROI bersihnya positif berulang di periode segar.
// Fokus copet menit awal: durasi tape maks 60 dtk (1 menit).
const PATTERN_MAX_SEC = 60;
const PATTERN_HORIZONS = [5, 15, 30, 60];
// Tarif PumpPortal: subscribeTokenTrade 0,01 SOL/10.000 trade.
const PATTERN_TRADE_FEE_SOL_PER_10K = 0.01;
// Fee bonding curve pump.fun 1,25% per trade (creator 0,30% +
// protocol 0,95%). Block0 fee entry di block create tidak
// kena di sini karena entry label di detik ~31, bukan block 0.
const PATTERN_CURVE_FEE_PCT = 1.25;
// Asumsi label dinyatakan terang-terangan di UI: entry 0,1
// SOL, keputusan detik 30, fill harga bucket pertama >=31 dtk
// (delay 1 dtk, bukan harga yang terlihat saat keputusan),
// haircut slippage 2%, biaya tetap rent ATA+network ±0,0021
// SOL, exit TP +50% / SL -30% / timeout 60 dtk dari create.
const PATTERN_ENTRY_SOL = 0.1;
const PATTERN_FIXED_COST_SOL = 0.0021;
const PATTERN_SLIPPAGE_PCT = 2;
const PATTERN_MAX_CREATES = 5000;
const PATTERN_MAX_TAPES = 50000;
function patternDayKey(at = Date.now()) {
    const d = new Date(at);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function emptyPatternData() {
    return {
        v: 1,
        settings: { on: true, mode: "hemat", sampleEvery: 2, capSolPerDay: 0.30, maxTape: 96, serverOn: true, serverCreditCapPerDay: 1000000, funnelV: 4 },
        creates: [],
        tapes: [],
        active: [],
        resetAt: 0,
        stats: {
            day: patternDayKey(), createsToday: 0, tradeEventsToday: 0, tapesToday: 0, labeledToday: 0,
            totalCreates: 0, totalTapes: 0, gapCount: 0, gapMs: 0,
            droppedCap: 0, droppedFull: 0, droppedMayhem: 0, lastEventAt: 0, lastCreateAt: 0,
            firstTradeMsTotal: 0, firstTradeCount: 0,
            serverLastTickAt: 0, serverCreatesToday: 0, serverCreditsToday: 0,
            serverScansToday: 0, serverBlocksToday: 0, serverTapesTotal: 0,
            heliusLimitAt: 0, heliusLimitKind: "", heliusLimitCredits: 0, heliusPauseUntil: 0, heliusLimitClearedAt: 0,
        },
    };
}
function patternSettingsOf(data) {
    const s = data?.settings ?? {};
    // Pelebaran corong sekali jalan (funnelV 2): hanya nilai
    // BAWAAN lama yang naik (sampel 1/16->1/4, maks tape
    // 24->48, cap 0,05->0,15 SOL/hari, kredit Helius server
    // 30.000->1.000.000/hari). Nilai yang pernah diubah pengguna
    // sendiri dipertahankan, data pola tidak dihapus, dan
    // sesudah funnelV 2 pilihan pengguna selalu menang.
    const widened = Number(s.funnelV) >= 2;
    const creditWidened = Number(s.funnelV) >= 3;
    const twoMinWidened = Number(s.funnelV) >= 4;
    const sampleRaw = [2, 4, 8, 16, 32, 64].includes(Number(s.sampleEvery)) ? Number(s.sampleEvery) : 2;
    const capRaw = Number.isFinite(Number(s.capSolPerDay)) && Number(s.capSolPerDay) >= 0 ? Number(s.capSolPerDay) : 0.30;
    const maxTapeRaw = Math.min(192, Math.max(4, Math.round(Number(s.maxTape) || 96)));
    const creditRaw = Number.isFinite(Number(s.serverCreditCapPerDay)) && Number(s.serverCreditCapPerDay) >= 0 ? Math.round(Number(s.serverCreditCapPerDay)) : 1000000;
    return {
        on: s.on !== false,
        mode: s.mode === "penuh" ? "penuh" : "hemat",
        sampleEvery: !twoMinWidened && (sampleRaw === 4 || (!widened && sampleRaw === 16)) ? 2 : sampleRaw,
        capSolPerDay: !twoMinWidened && (capRaw === 0.15 || (!widened && capRaw === 0.05)) ? 0.30 : capRaw,
        maxTape: !twoMinWidened && (maxTapeRaw === 48 || (!widened && maxTapeRaw === 24)) ? 96 : maxTapeRaw,
        serverOn: s.serverOn !== false,
        serverCreditCapPerDay: !creditWidened && (creditRaw === 30000 || creditRaw === 500000) ? 1000000 : creditRaw,
        funnelV: 4,
    };
}
// Hash deterministik mint (FNV-1a): sampel yang sama di semua
// perangkat/reload, tidak bias pilihan manusia.
function patternMintHash(mint) {
    let h = 2166136261;
    const text = String(mint || "");
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
}
// Mode Penuh (tape semua koin) tidak boleh tanpa rem: cap 0
// di mode Penuh berarti cap bawaan 0,30 SOL/hari tetap
// berlaku dan tape berhenti otomatis saat tercapai.
// Status Helius limit hari ini dari stats kolektor server:
// kind "429" (jeda 10 detik, dicoba lagi otomatis) atau "cap" (cap kredit harian
// tercapai, Helius berhenti sampai reset harian; jalur
// publik tetap jalan). null = tidak limit.
function heliusLimitOf(stats, settings) {
    const cap = Number(settings?.serverCreditCapPerDay) || 0;
    const credits = Number(stats?.serverCreditsToday) || 0;
    const at = Number(stats?.heliusLimitAt) || 0;
    const today = at > 0 && patternDayKey(at) === patternDayKey();
    if (today && stats?.heliusLimitKind) {
        return { kind: stats.heliusLimitKind, at, credits: Number(stats.heliusLimitCredits) || credits, cap, pauseUntil: Number(stats.heliusPauseUntil) || 0 };
    }
    if (cap > 0 && credits >= cap) return { kind: "cap", at: 0, credits, cap, pauseUntil: 0 };
    return null;
}
const fmtJam = (ms) => ms > 0 ? new Date(ms).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", ".") : "-";
function patternEffectiveCapSol(settings) {
    const cap = Number(settings?.capSolPerDay) || 0;
    if (settings?.mode === "penuh" && !(cap > 0)) return 0.30;
    return cap;
}
// Dev buy awal dari event create PumpPortal: solAmount =
// SOL initial buy creator (0 = terkonfirmasi tidak beli);
// cadangan vSolInBondingCurve-30 (reserves awal 30 SOL).
// Tidak ada dua-duanya = null (belum terbaca), bukan 0.
function devBuyFromCreateEvent(d) {
    const sol = Number(d?.solAmount);
    if (Number.isFinite(sol) && d?.solAmount != null && d?.solAmount !== "")
        return Math.max(0, sol);
    const vSol = Number(d?.vSolInBondingCurve);
    if (Number.isFinite(vSol) && vSol > 0)
        return Math.max(0, Math.round((vSol - 30) * 10000) / 10000);
    return null;
}
function patternIsSample(mint, sampleEvery) {
    return patternMintHash(mint) % Math.max(1, sampleEvery) === 0;
}
const patRound = (n, d = 4) => {
    const v = Number(n);
    if (!Number.isFinite(v)) return 0;
    const f = 10 ** d;
    return Math.round(v * f) / f;
};
// ROI bersih dari kelipatan harga kotor: fee curve dua sisi +
// haircut slippage + biaya tetap sebagai fraksi modal entry.
function patternNetRoiPct(grossMultiple) {
    if (!(grossMultiple > 0)) return -100;
    const net = grossMultiple
        * (1 - PATTERN_CURVE_FEE_PCT / 100) ** 2
        * (1 - PATTERN_SLIPPAGE_PCT / 100)
        - PATTERN_FIXED_COST_SOL / PATTERN_ENTRY_SOL;
    return Math.round((net - 1) * 1000) / 10;
}
// Label satu tape selesai. buckets: [{t,bs,ss,b,s,by,mc}]
// (t detik bucket, bs/ss SOL buy/sell, b/s jumlah trade,
// by pembeli unik bucket, mc mcap SOL penutup bucket).
// snaps: {horizon: {mc,...}}. Entry fill = bucket pertama
// t>=31; tidak ada bucket sesudah itu = tidak bisa entry,
// label null (bukan dianggap profit/rugi).
function patternLabelTape(tape) {
    const buckets = Array.isArray(tape?.buckets) ? tape.buckets.filter((x) => x && x.mc > 0) : [];
    const entryBucket = buckets.find((x) => x.t >= 31);
    if (!entryBucket) return { roiNetPct: null, exitReason: "tidak ada trade sesudah detik 31 (entry tidak terisi)", entryMcapSol: null, exitMcapSol: null, roiHold: {} };
    const entryMc = entryBucket.mc;
    let exitMc = null, exitReason = "";
    for (const x of buckets) {
        if (x.t <= entryBucket.t) continue;
        const roi = (x.mc / entryMc - 1) * 100;
        if (roi >= 50) { exitMc = x.mc; exitReason = `TP +50% di ±${x.t} dtk`; break; }
        if (roi <= -30) { exitMc = x.mc; exitReason = `SL -30% di ±${x.t} dtk`; break; }
        if (x.t >= PATTERN_MAX_SEC) { exitMc = x.mc; exitReason = "timeout 60 dtk"; break; }
    }
    if (exitMc == null) {
        const last = buckets[buckets.length - 1];
        exitMc = last.mc;
        exitReason = `tape berakhir ±${last.t} dtk (harga trade terakhir)`;
    }
    const roiHold = {};
    for (const h of [30, 60]) {
        const snap = tape?.snaps?.[h];
        roiHold[h] = snap?.mc > 0 ? patternNetRoiPct(snap.mc / entryMc) : null;
    }
    return {
        roiNetPct: patternNetRoiPct(exitMc / entryMc),
        exitReason, entryMcapSol: patRound(entryMc, 3), exitMcapSol: patRound(exitMc, 3), roiHold,
    };
}
// Fitur komposisi awal pada horizon keputusan 30 dtk, hanya
// dari data yang sudah tersedia saat itu (anti-lookahead).
// Tiap field {v: label bucket, i: indeks ordinal} supaya
// pencarian pola mirip bisa memberi nilai sebagian untuk
// bucket tetangga.
function patternFeaturesOf(tape) {
    const f30 = tape?.f30 ?? {};
    const snap30 = tape?.snaps?.[30] ?? null;
    const shapeRoi = snap30 && tape?.mcap0Sol > 0 ? (snap30.mc / tape.mcap0Sol - 1) * 100 : null;
    const shape = shapeRoi == null ? { v: "bentuk ?", i: -1 }
        : shapeRoi > 100 ? { v: "naik kuat >+100%/30dtk", i: 4 }
        : shapeRoi > 20 ? { v: "naik +20..100%/30dtk", i: 3 }
        : shapeRoi >= -20 ? { v: "datar -20..+20%/30dtk", i: 2 }
        : shapeRoi >= -50 ? { v: "turun -50..-20%/30dtk", i: 1 }
        : { v: "dump <-50%/30dtk", i: 0 };
    const buyers = f30.buyers == null ? NaN : Number(f30.buyers);
    const buyersB = !Number.isFinite(buyers) ? { v: "pembeli ?", i: -1 }
        : buyers <= 2 ? { v: "pembeli 0-2/30dtk", i: 0 }
        : buyers <= 5 ? { v: "pembeli 3-5/30dtk", i: 1 }
        : buyers <= 10 ? { v: "pembeli 6-10/30dtk", i: 2 }
        : { v: "pembeli 11+/30dtk", i: 3 };
    const solIn = Number(f30.solIn) || 0, solOut = Number(f30.solOut) || 0;
    const netRatio = f30.solOut == null ? null
        : solIn + solOut > 0 ? (solIn - solOut) / (solIn + solOut) : null;
    const net = netRatio == null ? { v: "arus ?", i: -1 }
        : netRatio > 0.5 ? { v: "arus masuk kuat", i: 3 }
        : netRatio > 0.1 ? { v: "arus masuk", i: 2 }
        : netRatio >= -0.1 ? { v: "arus seimbang", i: 1 }
        : { v: "arus keluar", i: 0 };
    const devBuy = tape?.devBuySol == null ? NaN : Number(tape.devBuySol);
    const devBuyB = !Number.isFinite(devBuy) ? { v: "dev buy ?", i: -1 }
        : devBuy <= 0 ? { v: "dev buy 0", i: 0 }
        : devBuy < 0.1 ? { v: "dev buy <0,1 SOL", i: 1 }
        : devBuy <= 1 ? { v: "dev buy 0,1-1 SOL", i: 2 }
        : devBuy <= 3 ? { v: "dev buy 1-3 SOL", i: 3 }
        : { v: "dev buy >3 SOL", i: 4 };
    const mcapUsd = Number(tape?.mcap0Usd) || 0;
    const mcapB = mcapUsd > 0
        ? (mcapUsd < 2000 ? { v: "mcap awal <$2rb", i: 0 }
            : mcapUsd < 4000 ? { v: "mcap awal $2-4rb", i: 1 }
            : mcapUsd < 10000 ? { v: "mcap awal $4-10rb", i: 2 }
            : mcapUsd < 30000 ? { v: "mcap awal $10-30rb", i: 3 }
            : { v: "mcap awal >$30rb", i: 4 })
        : { v: "mcap awal ?", i: -1 };
    const mayhem = tape?.mayhem === true ? { v: "Mayhem", i: 1 }
        : tape?.mayhem === false ? { v: "bukan Mayhem", i: 0 }
        : { v: "Mayhem ?", i: -1 };
    const devSell = f30.devSell === true ? { v: "dev sell ≤30dtk", i: 1 }
        : f30.devSell === false ? { v: "dev belum sell 30dtk", i: 0 }
        : { v: "dev sell ?", i: -1 };
    const topShare = f30.topSharePct == null ? NaN : Number(f30.topSharePct);
    const topB = !Number.isFinite(topShare) ? { v: "pembeli terbesar ?", i: -1 }
        : topShare <= 25 ? { v: "pembeli terbesar ≤25% arus", i: 0 }
        : topShare <= 50 ? { v: "pembeli terbesar 25-50% arus", i: 1 }
        : { v: "pembeli terbesar >50% arus", i: 2 };
    const fields = { shape, buyers: buyersB, net, devBuy: devBuyB, mcap: mcapB, mayhem, devSell, topShare: topB };
    return {
        fields,
        key: Object.values(fields).map((x) => x.v).join("|"),
        label: Object.values(fields).filter((x) => x.i >= 0).map((x) => x.v).join(" · "),
    };
}
const PATTERN_FIELD_WEIGHTS = { shape: 3, buyers: 2, net: 2, devBuy: 1.5, mcap: 1.5, mayhem: 1, devSell: 1.5, topShare: 1.5 };
function patternFeatureSimilarity(a, b) {
    if (!a?.fields || !b?.fields) return 0;
    let points = 0, total = 0;
    for (const [k, w] of Object.entries(PATTERN_FIELD_WEIGHTS)) {
        const x = a.fields[k], y = b.fields[k];
        if (!x || !y || x.i < 0 || y.i < 0) continue;
        total += w;
        const d = Math.abs(x.i - y.i);
        points += d === 0 ? w : d === 1 ? w * 0.5 : 0;
    }
    return total ? Math.round((points / total) * 100) : 0;
}
// Karakter inti/unik pola: bentuk harga, pembeli, arus,
// dev sell, pembeli terbesar, dev buy (komitmen creator).
// Hal sepele (mcap awal = skala, bukan karakter) TIDAK
// dihitung di kemiripan Trust. Mayhem adalah golongan,
// digerbang terpisah persis.
const PATTERN_CORE_FIELDS = ["shape", "buyers", "net", "devSell", "topShare", "devBuy"];
function trustPatternSimilarity(a, b) {
    if (!a?.fields || !b?.fields) return { similarity: 0, coreKnown: 0 };
    let credit = 0, coreKnown = 0;
    for (const k of PATTERN_CORE_FIELDS) {
        const x = a.fields[k], y = b.fields[k];
        if (!x || !y || x.i < 0 || y.i < 0) continue;
        coreKnown += 1;
        const d = Math.abs(x.i - y.i);
        // Toleransi 10% di karakter inti: sama persis 100%,
        // bucket tetangga 85%, jauh 0%. Rata-rata inti
        // >=90% = lolos, tidak harus sama 100%.
        credit += d === 0 ? 1 : d === 1 ? 0.85 : 0;
    }
    return {
        similarity: coreKnown ? Math.round((credit / coreKnown) * 100) : 0,
        coreKnown,
    };
}
// Golongan Trust (filter pasti profit): 100% profit dari
// tape-nya sendiri — sampel >=3, SEMUA tape win (win 100%,
// tidak ada minus sama sekali), median + rata-rata + total
// ROI positif, durasi profit terbaca dari >=2 token,
// karakter inti pola terbaca >=2. Ada satu minus saja =
// bukan Trust.
// Skor Trust untuk ranking golongan Trust. Bukan jaminan
// profit: bukti data sampai sekarang, bisa berubah.
function trustOfPatternGroup(g) {
    const coreKnown = PATTERN_CORE_FIELDS.filter((k) => (g.features?.fields?.[k]?.i ?? -1) >= 0).length;
    const trust = g.n >= 3 && g.wins === g.n && (g.losses ?? 0) === 0 && g.winPct >= 100 && (g.medianRoiPct ?? 0) > 0
        && g.avgRoiPct > 0 && g.totalRoiPct > 0
        && (g.exit?.profitDurationN ?? 0) >= 2 && coreKnown >= 2;
    const trustScore = Math.round(
        g.winPct * 0.45
        + Math.min(50, Math.max(0, g.medianRoiPct ?? 0)) / 50 * 25
        + Math.min(50, Math.max(0, g.avgRoiPct)) / 50 * 20
        + Math.min(30, g.n) / 30 * 10);
    return { trust, trustScore };
}
const patternMedian = (xs) => {
    if (!xs.length) return null;
    const s = [...xs].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
// Statistik pola harga dari tape berlabel. Sampel (Tier 1)
// dan kandidat (Tier 2) TIDAK dicampur untuk estimasi
// populasi: tier dicatat per tape dan ditampilkan, kandidat
// bias seleksi. Pola hanya "diterima" bila ROI bersih
// positif berulang di minimal 2 periode segar (hari sesudah
// hari penemuan) dengan sampel cukup — bukan dari win rate.
// Kurva lama hold dari tape berlabel: entry sama dengan
// label (bucket pertama >=31 dtk), keluar di bucket terakhir
// <= entry+hold. ROI bersih fee/slippage yang sama, jadi
// kelihatan hold berapa detik yang masih profit dan kapan
// mulai berbalik minus.
const PATTERN_HOLD_SEC = [5, 10, 15, 30, 60];
function patternHoldCurve(tapes) {
    const rows = PATTERN_HOLD_SEC.map((h) => ({ holdSec: h, rois: [] }));
    for (const t of Array.isArray(tapes) ? tapes : []) {
        const buckets = Array.isArray(t?.buckets) ? t.buckets.filter((x) => x && x.mc > 0) : [];
        const entry = buckets.find((x) => x.t >= 31);
        if (!entry) continue;
        for (const row of rows) {
            let exit = null;
            for (const x of buckets) {
                if (x.t > entry.t && x.t <= entry.t + row.holdSec) exit = x;
                if (x.t > entry.t + row.holdSec) break;
            }
            if (exit) row.rois.push(patternNetRoiPct(exit.mc / entry.mc));
        }
    }
    return rows.map((row) => {
        const sorted = [...row.rois].sort((a, b) => a - b);
        const n = sorted.length;
        return {
            holdSec: row.holdSec, n,
            avgRoiPct: n ? Math.round((sorted.reduce((a, b) => a + b, 0) / n) * 10) / 10 : null,
            medianRoiPct: n ? sorted[Math.floor(n / 2)] : null,
            winPct: n ? Math.round((sorted.filter((x) => x > 0).length / n) * 100) : null,
        };
    });
}
// TP/SL/hold satu pola dari tape-nya sendiri: TP dari
// median puncak ROI bersih sesudah entry, SL dari median
// lembah terdalam sebelum puncak. Hold dinamis: SETIAP
// token yang pernah profit dicari durasi profitnya (entry
// sampai puncak profit), lalu hold = rata-rata keseluruhan
// durasi profit itu — semua token profit mempengaruhi,
// bukan cuma yang berakhir win. Kurva profit tetap dari
// tape win. Dihitung ulang dari tape tersimpan, jadi token
// baru langsung mengubah rata-rata + hold.
const patternExitCache = new Map();
function patternExitOf(tapes) {
    const list = Array.isArray(tapes) ? tapes : [];
    const cacheKey = `${list.length}|${list[0]?.mint ?? ""}|${list[list.length - 1]?.mint ?? ""}|${list.filter((t) => t?.roiNetPct > 0).length}|${list.filter((t) => t?.roiNetPct < 0).length}`;
    const cached = patternExitCache.get(cacheKey);
    if (cached) return cached;
    const result = computePatternExitOf(list);
    if (patternExitCache.size > 400) patternExitCache.clear();
    patternExitCache.set(cacheKey, result);
    return result;
}
function computePatternExitOf(tapes) {
    const peaks = [], troughs = [], winPeakDurations = [], profitDurations = [];
    const winTapes = (Array.isArray(tapes) ? tapes : []).filter((t) => typeof t?.roiNetPct === "number" && t.roiNetPct > 0);
    const loseN = (Array.isArray(tapes) ? tapes : []).filter((t) => typeof t?.roiNetPct === "number" && t.roiNetPct < 0).length;
    for (const t of Array.isArray(tapes) ? tapes : []) {
        const buckets = Array.isArray(t?.buckets) ? t.buckets.filter((x) => x && x.mc > 0) : [];
        const entry = buckets.find((x) => x.t >= 31);
        if (!entry) continue;
        let peak = -Infinity, trough = Infinity, peakAt = -1;
        for (const x of buckets) {
            if (x.t <= entry.t || x.t > entry.t + PATTERN_MAX_SEC) continue;
            const roi = patternNetRoiPct(x.mc / entry.mc);
            if (roi > peak) { peak = roi; peakAt = x.t; }
        }
        for (const x of buckets) {
            if (x.t <= entry.t || x.t > (peakAt > 0 ? peakAt : entry.t + PATTERN_MAX_SEC)) continue;
            trough = Math.min(trough, patternNetRoiPct(x.mc / entry.mc));
        }
        if (Number.isFinite(peak)) peaks.push(peak);
        if (Number.isFinite(trough)) troughs.push(trough);
        if (peakAt > entry.t && peak > 0) profitDurations.push(peakAt - entry.t);
        if (typeof t.roiNetPct === "number" && t.roiNetPct > 0 && peakAt > entry.t && peak > 0) winPeakDurations.push(peakAt - entry.t);
    }
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v)));
    const curve = patternHoldCurve(winTapes).filter((r) => r.n >= 1 && r.avgRoiPct != null);
    const bestHold = curve.length ? [...curve].sort((a, b) => b.avgRoiPct - a.avgRoiPct)[0] : null;
    const avgWinHoldSec = winPeakDurations.length
        ? clamp(winPeakDurations.reduce((a, b) => a + b, 0) / winPeakDurations.length, 3, 60)
        : null;
    const profitDurationAvgSec = profitDurations.length
        ? Math.round((profitDurations.reduce((a, b) => a + b, 0) / profitDurations.length) * 10) / 10
        : null;
    return {
        tpPct: peaks.length ? clamp(patternMedian(peaks) ?? 25, 10, 80) : 25,
        slPct: troughs.length ? clamp(Math.abs(patternMedian(troughs) ?? -15), 8, 40) : 15,
        holdSec: profitDurationAvgSec != null ? clamp(profitDurationAvgSec, 3, 60) : avgWinHoldSec ?? (bestHold ? bestHold.holdSec : 30),
        curve, winN: winTapes.length, loseN, avgWinHoldSec,
        profitDurationAvgSec, profitDurationN: profitDurations.length,
        avgWinRoiPct: winTapes.length ? Math.round((winTapes.reduce((a, t) => a + t.roiNetPct, 0) / winTapes.length) * 10) / 10 : null,
        peakMedianPct: peaks.length ? Math.round((patternMedian(peaks) ?? 0) * 10) / 10 : null,
        troughMedianPct: troughs.length ? Math.round((patternMedian(troughs) ?? 0) * 10) / 10 : null,
        tpDefault: !peaks.length, slDefault: !troughs.length, holdDefault: profitDurationAvgSec == null && avgWinHoldSec == null && !bestHold,
    };
}
// Cache statistik pola: membuka panel/rerender feed tidak
// boleh menghitung ulang ribuan tape x bucket tiap render
// (lemot di HP). Fingerprint murah: jumlah tape + tape
// pertama/terakhir + total ROI berlabel; berubah hanya
// bila ada tape baru/merge, saat itu hitung ulang sekali.
let patternStatsCache = { fp: "", result: null };
function pricePatternStats(tapes) {
    const list = Array.isArray(tapes) ? tapes : [];
    let roiSum = 0, labeled = 0;
    for (const t of list) if (typeof t?.roiNetPct === "number") { roiSum += t.roiNetPct; labeled += 1; }
    const fp = `${list.length}|${labeled}|${list[0]?.mint ?? ""}|${list[list.length - 1]?.mint ?? ""}|${list[list.length - 1]?.at ?? 0}|${Math.round(roiSum * 10)}`;
    if (patternStatsCache.fp === fp && patternStatsCache.result) return patternStatsCache.result;
    const result = computePricePatternStats(list);
    patternStatsCache = { fp, result };
    return result;
}
function computePricePatternStats(tapes) {
    const groups = new Map();
    for (const t of Array.isArray(tapes) ? tapes : []) {
        if (!t || typeof t.roiNetPct !== "number" || !t.features?.key) continue;
        const key = t.features.key;
        const g = groups.get(key) ?? {
            key, name: patternName(key, "pola-harga"), label: t.features.label || key,
            features: t.features, n: 0, wins: 0, losses: 0, rois: [],
            sampleN: 0, candidateN: 0, fullN: 0, mayhemN: 0, periods: new Map(), tapes: [],
        };
        g.n += 1;
        if (t.roiNetPct > 0) g.wins += 1; else if (t.roiNetPct < 0) g.losses += 1;
        g.rois.push(t.roiNetPct);
        g.tapes.push(t);
        if (String(t.tier || "").includes("sampel")) g.sampleN += 1;
        if (String(t.tier || "").includes("kandidat")) g.candidateN += 1;
        if (t.tier === "penuh") g.fullN += 1;
        if (t.mayhem === true) g.mayhemN += 1;
        const day = patternDayKey(t.at || Date.now());
        const p = g.periods.get(day) ?? { day, n: 0, total: 0 };
        p.n += 1; p.total += t.roiNetPct;
        g.periods.set(day, p);
        groups.set(key, g);
    }
    return [...groups.values()].map((g) => {
        const totalRoiPct = g.rois.reduce((a, x) => a + x, 0);
        const periods = [...g.periods.values()].sort((a, b) => a.day.localeCompare(b.day))
            .map((p) => ({ ...p, avgRoiPct: p.n ? p.total / p.n : 0 }));
        const fresh = periods.slice(1);
        const freshPositive = fresh.filter((p) => p.n >= 5 && p.avgRoiPct > 0);
        const accepted = g.n >= 30 && totalRoiPct > 0 && freshPositive.length >= 2
            && fresh.length > 0 && fresh[fresh.length - 1].avgRoiPct > 0;
        const winPct = g.n ? (g.wins / g.n) * 100 : 0;
        const exit = patternExitOf(g.tapes);
        const avgRoiPct = g.n ? totalRoiPct / g.n : 0;
        const medianRoiPct = patternMedian(g.rois);
        const { trust, trustScore } = trustOfPatternGroup({
            n: g.n, wins: g.wins, losses: g.losses, winPct, totalRoiPct, avgRoiPct, medianRoiPct, exit, features: g.features,
        });
        return {
            ...g, periods, freshPositive: freshPositive.length, accepted, trust, trustScore,
            mayhem: g.features?.fields?.mayhem?.v === "Mayhem" || g.mayhemN > 0,
            totalRoiPct, avgRoiPct,
            medianRoiPct,
            winPct, minusPct: g.n ? (g.losses / g.n) * 100 : 0,
            winTotalPct: g.rois.filter((x) => x > 0).reduce((a, x) => a + x, 0),
            lossTotalPct: g.rois.filter((x) => x < 0).reduce((a, x) => a + x, 0),
            avgWinPct: g.wins ? g.rois.filter((x) => x > 0).reduce((a, x) => a + x, 0) / g.wins : 0,
            avgLossPct: g.losses ? g.rois.filter((x) => x < 0).reduce((a, x) => a + x, 0) / g.losses : 0,
            exit,
            layakDilirik: !accepted && g.n >= 8 && totalRoiPct > 0 && winPct < 50,
            positifSementara: !accepted && g.n >= 8 && totalRoiPct > 0 && winPct >= 50,
        };
    });
}
// Tape yang sudah pernah disanitize sesi ini tidak diproses
// ulang (fitur+label+bucket) tiap merge — itu beban terbesar
// saat data ribuan tape.
const sanitizedTapes = new WeakSet();
function sanitizePatternTape(t) {
    if (!t || typeof t !== "object" || typeof t.mint !== "string" || !Number.isFinite(Number(t.at))) return null;
    if (sanitizedTapes.has(t)) return t;
    const snaps = {};
    for (const h of PATTERN_HORIZONS) {
        const s = t.snaps?.[h];
        if (s && Number(s.mc) > 0) snaps[h] = {
            mc: patRound(s.mc, 3), roiPct: patRound(s.roiPct, 1),
            buys: Math.max(0, Math.round(Number(s.buys) || 0)),
            sells: Math.max(0, Math.round(Number(s.sells) || 0)),
            buyers: Math.max(0, Math.round(Number(s.buyers) || 0)),
            solIn: patRound(s.solIn), solOut: patRound(s.solOut),
        };
    }
    const buckets = (Array.isArray(t.buckets) ? t.buckets : [])
        .filter((x) => x && Number.isFinite(Number(x.t)) && Number(x.mc) > 0)
        .slice(0, 48)
        .map((x) => ({
            t: Math.max(0, Math.round(Number(x.t))), bs: patRound(x.bs), ss: patRound(x.ss),
            b: Math.max(0, Math.round(Number(x.b) || 0)), s: Math.max(0, Math.round(Number(x.s) || 0)),
            by: Math.max(0, Math.round(Number(x.by) || 0)), mc: patRound(x.mc, 3),
        }));
    const out = {
        mint: t.mint.slice(0, 64), sym: String(t.sym || "?").slice(0, 24),
        dev: typeof t.dev === "string" ? t.dev.slice(0, 64) : "",
        at: Number(t.at), tier: ["sampel", "kandidat", "sampel+kandidat", "penuh"].includes(t.tier) ? t.tier : "sampel",
        mcap0Sol: patRound(t.mcap0Sol, 3), mcap0Usd: patRound(t.mcap0Usd, 0),
        devBuySol: t.devBuySol == null ? null : patRound(t.devBuySol), mayhem: t.mayhem === true ? true : t.mayhem === false ? false : null,
        socialCount: Number.isFinite(Number(t.socialCount)) ? Math.min(3, Math.max(0, Math.round(Number(t.socialCount)))) : null,
        snaps, buckets,
        f30: t.f30 && typeof t.f30 === "object" ? {
            buyers: t.f30.buyers == null ? null : Math.max(0, Math.round(Number(t.f30.buyers) || 0)),
            solIn: patRound(t.f30.solIn), solOut: patRound(t.f30.solOut),
            topSharePct: Number.isFinite(Number(t.f30.topSharePct)) ? patRound(t.f30.topSharePct, 1) : null,
            devSell: t.f30.devSell === true ? true : t.f30.devSell === false ? false : null,
        } : null,
        endReason: String(t.endReason || "").slice(0, 80),
        source: ["client", "server", "client+server"].includes(t.source) ? t.source : "client",
        gapSuspect: Boolean(t.gapSuspect),
    };
    // Fitur + label dihitung ulang dari tape mentah supaya
    // file import tidak bisa mengarang ROI.
    out.features = patternFeaturesOf(out);
    const label = patternLabelTape(out);
    out.roiNetPct = label.roiNetPct;
    out.exitReason = label.exitReason;
    out.roiHold = label.roiHold;
    sanitizedTapes.add(out);
    return out;
}
function sanitizePatternData(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const base = emptyPatternData();
    // Mulai bersih versi tape 2 menit (permintaan pengguna
    // 2026-12-29): data Pola Harga lama (funnelV < 4) dihapus
    // sekali saat versi ini diterapkan — create/tape/aktif/
    // statistik mulai dari nol, setting dipertahankan (nilai
    // bawaan naik ke corong baru). History trial/real,
    // wallet, konfigurasi, chat AI tidak tersentuh:
    // yang dibersihkan hanya kunci sf-pattern-data ini.
    if (!(Number(value.settings?.funnelV) >= 4)) {
        return { v: 1, settings: patternSettingsOf(value), creates: [], tapes: [], active: [], resetAt: Math.max(0, Number(value.resetAt) || 0), stats: base.stats };
    }
    const creates = (Array.isArray(value.creates) ? value.creates : [])
        .filter((c) => c && typeof c.m === "string" && Number.isFinite(Number(c.at)))
        .slice(-PATTERN_MAX_CREATES)
        .map((c) => ({
            m: c.m.slice(0, 64), s: String(c.s || "?").slice(0, 24),
            d: typeof c.d === "string" ? c.d.slice(0, 64) : "", at: Number(c.at),
            mc: patRound(c.mc, 3), db: patRound(c.db),
            mh: c.mh === true ? true : c.mh === false ? false : null,
            tier: ["create", "sampel", "kandidat", "sampel+kandidat", "penuh"].includes(c.tier) ? c.tier : "create",
        }));
    const tapes = (Array.isArray(value.tapes) ? value.tapes : [])
        .map(sanitizePatternTape).filter(Boolean).slice(-PATTERN_MAX_TAPES);
    const active = (Array.isArray(value.active) ? value.active : [])
        .map((t) => {
            const base = sanitizePatternTape(t);
            if (!base) return null;
            return {
                ...base, features: undefined, roiNetPct: undefined, exitReason: undefined, roiHold: undefined,
                lastMcapSol: patRound(t.lastMcapSol, 3) || base.mcap0Sol,
                lastSnapAt: Number(t.lastSnapAt) || base.at,
                buys: Math.max(0, Math.round(Number(t.buys) || 0)),
                sells: Math.max(0, Math.round(Number(t.sells) || 0)),
                solIn: patRound(t.solIn), solOut: patRound(t.solOut),
                realSol0: t.realSol0 == null ? null : patRound(t.realSol0),
                lastChangeAt: Number(t.lastChangeAt) || Number(t.lastSnapAt) || base.at,
            };
        }).filter(Boolean).slice(-192);
    const st = value.stats && typeof value.stats === "object" ? value.stats : {};
    const num = (x) => Math.max(0, Number(x) || 0);
    return {
        v: 1,
        settings: patternSettingsOf(value),
        creates, tapes, active,
        resetAt: Math.max(0, Number(value.resetAt) || 0),
        stats: {
            ...base.stats,
            day: typeof st.day === "string" ? st.day.slice(0, 10) : base.stats.day,
            createsToday: num(st.createsToday), tradeEventsToday: num(st.tradeEventsToday),
            tapesToday: num(st.tapesToday), labeledToday: num(st.labeledToday),
            totalCreates: Math.max(num(st.totalCreates), creates.length),
            totalTapes: Math.max(num(st.totalTapes), tapes.length),
            gapCount: num(st.gapCount), gapMs: num(st.gapMs),
            droppedCap: num(st.droppedCap), droppedFull: num(st.droppedFull), droppedMayhem: num(st.droppedMayhem),
            lastEventAt: num(st.lastEventAt), lastCreateAt: num(st.lastCreateAt),
            firstTradeMsTotal: num(st.firstTradeMsTotal), firstTradeCount: num(st.firstTradeCount),
            serverLastTickAt: num(st.serverLastTickAt),
            serverCreatesToday: num(st.serverCreatesToday),
            serverCreditsToday: num(st.serverCreditsToday),
            serverScansToday: num(st.serverScansToday),
            serverBlocksToday: num(st.serverBlocksToday),
            serverTapesTotal: num(st.serverTapesTotal),
            heliusLimitAt: num(st.heliusLimitAt),
            heliusLimitKind: ["429", "cap"].includes(st.heliusLimitKind) ? st.heliusLimitKind : "",
            heliusLimitCredits: num(st.heliusLimitCredits),
            heliusPauseUntil: num(st.heliusPauseUntil), heliusLimitClearedAt: num(st.heliusLimitClearedAt),
        },
    };
}
function mergePatternData(current, incoming, replaceSettings = false) {
    const a = sanitizePatternData(current) ?? emptyPatternData();
    // Tape/create yang sudah dikenal tidak disanitize ulang:
    // tape tersimpan tidak berubah, jadi merge berkala hanya
    // memproses yang baru dari server (bukan ribuan tape lagi).
    let incomingFiltered = incoming;
    if (incoming && typeof incoming === "object" && (Array.isArray(incoming.tapes) || Array.isArray(incoming.creates))) {
        const knownTapes = new Set(a.tapes.map((x) => `${x.mint}|${x.at}`));
        const knownCreates = new Set(a.creates.map((x) => x.m));
        incomingFiltered = {
            ...incoming,
            tapes: (Array.isArray(incoming.tapes) ? incoming.tapes : []).filter((x) => x && !knownTapes.has(`${x.mint}|${x.at}`)),
            creates: (Array.isArray(incoming.creates) ? incoming.creates : []).filter((x) => x && !knownCreates.has(x.m)),
        };
    }
    const b = sanitizePatternData(incomingFiltered);
    if (!b) return a;
    // Reset (backup + hapus) menang: data sebelum reset
    // tidak boleh hidup lagi lewat merge dari HP/server.
    if ((b.resetAt || 0) > (a.resetAt || 0)) return { ...b, settings: a.settings };
    if ((a.resetAt || 0) > (b.resetAt || 0)) return a;
    const createByMint = new Map();
    for (const c of [...a.creates, ...b.creates]) if (!createByMint.has(c.m)) createByMint.set(c.m, c);
    const tapeByKey = new Map();
    for (const t of [...a.tapes, ...b.tapes]) {
        const k = `${t.mint}|${t.at}`;
        if (!tapeByKey.has(k)) tapeByKey.set(k, t);
    }
    const activeByMint = new Map();
    for (const t of [...a.active, ...b.active]) {
        const cur = activeByMint.get(t.mint);
        if (!cur) { activeByMint.set(t.mint, t); continue; }
        const bucketByT = new Map();
        for (const x of [...cur.buckets, ...t.buckets]) {
            const old = bucketByT.get(x.t);
            if (!old || (x.b + x.s) > (old.b + old.s)) bucketByT.set(x.t, x);
        }
        activeByMint.set(t.mint, {
            ...(t.buckets.length >= cur.buckets.length ? t : cur),
            buckets: [...bucketByT.values()].sort((x, y) => x.t - y.t).slice(0, 48),
            snaps: { ...cur.snaps, ...t.snaps },
            f30: cur.f30?.buyers != null ? cur.f30 : (t.f30 ?? cur.f30),
            lastMcapSol: t.lastSnapAt >= cur.lastSnapAt ? t.lastMcapSol : cur.lastMcapSol,
            lastSnapAt: Math.max(cur.lastSnapAt, t.lastSnapAt),
            source: cur.source !== t.source ? "client+server" : cur.source,
        });
    }
    const sameDay = a.stats.day === b.stats.day;
    return {
        v: 1,
        resetAt: Math.max(a.resetAt || 0, b.resetAt || 0),
        settings: replaceSettings ? b.settings : a.settings,
        creates: [...createByMint.values()].sort((x, y) => x.at - y.at).slice(-PATTERN_MAX_CREATES),
        tapes: [...tapeByKey.values()].sort((x, y) => x.at - y.at).slice(-PATTERN_MAX_TAPES),
        active: [...activeByMint.values()].filter((t) => Date.now() - t.at < 240000).slice(-192),
        stats: {
            ...a.stats,
            createsToday: sameDay ? Math.max(a.stats.createsToday, b.stats.createsToday) : a.stats.createsToday,
            tradeEventsToday: sameDay ? Math.max(a.stats.tradeEventsToday, b.stats.tradeEventsToday) : a.stats.tradeEventsToday,
            tapesToday: sameDay ? Math.max(a.stats.tapesToday, b.stats.tapesToday) : a.stats.tapesToday,
            labeledToday: sameDay ? Math.max(a.stats.labeledToday, b.stats.labeledToday) : a.stats.labeledToday,
            totalCreates: Math.max(a.stats.totalCreates, b.stats.totalCreates),
            totalTapes: Math.max(a.stats.totalTapes, b.stats.totalTapes),
            gapCount: Math.max(a.stats.gapCount, b.stats.gapCount),
            gapMs: Math.max(a.stats.gapMs, b.stats.gapMs),
            droppedCap: Math.max(a.stats.droppedCap, b.stats.droppedCap),
            droppedFull: Math.max(a.stats.droppedFull, b.stats.droppedFull),
            droppedMayhem: Math.max(a.stats.droppedMayhem, b.stats.droppedMayhem),
            lastEventAt: Math.max(a.stats.lastEventAt, b.stats.lastEventAt),
            lastCreateAt: Math.max(a.stats.lastCreateAt, b.stats.lastCreateAt),
            firstTradeMsTotal: Math.max(a.stats.firstTradeMsTotal, b.stats.firstTradeMsTotal),
            firstTradeCount: Math.max(a.stats.firstTradeCount, b.stats.firstTradeCount),
            serverLastTickAt: Math.max(a.stats.serverLastTickAt, b.stats.serverLastTickAt),
            serverCreatesToday: sameDay ? Math.max(a.stats.serverCreatesToday, b.stats.serverCreatesToday) : a.stats.serverCreatesToday,
            serverCreditsToday: sameDay ? Math.max(a.stats.serverCreditsToday, b.stats.serverCreditsToday) : a.stats.serverCreditsToday,
            serverScansToday: sameDay ? Math.max(a.stats.serverScansToday, b.stats.serverScansToday) : a.stats.serverScansToday,
            serverBlocksToday: sameDay ? Math.max(a.stats.serverBlocksToday, b.stats.serverBlocksToday) : a.stats.serverBlocksToday,
            serverTapesTotal: Math.max(a.stats.serverTapesTotal, b.stats.serverTapesTotal),
            ...(() => {
                const clearedAt = Math.max(a.stats.heliusLimitClearedAt, b.stats.heliusLimitClearedAt);
                const limitAt = Math.max(a.stats.heliusLimitAt, b.stats.heliusLimitAt);
                if (clearedAt >= limitAt && clearedAt > 0) {
                    return { heliusLimitAt: 0, heliusLimitKind: "", heliusLimitCredits: 0, heliusPauseUntil: 0, heliusLimitClearedAt: clearedAt };
                }
                const src = b.stats.heliusLimitAt >= a.stats.heliusLimitAt ? b.stats : a.stats;
                return { heliusLimitAt: limitAt, heliusLimitKind: src.heliusLimitKind, heliusLimitCredits: src.heliusLimitCredits, heliusPauseUntil: Math.max(a.stats.heliusPauseUntil, b.stats.heliusPauseUntil), heliusLimitClearedAt: clearedAt };
            })(),
        },
    };
}
// Import cache: hanya bentuk data yang dikenal yang diterima.
// Wallet/private key/PIN/sesi/RPC tidak pernah dibaca dari file.
function sanitizeImportedConfig(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const out = { ...DEFAULT_CONFIG };
    for (const [k, v] of Object.entries(value)) {
        if (!(k in DEFAULT_CONFIG)) continue;
        if (typeof DEFAULT_CONFIG[k] === "number" && Number.isFinite(Number(v))) out[k] = Number(v);
        else if (typeof DEFAULT_CONFIG[k] === "boolean") out[k] = Boolean(v);
        else if (typeof DEFAULT_CONFIG[k] === "string" && typeof v === "string") out[k] = v.slice(0, k === "patternFilters" || k === "manualBackup" ? 30000 : 2000);
    }
    out.minScore = minScoreOf(out);
    out.antiRugLevel = antiRugLevelOf(out);
    out.v3Level = v3LevelOf(out);
    out.filterVersion = filterVersionOf(out);
    out.socialMinCount = Math.min(3, Math.max(1, Number(out.socialMinCount) || 1));
    return out;
}
function sanitizeImportedHistory(value) {
    if (!Array.isArray(value)) return null;
    return value.filter((r) => r && typeof r === "object" &&
        typeof r.symbol === "string" && typeof r.mint === "string" &&
        Number.isFinite(Number(r.at)) && Number.isFinite(Number(r.pnlPct)))
        .map((r) => ({
            ...r,
            at: Number(r.at),
            pnlPct: Number(r.pnlPct),
            pnlUsd: Number.isFinite(Number(r.pnlUsd)) ? Number(r.pnlUsd) : undefined,
            entryMcapUsd: Number(r.entryMcapUsd) > 0 ? Number(r.entryMcapUsd) : null,
            exitMcapUsd: Number(r.exitMcapUsd) > 0 ? Number(r.exitMcapUsd) : null,
            priceTrail: Array.isArray(r.priceTrail) ? r.priceTrail.slice(-240) : [],
            filtersUsed: r.filtersUsed && typeof r.filtersUsed === "object" ? r.filtersUsed : null,
        }))
        .sort((a, b) => b.at - a.at)
        .slice(0, 100);
}
function sanitizeImportedTrial(value, history) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    if (!Number.isFinite(Number(value.cashSol)) || !Array.isArray(value.positions)) return null;
    return {
        ...value,
        cashSol: Number(value.cashSol),
        startUsd: Number(value.startUsd) || 100,
        startSol: Number(value.startSol) || Number(value.cashSol),
        realizedPnlSol: Number(value.realizedPnlSol) || 0,
        netDepositsSol: Number(value.netDepositsSol) || 0,
        trades: Number(value.trades) || 0,
        wins: Number(value.wins) || 0,
        positions: value.positions.filter((h) => h && typeof h.mint === "string" && typeof h.symbol === "string" && h.status === "confirmed")
            .map((h) => ({ ...h, selling: false })),
        sniped: Array.isArray(value.sniped) ? value.sniped.filter((v) => typeof v === "string").slice(-300) : [],
        history,
    };
}
function mergeHistoryRecords(current, imported) {
    const seen = new Set();
    return [...imported, ...current].filter((r) => {
        const key = `${r.mint}|${r.at}|${r.symbol}|${r.pnlPct}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    }).sort((a, b) => b.at - a.at).slice(0, 100);
}
// Pola harga selama posisi open: satu titik tiap >=3 detik
// {t: detik sejak open, roi: % dari harga masuk}. Maks 240
// titik (12 menit) supaya history tidak membengkak.
function trailWithSample(trail, openedAt, priceSol, entryPriceSol) {
    if (!(priceSol > 0) || !(entryPriceSol > 0)) return trail ?? [];
    const t = Math.max(0, Math.round((Date.now() - openedAt) / 1000));
    const list = Array.isArray(trail) ? trail : [];
    const last = list[list.length - 1];
    if (last && t - last.t < 3) return list;
    const roi = Math.round(((priceSol / entryPriceSol - 1) * 100) * 10) / 10;
    return [...list, { t, roi }].slice(-240);
}
function mcapUsdFromPrice(priceSol, rate) {
    return priceSol > 0 && rate > 0 ? priceSol * 1_000_000_000 * rate : null;
}
function fmtMcapUsd(n) {
    if (!(Number(n) > 0)) return "—";
    const v = Number(n);
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2).replace(".", ",")}jt`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(1).replace(".", ",")}rb`;
    return `$${Math.round(v).toLocaleString("en-US")}`;
}
function fmtPctSigned(n) {
    return `${n >= 0 ? "+" : ""}${Number(n || 0).toFixed(1).replace(".", ",")}%`;
}
function SocialLinks({ socials, symbol }) {
    if (!socials?.checked)
        return (<span className="mono text-[11px] font-bold text-[var(--dim)]">Sosial: belum terbaca</span>);
    const items = [
        ["X", socials.twitter, `Buka X/Twitter ${symbol}`],
        ["Telegram", socials.telegram, `Buka Telegram ${symbol}`],
        ["Web", socials.website, `Buka Website ${symbol}`],
    ].filter((x) => x[1]);
    if (!items.length)
        return (<span className="mono text-[11px] font-bold text-[var(--dim)]">Sosial: tidak ada</span>);
    return (<span className="flex min-w-0 flex-wrap items-center gap-1" aria-label={`Sosial media ${symbol}`}>
      {items.map(([label, href, aria]) => (<a key={label} href={href} target="_blank" rel="noreferrer" aria-label={aria} className="rounded-full border border-[var(--border)] bg-[var(--surface2)] px-2 py-1 text-[11px] font-bold" style={{ color: "var(--accent)" }}>{label} ↗</a>))}
    </span>);
}
// Dropdown info per token di history: pola harga per 3 detik
// selama open (grafik garis + daftar titik) + filter yang
// dipakai saat buy. History lama tanpa data = jujur kosong.
function HistoryDetail({ record, modeLabel }) {
    const trail = Array.isArray(record.priceTrail) ? record.priceTrail : [];
    const f = record.filtersUsed;
    const rois = trail.map((x) => x.roi);
    const maxRoi = rois.length ? Math.max(...rois) : null;
    const minRoi = rois.length ? Math.min(...rois) : null;
    const W = 300, H = 72, PAD = 6;
    let points = "";
    if (trail.length > 1) {
        const tMax = Math.max(...trail.map((x) => x.t), 1);
        const lo = Math.min(...rois, 0), hi = Math.max(...rois, 0);
        const span = hi - lo || 1;
        points = trail.map((x) => `${(PAD + (x.t / tMax) * (W - PAD * 2)).toFixed(1)},${(H - PAD - ((x.roi - lo) / span) * (H - PAD * 2)).toFixed(1)}`).join(" ");
    }
    const zeroY = trail.length > 1 ? (() => { const lo = Math.min(...rois, 0), hi = Math.max(...rois, 0); const span = hi - lo || 1; return H - PAD - ((0 - lo) / span) * (H - PAD * 2); })() : H / 2;
    return (<div className="min-w-0 space-y-2 overflow-hidden rounded-lg bg-[var(--surface)] p-2.5 text-xs">
      <p className="font-bold text-[var(--text)]">Pola harga per 3 detik selama open</p>
      {trail.length > 0 ? (<>
        {trail.length > 1 && (<svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Grafik pola harga ${record.symbol} selama open, tertinggi ${fmtPctSigned(maxRoi)}, terendah ${fmtPctSigned(minRoi)}`}>
          <line x1={PAD} x2={W - PAD} y1={zeroY} y2={zeroY} stroke="var(--border)" strokeDasharray="3 3"/>
          <polyline points={points} fill="none" stroke={record.pnlPct >= 0 ? "var(--accent)" : "var(--red)"} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
        </svg>)}
        <p className="mono text-[var(--dim)]">
          {trail.length} titik · tertinggi <span style={{ color: "var(--accent)" }}>{fmtPctSigned(maxRoi)}</span> · terendah <span style={{ color: "var(--red)" }}>{fmtPctSigned(minRoi)}</span>
          {record.openedAt ? ` · open ${Math.max(0, Math.round(((record.at ?? Date.now()) - record.openedAt) / 1000))} dtk` : ""}
        </p>
        <div className="list-scroll mono flex max-h-20 flex-wrap gap-x-2 gap-y-0.5 overflow-y-auto text-[11px] text-[var(--dim)]" aria-label={`Daftar titik harga ${record.symbol} per 3 detik`}>
          {trail.map((x, i) => (<span key={i} style={{ color: x.roi >= 0 ? "var(--accent)" : "var(--red)" }}>{x.t}dtk {fmtPctSigned(x.roi)}</span>))}
        </div>
      </>) : (<p className="text-[var(--dim)]">Pola harga belum tercatat untuk token ini (history lama / posisi terlalu singkat).</p>)}
      <p className="mono text-[var(--dim)]">Mcap Masuk: <b className="text-[var(--text)]">{fmtMcapUsd(record.entryMcapUsd)}</b> → Mcap Keluar: <b className="text-[var(--text)]">{fmtMcapUsd(record.exitMcapUsd)}</b></p>
      <p className="font-bold text-[var(--text)]">Diloloskan oleh</p>
      <p className="mono leading-relaxed break-words" style={{ color: "var(--accent)" }}>{orderFilterLabels(record).join(" · ")}</p>
      {Array.isArray(f?.patternFiltersUsed) && f.patternFiltersUsed.length > 0 && (
        <ul className="mono space-y-0.5 text-[11px] leading-relaxed break-words text-[var(--dim)]">
          {f.patternFiltersUsed.map((entry) => (
            <li key={entry.key}>{entry.trust ? "🛡️ Trust" : "🧬 Pola"} {entry.name}{entry.mayhem ? " ⚠️ MAYHEM" : ""}: {typeof entry.similarity === "number" ? `${entry.trust ? "inti mirip" : "mirip"} ${entry.similarity}%${entry.trust ? " (toleransi 10% karakter inti)" : ""}` : "kemiripan tidak tercatat"} · {entry.matched ? "✓ cocok (meloloskan)" : "tidak cocok"}{entry.exit ? ` · TP ${entry.exit.tpPct}% SL ${entry.exit.slPct}% hold ${entry.exit.holdSec}dtk${entry.exit.profitDurationAvgSec != null ? ` (rata-rata durasi profit ${String(entry.exit.profitDurationAvgSec).replace(".", ",")}dtk/${entry.exit.profitDurationN} token)` : ""}` : ""}</li>
          ))}
          {f.patternExit && (<li>Exit posisi ikut {f.patternExit.trust ? "🛡️ Trust" : "pola"} {f.patternExit.patternName}: TP {f.patternExit.takeProfitPct}% · SL {f.patternExit.stopLossPct}% · hold {f.patternExit.holdSec}dtk{f.patternExit.profitDurationAvgSec != null ? ` (rata-rata durasi profit ${String(f.patternExit.profitDurationAvgSec).replace(".", ",")}dtk dari ${f.patternExit.profitDurationN} token)` : ""}</li>)}
        </ul>
      )}
      <p className="font-bold text-[var(--text)]">Filter yang dipakai</p>
      {f ? (<ul className="mono space-y-0.5 text-[11px] leading-relaxed break-words text-[var(--dim)] [overflow-wrap:anywhere]">
        <li>{f.auto ? "Auto snipe" : "Buy manual"} · {f.filtersOn ? "Filter ON" : "Filter OFF (mode cepat)"} · Buy ${f.buyUsd}</li>
        <li>Score koin: {f.coinScore ?? "belum tercatat"} · Score min: {f.minScore ?? 25}{f.filtersOn && (f.minScore ?? 25) > 0 ? " (auto buy wajib lolos)" : " (tidak menggerbang)"}</li>
        {Array.isArray(f.coinScoreBreakdown) && f.coinScoreBreakdown.length > 0 && (<li>Rincian Score: {f.coinScoreBreakdown.map((x) => `${x.label} ${x.points}/${x.max} (${x.detail})`).join(" · ")}</li>)}
        <li>Anti Rug Creator: {String(f.antiRugLevel || "normal").toUpperCase()}{f.antiRugLevel === "hard" ? " (fail-closed: data tidak terbaca = skip auto buy)" : ""}</li>
        <li>Versi filter aktif: {filterVersionLabel(f.filterVersion || "v1")}{String(f.filterVersion || "").includes("+") || String(f.filterVersion || "").length > 2 ? " (AND, semua wajib lolos)" : " saja"}{f.v3Level != null ? ` · Filter V3 Level ${f.v3Level}% (kombinasi otomatis, TP/SL ikut setting bot)` : ""} · hasil V1: {f.v1Score ?? "-"} {f.v1Pass == null ? "" : f.v1Pass ? "✓ lolos" : "✗ tidak lolos"} · hasil V2: {f.v2Score ?? "-"} {f.v2Pass == null ? "" : f.v2Pass ? "✓ lolos" : "✗ tidak lolos"}{f.v3Score != null ? ` · hasil V3: ${f.v3Score} ${f.v3Pass == null ? "" : f.v3Pass ? "✓ lolos" : "✗ tidak lolos"}` : ""}</li>
        <li>Dikroyok Sniper: {f.requireSwarm ? `wajib ≥${f.swarmMinBuyers || 5} pembeli independen + ≥${f.swarmMinSol ?? 3} SOL dalam ${f.swarmWindowSec || 3} dtk · exit ikut TP/SL/hold bot aktif` : "tidak wajib"} · {f.coinSwarm?.checked ? `${f.coinSwarm.independentBuyers} pembeli independen (${f.coinSwarm.buyers} unik) · ${Number(f.coinSwarm.solIn || 0).toFixed(2)} SOL masuk · ${f.coinSwarm.buyCount} buy/${f.coinSwarm.sellCount} sell · sniper dikenal ${f.coinSwarm.knownSnipers} · cluster ${Math.round(f.coinSwarm.clusterSharePct || 0)}%` : "serangan buy awal belum terbaca saat buy"}</li>
        <li>Sosial media: {f.requireSocial ? `wajib ≥${f.socialMinCount || 1}` : "opsional"} · {f.coinSocials?.checked ? `X ${f.coinSocials.twitter ? "ada" : "-"} · Telegram ${f.coinSocials.telegram ? "ada" : "-"} · Website ${f.coinSocials.website ? "ada" : "-"}` : "belum terbaca saat buy"}</li>
        {f.coinSocials?.twitter && (<li><a href={f.coinSocials.twitter} target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent)" }}>Buka X/Twitter token</a></li>)}
        {f.coinSocials?.telegram && (<li><a href={f.coinSocials.telegram} target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent)" }}>Buka Telegram token</a></li>)}
        {f.coinSocials?.website && (<li><a href={f.coinSocials.website} target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent)" }}>Buka Website token</a></li>)}
        <li>Skip Mayhem: {f.skipMayhem ? "ya" : "tidak"} · Skip dev rug: {f.skipDevRug ? "ya" : "tidak"} · Skip dev sell cepat: {f.skipDevSellFast ? "ya" : "tidak"}</li>
        <li>Umur maks: {f.maxAgeSec > 0 ? `${f.maxAgeSec} dtk` : "tanpa batas"} · Dev buy maks: {f.maxDevBuyUsd > 0 ? `$${f.maxDevBuyUsd}` : "tanpa batas"}</li>
        <li>Mcap: {f.minMcapUsd > 0 ? `min $${f.minMcapUsd}` : "min -"} / {f.maxMcapUsd > 0 ? `maks $${f.maxMcapUsd}` : "maks -"} · Likuiditas min: {f.minLiquidityUsd > 0 ? `$${f.minLiquidityUsd}` : "-"}</li>
        <li>Top holder maks: {f.maxTopHolderPct > 0 ? `${f.maxTopHolderPct}%` : "-"} · Top 10 maks: {f.maxTop10Pct > 0 ? `${f.maxTop10Pct}%` : "-"}</li>
        <li>TP {f.takeProfitPct}% · SL {f.stopLossPct}% · Hold maks {f.holdSec} dtk</li>
        <li>Koin saat buy: umur {f.coinAgeSec != null ? `${Number(f.coinAgeSec).toFixed(1).replace(".", ",")} dtk` : "-"} · Mayhem {f.coinMayhem == null ? "tidak terbaca" : f.coinMayhem ? "ya" : "tidak"}{f.coinDevBuySol ? ` · dev beli ${Number(f.coinDevBuySol).toFixed(2)} SOL` : ""}{f.coinSource ? ` · via ${f.coinSource}` : ""}</li>
      </ul>) : (<p className="text-[var(--dim)]">Filter belum tercatat untuk token ini (history lama).</p>)}
    </div>);
}
// Panel History + Ringkasan Detail Order, dipakai Trial dan
// Real dengan data masing-masing (tidak dicampur). Tiap order
// terealisasi diberi keterangan filter/pola yang
// meloloskannya (termasuk beberapa pola sekaligus, template,
// V1/V2/V3); ringkasan per filter/pola: jumlah order,
// win/minus, PnL/ROI. Order yang cocok beberapa pola
// dihitung di tiap pola yang cocok.
function HistoryOrderPanel({ records, modeLabel, onClear }) {
    const [confirmClear, setConfirmClear] = useState(false);
    const [tab, setTab] = useState("history");
    const [openKey, setOpenKey] = useState("");
    const [sortMode, setSortMode] = useState("profit");
    const list = Array.isArray(records) ? records : [];
    const wins = list.filter((r) => r.pnlPct > 0).length;
    const losses = list.filter((r) => r.pnlPct < 0).length;
    const totalPct = list.reduce((a, r) => a + (r.pnlPct || 0), 0);
    const totalUsd = list.reduce((a, r) => a + (r.pnlUsd || 0), 0);
    const hasUsd = list.some((r) => typeof r.pnlUsd === "number");
    const paired = list.filter((r) => typeof r.pnlUsd === "number" && Number(r.amountUsd ?? r.filtersUsed?.buyUsd) > 0);
    const totalBuyUsd = paired.length === list.length ? paired.reduce((a, r) => a + Number(r.amountUsd ?? r.filtersUsed?.buyUsd), 0) : 0;
    const totalRoiPct = totalBuyUsd > 0 ? (paired.reduce((a, r) => a + r.pnlUsd, 0) / totalBuyUsd) * 100 : totalPct;
    const avgRoiPct = list.length ? totalPct / list.length : 0;
    const sorted = [...list].sort((a, b) => sortMode === "loss"
        ? (a.pnlPct || 0) - (b.pnlPct || 0)
        : (b.pnlPct || 0) - (a.pnlPct || 0));
    // Ringkasan per filter/pola yang meloloskan order.
    const groupMap = new Map();
    const addGroup = (kind, label, r) => {
        const key = `${kind}|${label}`;
        const g = groupMap.get(key) ?? {
            key, kind, label, n: 0, wins: 0, losses: 0,
            totalPct: 0, totalUsd: 0, usdCount: 0,
            totalBuyUsd: 0, pairedUsd: 0, pairedCount: 0,
        };
        g.n += 1;
        if (r.pnlPct > 0) g.wins += 1;
        else if (r.pnlPct < 0) g.losses += 1;
        g.totalPct += r.pnlPct || 0;
        if (typeof r.pnlUsd === "number") { g.totalUsd += r.pnlUsd; g.usdCount += 1; }
        const buyUsd = Number(r.amountUsd ?? r.filtersUsed?.buyUsd);
        if (buyUsd > 0 && typeof r.pnlUsd === "number") {
            g.totalBuyUsd += buyUsd;
            g.pairedUsd += r.pnlUsd;
            g.pairedCount += 1;
        }
        groupMap.set(key, g);
    };
    for (const r of list) {
        const f = r.filtersUsed;
        if (!f) { addGroup("lain", "Filter tidak tercatat (history lama)", r); continue; }
        if (!f.auto) { addGroup("lain", "Buy manual (override filter)", r); continue; }
        if (!f.filtersOn) { addGroup("lain", "Filter OFF (mode cepat)", r); continue; }
        const matched = (Array.isArray(f.patternFiltersUsed) ? f.patternFiltersUsed : []).filter((entry) => entry?.matched);
        for (const entry of matched) {
            addGroup("pola", `🧬 Pola ${entry.name}${entry.mayhem ? " ⚠️ MAYHEM" : ""}`, r);
        }
        if (f.scalpTemplate) addGroup("template", `🧩 Template ${f.scalpTemplate}`, r);
        addGroup("versi", `Filter ${filterVersionLabel(f.filterVersion || "v1")}${f.v3Level != null ? ` Level ${f.v3Level}%` : ""}`, r);
    }
    const groups = [...groupMap.values()].map((g) => ({
        ...g,
        winPct: g.n ? (g.wins / g.n) * 100 : 0,
        totalRoiPct: g.pairedCount === g.n && g.totalBuyUsd > 0 ? (g.pairedUsd / g.totalBuyUsd) * 100 : g.totalPct,
        avgRoiPct: g.n ? g.totalPct / g.n : 0,
    })).sort((a, b) => b.totalRoiPct - a.totalRoiPct);
    const groupSections = [
        ["pola", "Per pola yang meloloskan order"],
        ["template", "Per template scalping"],
        ["versi", "Per versi filter"],
        ["lain", "Lainnya"],
    ].map(([kind, title]) => ({ kind, title, rows: groups.filter((g) => g.kind === kind) }))
        .filter((section) => section.rows.length > 0);
    const sortBtn = (id, label, danger) => (<button type="button" aria-label={`Urutkan ringkasan detail order ${modeLabel} ${label.toLowerCase()}`} aria-pressed={sortMode === id} onClick={() => setSortMode(id)} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={sortMode === id ? (danger ? { background: "var(--red)", color: "#1a0505" } : { background: "var(--accent)", color: "var(--on-accent)" }) : { border: "1px solid var(--border)", color: "var(--dim)" }}>{label}</button>);
    const tabBtn = (id, label) => (<button type="button" aria-label={`Tab ${label} ${modeLabel}`} aria-pressed={tab === id} onClick={() => setTab(id)} className="min-w-0 rounded-lg px-2 py-2 text-sm font-bold break-words" style={tab === id ? { background: "var(--accent)", color: "var(--on-accent)" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>{label}</button>);
    const row = (r, i) => {
        const key = `${r.mint}-${r.at}-${i}`;
        const open = openKey === key;
        return (<div key={key} className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface2)]">
          <button type="button" aria-label={`${open ? "Tutup" : "Buka"} info ${r.symbol} di history ${modeLabel}`} aria-expanded={open} onClick={() => setOpenKey(open ? "" : key)} className="mono grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-x-2 gap-y-1 px-3 py-2.5 text-left text-xs text-[var(--dim)]">
            <span className="min-w-0 font-bold break-words text-[var(--text)] [overflow-wrap:anywhere]">{r.symbol}</span>
            <span className="text-right font-bold whitespace-nowrap" style={{ color: r.pnlPct >= 0 ? "var(--accent)" : "var(--red)" }}>
              {typeof r.pnlUsd === "number" ? `${r.pnlUsd >= 0 ? "+" : "-"}$${Math.abs(r.pnlUsd).toFixed(2)} · ` : ""}{fmtPctSigned(r.pnlPct)}
            </span>
            <span aria-hidden className="text-center">{open ? "▴" : "▾"}</span>
            <span className="col-span-3 min-w-0 break-words [overflow-wrap:anywhere]">
              {new Date(r.at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} · {r.reason}
              {typeof r.filtersUsed?.coinScore === "number" ? ` · Score ${r.filtersUsed.coinScore}` : ""} · Mcap {fmtMcapUsd(r.entryMcapUsd)} → {fmtMcapUsd(r.exitMcapUsd)}
            </span>
            <span className="col-span-3 min-w-0 font-bold break-words [overflow-wrap:anywhere]" style={{ color: "var(--accent)" }}>
              Diloloskan: {orderFilterLabels(r).join(" · ")}
            </span>
          </button>
          {open && (<div className="min-w-0 px-2 pb-2"><HistoryDetail record={r} modeLabel={modeLabel}/></div>)}
        </div>);
    };
    return (<div className="min-w-0 space-y-2 overflow-hidden">
      <div className="grid grid-cols-2 gap-1.5">{tabBtn("history", "History")}{tabBtn("ringkasan", "Ringkasan Detail Order")}</div>
      {onClear && list.length > 0 && (confirmClear ? (<div className="grid grid-cols-2 gap-1.5">
          <button type="button" aria-label={`Yakin hapus semua history ${modeLabel}`} onClick={() => { onClear(); setConfirmClear(false); }} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={{ background: "var(--red)", color: "#1a0505" }}>Yakin, hapus history {modeLabel}</button>
          <button type="button" aria-label="Batal hapus history" onClick={() => setConfirmClear(false)} className="min-w-0 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-bold break-words text-[var(--dim)]">Batal</button>
        </div>) : (<button type="button" aria-label={`Hapus history ${modeLabel}`} onClick={() => setConfirmClear(true)} className="w-full rounded-lg border border-[var(--border)] px-3 py-1.5 text-[11px] font-bold text-[var(--dim)]">Hapus history {modeLabel} (sengaja)</button>))}
      {tab === "history" ? (list.length > 0 ? (<div className="list-scroll max-h-[22rem] space-y-1.5 overflow-y-auto overscroll-contain pr-1" aria-label={`History order ${modeLabel}`}>{list.map(row)}</div>) : (<p className="py-2 text-center text-xs text-[var(--dim)]">Belum ada history order {modeLabel}.</p>)) : (list.length > 0 ? (<div className="space-y-2" aria-label={`Ringkasan detail order ${modeLabel}`}>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words">{list.length}</p><p className="text-[10px] font-bold text-[var(--dim)]">ORDER TEREALISASI</p></div>
          <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words"><span style={{ color: "var(--accent)" }}>{wins} win</span> · <span style={{ color: "var(--red)" }}>{losses} minus</span></p><p className="text-[10px] font-bold text-[var(--dim)]">WIN / MINUS</p></div>
          <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words" style={{ color: totalUsd >= 0 ? "var(--accent)" : "var(--red)" }}>{hasUsd ? `${totalUsd >= 0 ? "+" : "-"}$${Math.abs(totalUsd).toFixed(2)}` : fmtPctSigned(totalPct)}</p><p className="text-[10px] font-bold text-[var(--dim)]">TOTAL PNL{hasUsd ? " USD" : " %"}</p></div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-center">
          <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words" style={{ color: totalRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>{fmtPctSigned(totalRoiPct)}</p><p className="text-[10px] font-bold text-[var(--dim)]">ROI TOTAL{totalBuyUsd > 0 ? ` · MODAL $${totalBuyUsd.toFixed(2)}` : ""}</p></div>
          <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words" style={{ color: avgRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>{fmtPctSigned(avgRoiPct)}</p><p className="text-[10px] font-bold text-[var(--dim)]">RATA-RATA ROI / ORDER</p></div>
        </div>
        <p className="text-[11px] leading-relaxed text-[var(--dim)]">Order yang cocok beberapa pola sekaligus dihitung di tiap pola yang meloloskannya, jadi jumlah order per pola bisa lebih besar dari total order.</p>
        {groupSections.map((section) => (<div key={section.kind} className="space-y-1.5">
          <p className="text-xs font-bold text-[var(--dim)]">{section.title} {modeLabel}</p>
          {section.rows.map((g) => (<div key={g.key} className="mono min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-[11px] leading-relaxed break-words text-[var(--dim)] [overflow-wrap:anywhere]" style={g.label.includes("MAYHEM") ? { borderLeft: "6px solid var(--yellow)" } : undefined}>
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <p className="min-w-0 text-sm font-bold break-words text-[var(--text)]">{g.label}</p>
              <p className="text-right font-bold whitespace-nowrap" style={{ color: g.totalRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>
                ROI {fmtPctSigned(g.totalRoiPct)}
              </p>
            </div>
            <p>
              {g.n} order · <span style={{ color: "var(--accent)" }}>{g.wins} win ({Math.round(g.winPct)}%)</span> · <span style={{ color: "var(--red)" }}>{g.losses} minus</span>
              {g.usdCount ? ` · PnL total ${fmtUsdSigned(g.totalUsd)}` : ` · PnL total ${fmtPctSigned(g.totalPct)}`}
              {g.pairedCount === g.n && g.totalBuyUsd > 0 ? ` · modal $${g.totalBuyUsd.toFixed(2)}` : ""}
              {` · rata-rata ROI/order ${fmtPctSigned(g.avgRoiPct)}`}
            </p>
          </div>))}
        </div>))}
        <div className="grid grid-cols-2 gap-1.5">
          {sortBtn("profit", "Paling profit dulu", false)}
          {sortBtn("loss", "Paling rugi dulu", true)}
        </div>
        <p className="text-xs font-bold text-[var(--dim)]">Detail order terealisasi {modeLabel} — {sortMode === "loss" ? "paling rugi" : "paling profit"} dulu, ketuk untuk pola harga + filter</p>
        <div className="list-scroll max-h-[22rem] space-y-1.5 overflow-y-auto overscroll-contain pr-1">{sorted.map(row)}</div>
      </div>) : (<p className="py-2 text-center text-xs text-[var(--dim)]">Belum ada order terealisasi {modeLabel} — selesaikan satu trade dulu.</p>))}
    </div>);
}
const CARD = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-2.5";
const INPUT = "w-full rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-2 text-sm text-[var(--text)]";
const short = (a) => (a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
// Ikon garis ringan (gaya Lucide, digambar inline supaya bundle
// tetap kecil): panel dompet dominan tombol ikon simetris,
// teks seperlunya saja.
const ICON_PATHS = {
    wallet: (<>
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/>
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/>
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>
    </>),
    refresh: (<>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
      <path d="M21 3v5h-5"/>
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
      <path d="M8 16H3v5"/>
    </>),
    copy: (<>
      <rect x="9" y="9" width="12" height="12" rx="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </>),
    external: (<>
      <path d="M15 3h6v6"/>
      <path d="M10 14 21 3"/>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    </>),
    chat: (<>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </>),
    send: (<>
      <path d="m22 2-7 20-4-9-9-4Z"/>
      <path d="M22 2 11 13"/>
    </>),
    lock: (<>
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </>),
    unlock: (<>
      <rect x="3" y="11" width="18" height="11" rx="2"/>
      <path d="M7 11V7a5 5 0 0 1 9.9-1"/>
    </>),
    flask: (<>
      <path d="M10 2v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8V2"/>
      <path d="M8.5 2h7"/>
      <path d="M7 16h10"/>
    </>),
    reset: (<>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
      <path d="M3 3v5h5"/>
    </>),
    dollar: (<>
      <circle cx="12" cy="12" r="10"/>
      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/>
      <path d="M12 18V6"/>
    </>),
    eye: (<>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
      <circle cx="12" cy="12" r="3"/>
    </>),
    eyeOff: (<>
      <path d="M2 12s3.5-7 10-7c1.9 0 3.6.6 5.1 1.5M22 12s-3.5 7-10 7c-1.9 0-3.6-.6-5.1-1.5"/>
      <path d="m3 3 18 18"/>
    </>),
    trash: (<>
      <path d="M3 6h18"/>
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
      <path d="M10 11v6M14 11v6"/>
    </>),
    key: (<>
      <path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z"/>
      <circle cx="16.5" cy="7.5" r="0.5"/>
    </>),
    plus: (<>
      <path d="M12 5v14"/>
      <path d="M5 12h14"/>
    </>),
    search: (<>
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.3-4.3"/>
    </>),
    chevDown: <path d="m6 9 6 6 6-6"/>,
    chevUp: <path d="m18 15-6-6-6 6"/>,
    server: (<>
      <rect x="2" y="2" width="20" height="8" rx="2"/>
      <rect x="2" y="14" width="20" height="8" rx="2"/>
      <path d="M6 6h.01M6 18h.01"/>
    </>),
    save: (<>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/>
      <path d="M17 21v-8H7v8"/>
      <path d="M7 3v5h8"/>
    </>),
    download: (<>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <path d="m7 10 5 5 5-5"/>
      <path d="M12 15V3"/>
    </>),
    upload: (<>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <path d="m17 8-5-5-5 5"/>
      <path d="M12 3v12"/>
    </>),
    gear: (<>
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>
    </>),
    pause: (<>
      <rect x="6" y="4" width="4" height="16" rx="1"/>
      <rect x="14" y="4" width="4" height="16" rx="1"/>
    </>),
    play: <path d="m6 4 14 8-14 8Z"/>,
    shield: (<>
      <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10Z"/>
      <path d="m9 12 2 2 4-4"/>
    </>),
    zap: <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z"/>,
    history: (<>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
      <path d="M3 3v5h5"/>
      <path d="M12 7v5l4 2"/>
    </>),
    coins: (<>
      <circle cx="8" cy="8" r="6"/>
      <path d="M18.09 10.37A6 6 0 1 1 10.34 18"/>
      <path d="M7 6h1v4"/>
      <path d="m16.71 13.88.7.71-2.82 2.82"/>
    </>),
    bell: (<>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
    </>),
    x: (<>
      <path d="M18 6 6 18"/>
      <path d="m6 6 12 12"/>
    </>),
    alert: (<>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>
      <path d="M12 9v4"/>
      <path d="M12 17h.01"/>
    </>),
    skip: (<>
      <path d="m5 4 10 8-10 8Z"/>
      <path d="M19 5v14"/>
    </>),
    pencil: (<>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
      <path d="m15 5 4 4"/>
    </>),
};
function Ico({ n, size = 20 }) {
    return (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
      {ICON_PATHS[n]}
    </svg>);
}
// Ubin aksi dompet: ikon besar di atas, label kecil di bawah,
// semua ubin sama besar dalam grid simetris.
const TILE = "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-1 py-2.5 text-[11px] font-bold disabled:opacity-40";
const CHIP = "flex min-w-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--surface2)] px-1.5 py-2 text-[11px] font-bold";
const ICON_SQUARE = "grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface2)]";
// Panel Pola Harga ringkas: layar utama hanya mode
// Hemat/Penuh, jumlah data, pola terbaik by ROI, sampel,
// win/minus, status singkat. Detail teknis (kuota, gap,
// setting, pencarian pola mirip, asumsi, sumber) di dropdown
// tertutup. Semua angka dari tape yang benar-benar
// terkumpul di app ini; kosong = jujur kosong.
function PricePatternPanel({ data, summary, live, coins, solUsd, onSettings, onClear, onHeliusRefresh }) {
    const [sortMode, setSortMode] = useState("total");
    const [groupMode, setGroupMode] = useState("biasa");
    const [expandedPattern, setExpandedPattern] = useState("");
    const [showDetail, setShowDetail] = useState(false);
    const [query, setQuery] = useState("");
    const [searchMint, setSearchMint] = useState("");
    const [confirmClear, setConfirmClear] = useState(false);
    const [heliusRefreshing, setHeliusRefreshing] = useState(false);
    const settings = summary?.settings ? patternSettingsOf({ settings: summary.settings }) : patternSettingsOf(data);
    const stats = { ...emptyPatternData().stats, ...(data?.stats ?? {}), ...(summary?.stats ?? {}) };
    const tapes = Array.isArray(data?.tapes) ? data.tapes : [];
    const labeled = tapes.filter((t) => typeof t.roiNetPct === "number");
    const storedCount = summary?.storedTapes ?? tapes.length;
    const labeledCount = summary?.labeledTapes ?? labeled.length;
    const mayhemCount = summary?.mayhemTapes ?? tapes.filter((t) => t.mayhem === true).length;
    const allPatterns = Array.isArray(summary?.groups) ? summary.groups : pricePatternStats(tapes);
    const groupPatterns = allPatterns.filter((g) => groupMode === "mayhem" ? g.mayhem : groupMode === "trust" ? g.trust : !g.mayhem);
    const patterns = [...groupPatterns]
        .sort((a, b) => groupMode === "trust" ? (b.trustScore ?? 0) - (a.trustScore ?? 0) || b.totalRoiPct - a.totalRoiPct
            : sortMode === "avg" ? b.avgRoiPct - a.avgRoiPct
            : sortMode === "median" ? (b.medianRoiPct ?? -999) - (a.medianRoiPct ?? -999)
            : b.totalRoiPct - a.totalRoiPct)
        .slice(0, 10);
    const burnedSol = (stats.tradeEventsToday / 10000) * PATTERN_TRADE_FEE_SOL_PER_10K;
    const effectiveCap = patternEffectiveCapSol(settings);
    const capHit = effectiveCap > 0 && burnedSol >= effectiveCap;
    const lastEventAgeSec = stats.lastEventAt ? Math.max(0, Math.round((Date.now() - stats.lastEventAt) / 1000)) : null;
    const firstTradeAvgMs = stats.firstTradeCount ? Math.round(stats.firstTradeMsTotal / stats.firstTradeCount) : null;
    const modeLabel = settings.mode === "penuh" ? "Penuh" : "Hemat";
    const serverAgeSec = stats.serverLastTickAt ? Math.max(0, Math.round((Date.now() - stats.serverLastTickAt) / 1000)) : null;
    const serverActive = summary?.activeServer ?? (Array.isArray(data?.active) ? data.active : []).filter((t) => Date.now() - Number(t.at) < 90000).length;
    const activeTotal = Math.max(live.active, serverActive);
    const lastCreateAgeSec = stats.lastCreateAt ? Math.max(0, Math.round((Date.now() - stats.lastCreateAt) / 1000)) : null;
    const activeZeroReason = activeTotal > 0 ? ""
        : !settings.on ? "pengumpulan pola OFF"
        : !settings.serverOn && !live.scanOn ? "server 24 jam OFF dan scan client OFF"
        : serverAgeSec != null && serverAgeSec > 120 ? `tick kolektor server terakhir ${serverAgeSec} dtk lalu (cron belum jalan/terlambat)`
        : lastCreateAgeSec != null && lastCreateAgeSec > 120 ? `create terakhir ${lastCreateAgeSec} dtk lalu — deteksi create sedang tidak masuk`
        : "tape baru belum mulai / semua tape selesai, menunggu create berikutnya";
    const activeStaleWarn = settings.on && settings.serverOn && activeTotal === 0 && lastCreateAgeSec != null && lastCreateAgeSec > 120;
    const heliusLimit = heliusLimitOf(stats, settings);
    const status = !settings.on ? { color: "var(--dim)", text: `OFF · mode ${modeLabel}` }
        : !live.scanOn ? { color: "var(--yellow)", text: `Scan OFF · mode ${modeLabel}` }
        : capHit ? { color: "var(--red)", text: `Mode ${modeLabel} · cap tercapai, tape berhenti` }
        : live.active > 0 ? { color: "var(--accent)", text: `Mode ${modeLabel} · mengumpulkan · ${live.active} tape aktif${settings.serverOn ? " · server 24 jam" : ""}` }
        : { color: "var(--accent)", text: `Mode ${modeLabel} · mengumpulkan${settings.serverOn ? " · server 24 jam" : ""}` };
    const sortBtn = (id, label) => (<button type="button" aria-label={`Urutkan pola harga by ${label.toLowerCase()}`} aria-pressed={sortMode === id} onClick={() => setSortMode(id)} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={sortMode === id ? { background: "var(--accent)", color: "var(--on-accent)" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>{label}</button>);
    const search = (() => {
        const mint = searchMint.trim();
        if (!mint) return null;
        const tape = [...tapes].reverse().find((t) => t.mint === mint);
        const coin = (Array.isArray(coins) ? coins : []).find((c) => c.mint === mint);
        const create = [...(data?.creates ?? [])].reverse().find((c) => c.m === mint);
        if (!tape && !coin && !create) return { mint, found: false, sample: patternIsSample(mint, settings.sampleEvery) };
        const features = tape?.features ?? patternFeaturesOf({
            mcap0Sol: coin?.mcapSol ?? create?.mc ?? 0,
            mcap0Usd: (coin?.mcapSol ?? create?.mc ?? 0) > 0 && solUsd > 0 ? (coin?.mcapSol ?? create?.mc) * solUsd : 0,
            devBuySol: coin?.devBuySol ?? create?.db ?? null,
            mayhem: coin?.mayhem ?? create?.mh ?? null,
            snaps: {},
            f30: coin?.swarm?.checked ? {
                buyers: coin.swarm.independentBuyers ?? coin.swarm.buyers ?? 0,
                solIn: coin.swarm.solIn ?? 0,
                solOut: typeof coin.swarm.solOut === "number" ? coin.swarm.solOut : null,
                topSharePct: typeof coin.swarm.topSharePct === "number" ? coin.swarm.topSharePct : null, devSell: null,
            } : null,
        });
        const matches = allPatterns
            .map((g) => ({ ...g, similarity: patternFeatureSimilarity(features, g.features) }))
            .filter((g) => g.similarity >= 40)
            .sort((a, b) => b.similarity - a.similarity || b.totalRoiPct - a.totalRoiPct)
            .slice(0, 5);
        return {
            mint, found: true, symbol: tape?.sym ?? coin?.symbol ?? create?.s ?? "?",
            source: tape ? `tape ${tape.tier} terkumpul` : coin ? "koin feed (fitur sebagian)" : "catatan create (fitur sebagian)",
            features, matches,
        };
    })();
    const badge = (g) => g.trust
        ? (<span className="inline-block rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>🛡️ TRUST {g.trustScore ?? ""} — 100% profit, nol minus, inti toleransi 10%</span>)
        : g.accepted
        ? (<span className="inline-block rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>✓ Diterima — positif {g.freshPositive}x periode segar</span>)
        : g.layakDilirik
        ? (<span className="inline-block rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "var(--yellow)", color: "#1a1205" }}>👀 Layak dilirik</span>)
        : g.positifSementara
        ? (<span className="inline-block rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "var(--yellow)", color: "#1a1205" }}>Positif sementara</span>)
        : (<span className="inline-block rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-bold text-[var(--dim)]">Belum terbukti{g.n < 8 ? " · sampel kecil" : ""}</span>);
    return (<div className="min-w-0 space-y-2 overflow-hidden" aria-label="Pola harga terkumpul">
      <div className="flex min-w-0 items-center gap-2">
        <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: status.color }}/>
        <p className="min-w-0 text-sm font-bold break-words">{status.text}</p>
        {heliusLimit && (<span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "var(--red)", color: "#1a0505" }} role="alert">
          <span aria-hidden className="live-dot h-2 w-2 rounded-full bg-[#1a0505]"/>Helius limit
        </span>)}
      </div>
      {heliusLimit && (<div className="flex min-w-0 items-start gap-2" role="alert">
        <p className="mono min-w-0 flex-1 text-[11px] leading-relaxed font-bold break-words" style={{ color: "var(--red)" }}>
          🔴 Helius limit{heliusLimit.at ? ` jam ${fmtJam(heliusLimit.at)}` : ""} ({heliusLimit.kind === "429" ? "429" : "cap harian"}) · kredit {heliusLimit.credits.toLocaleString("id-ID")}/{heliusLimit.cap.toLocaleString("id-ID")} · {heliusLimit.kind === "429" ? "dicoba lagi otomatis tiap 10 detik" : "Helius berhenti sampai reset harian"} · jalur publik tetap jalan
        </p>
        <button type="button" aria-label="Coba lagi Helius sekarang, jangan tunggu jeda limit" disabled={heliusRefreshing} onClick={async () => { setHeliusRefreshing(true); try { await onHeliusRefresh?.(); } finally { setHeliusRefreshing(false); } }} className="shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-bold disabled:opacity-50" style={{ background: "var(--red)", color: "#1a0505" }}>
          {heliusRefreshing ? "Mengecek…" : "↻ Coba lagi"}
        </button>
      </div>)}
      <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Mode pengumpulan pola harga">
        <button type="button" aria-label="Mode Hemat: semua create plus sampel tape dan kandidat" aria-pressed={settings.mode === "hemat"} onClick={() => onSettings({ mode: "hemat" })} className="min-w-0 rounded-xl px-2 py-2.5 text-center" style={settings.mode === "hemat" ? { background: "var(--accent)", color: "var(--on-accent)" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>
          <span className="block text-sm font-bold">Hemat</span>
          <span className="block text-[11px] font-semibold">create + sampel + kandidat</span>
        </button>
        <button type="button" aria-label="Mode Penuh: tape semua koin, biaya kuota besar, cap berhenti otomatis" aria-pressed={settings.mode === "penuh"} onClick={() => onSettings({ mode: "penuh" })} className="min-w-0 rounded-xl px-2 py-2.5 text-center" style={settings.mode === "penuh" ? { background: "var(--yellow)", color: "#1a1205" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>
          <span className="block text-sm font-bold">Penuh</span>
          <span className="block text-[11px] font-semibold">tape semua koin</span>
        </button>
      </div>
      {settings.mode === "penuh" && (<p className="text-[11px] leading-relaxed font-semibold" style={{ color: "var(--yellow)" }} role="alert">
        ⚠️ Penuh mahal (±2,77 SOL/hari bila 24 jam) — tape berhenti otomatis di cap {effectiveCap} SOL/hari.
      </p>)}
      <div className="grid grid-cols-3 gap-1.5 text-center" aria-label="Angka corong pola harga">
        <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words">{stats.totalCreates.toLocaleString("id-ID")}</p><p className="text-[10px] font-bold text-[var(--dim)]">CREATE</p></div>
        <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words">{stats.totalTapes.toLocaleString("id-ID")}</p><p className="text-[10px] font-bold text-[var(--dim)]">DIREKAM</p></div>
        <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words">{activeTotal}</p><p className="text-[10px] font-bold text-[var(--dim)]">TAPE AKTIF</p></div>
        <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words">{storedCount.toLocaleString("id-ID")}</p><p className="text-[10px] font-bold text-[var(--dim)]">TERSIMPAN</p></div>
        <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words">{labeledCount.toLocaleString("id-ID")}</p><p className="text-[10px] font-bold text-[var(--dim)]">BERLABEL</p></div>
        <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-sm font-bold break-words">{allPatterns.length.toLocaleString("id-ID")}</p><p className="text-[10px] font-bold text-[var(--dim)]">POLA</p></div>
      </div>
      <p className="mono text-center text-[11px] leading-relaxed break-words text-[var(--dim)]">
        Corong: <b className="text-[var(--text)]">{stats.totalCreates > 0 ? (stats.totalTapes / stats.totalCreates * 100).toFixed(1).replace(".", ",") : "0"}%</b> create jadi tape · {Math.max(0, storedCount - labeledCount).toLocaleString("id-ID")} tanpa label · ditolak penuh {stats.droppedFull.toLocaleString("id-ID")} · ditolak cap {stats.droppedCap.toLocaleString("id-ID")} · Mayhem terkumpul {mayhemCount.toLocaleString("id-ID")} tape
      </p>
      <p className="mono text-center text-[11px] leading-relaxed break-words text-[var(--dim)]">
        Tick server terakhir {serverAgeSec == null ? "belum ada" : `${serverAgeSec} dtk lalu`} · create terakhir {lastCreateAgeSec == null ? "belum ada" : `${lastCreateAgeSec} dtk lalu`} · aktif client {live.active} · aktif server {serverActive}{activeZeroReason ? ` · aktif 0: ${activeZeroReason}` : ""}
      </p>
      {activeStaleWarn && (<p className="rounded-lg border px-3 py-2.5 text-xs leading-relaxed font-bold break-words" style={{ borderColor: "var(--yellow)", color: "var(--yellow)" }} role="alert">⚠️ Tape aktif 0 dan create terakhir {lastCreateAgeSec} dtk lalu padahal server 24 jam ON — deteksi create kolektor sedang macet (cek Helius limit / cron kolektor).</p>)}
      <p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">
        Sampel 1/{settings.sampleEvery} + kandidat · maks {settings.maxTape} tape aktif · tersimpan maks {PATTERN_MAX_TAPES.toLocaleString("id-ID")} · 1 mnt/tape · cap {effectiveCap > 0 ? `${String(effectiveCap).replace(".", ",")} SOL/hari` : "OFF"} · kredit server {stats.serverCreditsToday.toLocaleString("id-ID")}/{settings.serverCreditCapPerDay.toLocaleString("id-ID")}
      </p>
      <div className="grid grid-cols-3 gap-1.5">
        {sortBtn("total", "By ROI total")}
        {sortBtn("avg", "By rata-rata")}
        {sortBtn("median", "By median")}
      </div>
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Golongan pola: Mayhem, Biasa, atau Trust">
        {[["mayhem", `⚠️ Mayhem (${allPatterns.filter((g) => g.mayhem).length})`], ["biasa", `Biasa (${allPatterns.filter((g) => !g.mayhem).length})`], ["trust", `🛡️ Trust (${allPatterns.filter((g) => g.trust).length})`]].map(([value, label]) => (<button key={value} type="button" aria-label={`Tampilkan pola golongan ${label}`} aria-pressed={groupMode === value} onClick={() => setGroupMode(value)} className="min-w-0 rounded-lg border px-1 py-2 text-xs font-bold break-words" style={groupMode === value ? { background: value === "mayhem" ? "var(--yellow)" : "var(--accent)", color: value === "mayhem" ? "#1a1205" : "var(--on-accent)", borderColor: value === "mayhem" ? "var(--yellow)" : "var(--accent)" } : { borderColor: "var(--border)", background: "var(--surface2)", color: "var(--dim)" }}>{label}</button>))}
      </div>
      {groupMode === "trust" && (<p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">🛡️ <b>Trust</b> = filter pasti profit dari data: sampel ≥3 tape, win 100% — semua tape profit, tidak ada minus sama sekali, median + rata-rata + total ROI positif. Cocok fleksibel <b>toleransi 10% di karakter inti/unik</b> (kemiripan inti ≥90%, minimal 2 inti terbaca); hal sepele seperti mcap awal tidak dihitung. Hold dinamis = rata-rata durasi profit semua token pola ini. Bukti data, bukan jaminan profit.</p>)}
      {patterns.length > 0 ? (<div className="list-scroll max-h-96 space-y-1.5 overflow-y-auto pr-0.5" aria-label="Listview pola harga terbaik by ROI, ketuk pola untuk rincian">
        {patterns.map((g, rankIdx) => (<div key={g.key} className="mono relative min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-[11px] leading-relaxed break-words text-[var(--dim)] [overflow-wrap:anywhere]" style={g.mayhem ? { borderLeft: "6px solid var(--yellow)" } : undefined}>
          <button type="button" aria-label={`${expandedPattern === g.key ? "Tutup" : "Buka"} rincian pola ${g.name}`} aria-expanded={expandedPattern === g.key} onClick={() => setExpandedPattern(expandedPattern === g.key ? "" : g.key)} className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-left">
            <span className="min-w-0 text-sm font-bold break-words text-[var(--text)]">#{rankIdx + 1} {g.name}{g.trust && (<span className="ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>🛡️ TRUST {g.trustScore ?? ""}</span>)}{g.mayhem && (<span className="ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-bold" style={{ background: "var(--yellow)", color: "#1a1205" }}>⚠️ MAYHEM{g.mayhemN ? ` · ${g.mayhemN} tape` : ""}</span>)}<span className="block text-[11px] font-semibold text-[var(--dim)]">{g.n} tape · win {Math.round(g.winPct)}% · hold ±{g.exit.holdSec}dtk{g.exit.profitDurationAvgSec != null ? ` (rata-rata durasi profit ${String(g.exit.profitDurationAvgSec).replace(".", ",")}dtk dari ${g.exit.profitDurationN} token)` : ""} {expandedPattern === g.key ? "▴" : "▾"}</span></span>
            <span className="text-right font-bold whitespace-nowrap" style={{ color: g.totalRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>ROI {fmtPctSigned(g.totalRoiPct)}</span>
          </button>
          {expandedPattern === g.key && (<>
          <p>{g.label}</p>
          <p>
            {g.n} sampel · {g.wins} win ({Math.round(g.winPct)}%) · {g.losses} minus ({Math.round(g.minusPct)}%) · rata-rata {fmtPctSigned(g.avgRoiPct)} · median {g.medianRoiPct == null ? "-" : fmtPctSigned(g.medianRoiPct)}
          </p>
          <p>TP ±{g.exit.tpPct}%{g.exit.tpDefault ? " (default, data puncak belum cukup)" : ""} · SL ±{g.exit.slPct}%{g.exit.slDefault ? " (default, data lembah belum cukup)" : ""} · hold ±{g.exit.holdSec}dtk{g.exit.profitDurationAvgSec != null ? ` (dinamis: rata-rata durasi profit ${String(g.exit.profitDurationAvgSec).replace(".", ",")}dtk dari semua ${g.exit.profitDurationN} token yang pernah profit)` : g.exit.holdDefault ? " (default, belum ada token profit)" : ""} <span className="opacity-80">(median puncak {g.exit.peakMedianPct == null ? "-" : fmtPctSigned(g.exit.peakMedianPct)} · lembah {g.exit.troughMedianPct == null ? "-" : fmtPctSigned(g.exit.troughMedianPct)} dari {g.n} tape; TP/SL dibatasi rentang aman)</span></p>
          {g.exit.curve?.length > 0 && (<p>Kurva profit win{g.exit.avgWinRoiPct != null ? ` (rata-rata win ${fmtPctSigned(g.exit.avgWinRoiPct)})` : ""}: {g.exit.curve.map((r) => `${r.holdSec}dtk ${fmtPctSigned(r.avgRoiPct)}`).join(" · ")}</p>)}
          <p>{badge(g)}</p>
          </>)}
        </div>))}
      </div>) : (<p className="py-2 text-center text-xs text-[var(--dim)]">Belum ada pola{groupMode === "trust" ? " Trust yang lolos syarat 100% profit (≥3 tape, semua win, nol minus) — pola Biasa/Mayhem tetap ada di golongannya" : groupMode === "mayhem" ? " berlabel golongan Mayhem" : " berlabel golongan Biasa"} — biarkan scan jalan, tape selesai maks 1 menit.</p>)}
      <button type="button" aria-label="Buka detail teknis pola harga" aria-expanded={showDetail} onClick={() => setShowDetail(!showDetail)} className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_1rem] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-left text-xs font-bold text-[var(--dim)]">
        <span className="min-w-0 break-words">Detail teknis · kuota · gap · cari pola mirip</span>
        <span aria-hidden className="text-center">{showDetail ? "▴" : "▾"}</span>
      </button>
      {showDetail && (<div className="min-w-0 space-y-2 overflow-hidden">
        <p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">
          Hari ini: {stats.createsToday.toLocaleString("id-ID")} create · {(stats.tapesToday ?? 0).toLocaleString("id-ID")} tape selesai · {(stats.labeledToday ?? 0).toLocaleString("id-ID")} berlabel · {stats.tradeEventsToday.toLocaleString("id-ID")} trade event · terbakar <b className="text-[var(--text)]">{burnedSol.toFixed(4)} SOL</b>
          {effectiveCap > 0 ? ` dari cap ${effectiveCap} SOL/hari${settings.mode === "penuh" && !(settings.capSolPerDay > 0) ? " (bawaan Penuh)" : ""}` : " · cap OFF"}
          {" "}(PumpPortal 0,01 SOL/10rb trade; create gratis; jalur pola tanpa Helius, deteksi server bisa bakar kredit Helius bila RPC terpasang)
        </p>
        {effectiveCap > 0 && (<div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`Kuota tape hari ini terpakai ${Math.min(100, Math.round((burnedSol / effectiveCap) * 100))} persen dari cap`}>
          <div className="h-full rounded-full" style={{ width: `${Math.min(100, (burnedSol / effectiveCap) * 100)}%`, background: capHit ? "var(--red)" : "var(--accent)" }}/>
        </div>)}
        <p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">
          Gap: {stats.gapCount}x · {(stats.gapMs / 1000).toFixed(1).replace(".", ",")} dtk
          {lastEventAgeSec != null ? ` · event terakhir ${lastEventAgeSec} dtk lalu` : ""}
          {firstTradeAvgMs != null ? ` · create→trade pertama ±${firstTradeAvgMs}ms` : ""}
          {` · ${stats.droppedCap.toLocaleString("id-ID")} ditolak cap · ${stats.droppedFull.toLocaleString("id-ID")} ditolak penuh`}
          {" "}· tape {tapes.length} tersimpan
        </p>
        <p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">
          Server 24 jam: <b className="text-[var(--text)]">{settings.serverOn ? "ON" : "OFF"}</b>
          {serverAgeSec != null ? ` · tick terakhir ${serverAgeSec} dtk lalu` : " · belum ada tick server"}
          {` · create server hari ini ${stats.serverCreatesToday.toLocaleString("id-ID")} · kredit Helius scan hari ini ${stats.serverCreditsToday.toLocaleString("id-ID")}/${settings.serverCreditCapPerDay.toLocaleString("id-ID")} (estimasi hitungan app, cap bisa diubah di bawah) · blok publik ${stats.serverBlocksToday.toLocaleString("id-ID")}`}
          {" "}(ruangan ditutup tetap jalan tiap menit; tape aktif dilanjutkan server)
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" aria-label={settings.serverOn ? "Matikan pengumpulan pola server 24 jam" : "Nyalakan pengumpulan pola server 24 jam"} aria-pressed={settings.serverOn} onClick={() => onSettings({ serverOn: !settings.serverOn })} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={settings.serverOn ? { background: "var(--accent)", color: "var(--on-accent)" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>
            Server 24 jam {settings.serverOn ? "ON" : "OFF"}
          </button>
          <label className="min-w-0 text-[11px] font-bold text-[var(--dim)]">Cap kredit Helius scan/hari
            <input type="number" inputMode="numeric" min="0" step="1000" defaultValue={settings.serverCreditCapPerDay} key={`srv-${settings.serverCreditCapPerDay}`} aria-label="Cap kredit Helius scan server per hari" className={`${INPUT} mono mt-1`} onBlur={(e) => onSettings({ serverCreditCapPerDay: Math.max(0, Math.round(Number(e.target.value) || 0)) })}/>
          </label>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" aria-label={settings.on ? "Matikan pengumpulan pola harga" : "Nyalakan pengumpulan pola harga"} aria-pressed={settings.on} onClick={() => onSettings({ on: !settings.on })} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={settings.on ? { background: "var(--accent)", color: "var(--on-accent)" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>
            Kumpul pola {settings.on ? "ON" : "OFF"}
          </button>
          <div className="grid grid-cols-4 gap-1" role="group" aria-label="Sampel deterministik hash mint">
            {[2, 4, 8, 16].map((n) => (<button key={n} type="button" aria-label={`Sampel tape 1 dari ${n} token`} aria-pressed={settings.sampleEvery === n} onClick={() => onSettings({ sampleEvery: n })} className="min-w-0 rounded-lg px-1 py-2 text-xs font-bold" style={settings.sampleEvery === n ? { background: "var(--yellow)", color: "#1a1205" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>1/{n}</button>))}
          </div>
          <label className="min-w-0 text-[11px] font-bold text-[var(--dim)]">Cap SOL/hari (Penuh: 0 = bawaan 0,30)
            <input type="number" inputMode="decimal" min="0" step="0.01" defaultValue={settings.capSolPerDay} key={`cap-${settings.capSolPerDay}`} aria-label="Cap biaya tape pola SOL per hari" className={`${INPUT} mono mt-1`} onBlur={(e) => onSettings({ capSolPerDay: Math.max(0, Number(e.target.value) || 0) })}/>
          </label>
          <label className="min-w-0 text-[11px] font-bold text-[var(--dim)]">Maks tape bersamaan
            <input type="number" inputMode="numeric" min="4" max="192" step="1" defaultValue={settings.maxTape} key={`tape-${settings.maxTape}`} aria-label="Maks tape pola bersamaan" className={`${INPUT} mono mt-1`} onBlur={(e) => onSettings({ maxTape: Math.min(192, Math.max(4, Math.round(Number(e.target.value) || 96))) })}/>
          </label>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-[var(--dim)]">Cari pola mirip token baru</p>
          <div className="flex min-w-0 gap-1.5">
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="CA token untuk cari pola harga mirip" autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="Tempel CA / mint…" className={`${INPUT} mono min-w-0 flex-1 text-xs`}/>
            <button type="button" aria-label="Cari pola mirip CA ini" onClick={() => setSearchMint(query.trim())} className="shrink-0 rounded-lg px-3 py-2 text-xs font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>Cari</button>
            <button type="button" aria-label="Cari pola mirip token terbaru di feed" disabled={!coins?.length} onClick={() => { const m = coins[0]?.mint ?? ""; setQuery(m); setSearchMint(m); }} className="shrink-0 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--dim)] disabled:opacity-40">Terbaru</button>
          </div>
          {search && (!search.found ? (<p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">
            {short(search.mint)} belum terkumpul{search.sample ? " (hash masuk sampel)" : " (hash di luar sampel; tape hanya bila kandidat/Penuh)"}. Tidak ditebak dari RPC/Helius.
          </p>) : (<div className="mono min-w-0 space-y-1 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-[11px] leading-relaxed break-words text-[var(--dim)] [overflow-wrap:anywhere]" aria-label={`Hasil cari pola mirip ${search.symbol}`}>
            <p className="text-sm font-bold text-[var(--text)]">{search.symbol} · {search.source}</p>
            <p>{search.features.label || "Fitur belum terbaca"}</p>
            {search.matches.length > 0 ? search.matches.map((g) => (<p key={g.key}>
              <b className="text-[var(--text)]">{g.name}</b> mirip {g.similarity}% · {g.n} sampel · win {Math.round(g.winPct)}% / minus {Math.round(g.minusPct)}% · ROI <b style={{ color: g.totalRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>{fmtPctSigned(g.totalRoiPct)}</b> · {g.accepted ? "✓ diterima" : g.layakDilirik ? "👀 layak dilirik" : "belum terbukti"}
            </p>)) : (<p>Belum ada pola mirip ≥40%.</p>)}
          </div>))}
        </div>
        <p className="text-[11px] leading-relaxed text-[var(--dim)]">
          {settings.mode === "penuh" ? "Penuh: tape semua koin sampai cap/maks tape." : `Hemat: tape sampel hash 1/${settings.sampleEvery} + kandidat filter murah.`} Mayhem disertakan di pengumpulan pola (scalping pendek) dan pola Mayhem ditandai strip kuning + badge MAYHEM; memakai/import pola Mayhem memunculkan peringatan dulu. Durasi tape maks 60 dtk (1 menit, fokus copet menit awal), snapshot 5–60 dtk, bucket sparse. Label ROI bersih: entry 0,1 SOL fill ±31 dtk, fee curve 1,25%/sisi, slippage 2%, biaya tetap 0,0021 SOL, exit TP +50%/SL -30%/60 dtk. Pola diterima hanya bila ROI bersih positif berulang ≥2 periode segar. Bukti publik cenderung negatif; pola belum terbukti profit. Sumber:{" "}
          <a href="https://www.pumpportal.fun/fees/" target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent)" }}>PumpPortal fees</a>{" · "}
          <a href="https://pump.fun/docs/fees" target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent)" }}>pump.fun fees</a>{" · "}
          <a href="https://huggingface.co/datasets/Tr4m0ryp/pf-strategy-simulations" target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent)" }}>simulasi strategi</a>{" · "}
          <a href="https://github.com/windowopner/pumpfun-trial-1" target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--accent)" }}>paper-trading trial</a>
        </p>
        {confirmClear ? (<div className="grid grid-cols-2 gap-1.5">
          <button type="button" aria-label="Yakin backup dulu lalu hapus semua data pola harga" onClick={() => { onClear(); setConfirmClear(false); }} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={{ background: "var(--red)", color: "#1a0505" }}>Yakin, backup + bersih-bersih</button>
          <button type="button" aria-label="Batal hapus data pola harga" onClick={() => setConfirmClear(false)} className="min-w-0 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-bold break-words text-[var(--dim)]">Batal</button>
        </div>) : (<button type="button" aria-label="Backup dulu ke folder backup-pola lalu hapus data pola harga terkumpul" onClick={() => setConfirmClear(true)} className="w-full rounded-lg border border-[var(--border)] px-3 py-1.5 text-[11px] font-bold text-[var(--dim)]">Backup + bersih-bersih (pola, history, filter lama, cache scan)</button>)}
      </div>)}
    </div>);
}
// AggregateError dari Promise.any pesannya cuma "All promises
// were rejected" — alasan aslinya ada di .errors, itu yang tampil.
const errText = (e) => {
    if (e instanceof AggregateError) {
        const parts = [...new Set(e.errors.map((x) => errText(x)).filter(Boolean))];
        return parts.length ? parts.join(" · ") : "semua jalur gagal tanpa pesan";
    }
    return e instanceof Error ? e.message : String(e);
};
const fmtSec = (ms) => `${(ms / 1000).toFixed(1).replace(".", ",")} dtk`;
const loadJson = (key, fallback) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    }
    catch {
        return fallback;
    }
};
const bytesToB64 = (bytes) => {
    let bin = "";
    for (const b of bytes)
        bin += String.fromCharCode(b);
    return btoa(bin);
};
// Terima URL https:// maupun wss:// (Helius sama host-nya):
// disimpan bentuk https, stream deteksi selalu dibuka sebagai
// wss dari URL yang sama. HTTPS fetch dari browser HP bisa
// Failed to fetch (jaringan/VPN/CORS) sementara WSS-nya nyambung,
// jadi keduanya dites terpisah.
function validRpc(raw) {
    try {
        const u = new URL(raw.trim());
        if ((u.protocol !== "https:" && u.protocol !== "wss:") || u.username || u.password)
            return "";
        u.protocol = "https:";
        return u.toString();
    }
    catch {
        return "";
    }
}
function rpcWssUrl(httpsUrl) {
    return httpsUrl.replace(/^https:/, "wss:");
}
// Tes jalur WSS persis seperti stream deteksi: buka WebSocket,
// logsSubscribe program pump.fun commitment processed, tunggu
// id subscription. Api-key tidak pernah masuk pesan error.
function testRpcWss(httpsUrl, timeoutMs = 8000) {
    const host = rpcHost(httpsUrl) || "RPC";
    const startedAt = performance.now();
    return new Promise((resolve, reject) => {
        let settled = false;
        let ws;
        try {
            ws = new WebSocket(rpcWssUrl(httpsUrl));
        }
        catch {
            reject(new Error(`WSS ${host} tidak bisa dibuka dari browser`));
            return;
        }
        const finish = (fn) => {
            if (settled)
                return;
            settled = true;
            clearTimeout(timer);
            try {
                ws.close();
            }
            catch {
                /* sudah tertutup */
            }
            fn();
        };
        const timer = setTimeout(() => finish(() => reject(new Error(`WSS ${host} tidak menjawab dalam ${Math.round(timeoutMs / 1000)} dtk (timeout)`))), timeoutMs);
        ws.onopen = () => {
            ws.send(JSON.stringify({
                jsonrpc: "2.0",
                id: 1,
                method: "logsSubscribe",
                params: [{ mentions: [PUMP_PROGRAM] }, { commitment: "processed" }],
            }));
        };
        ws.onmessage = (ev) => {
            try {
                const d = JSON.parse(String(ev.data));
                if (typeof d.result === "number") {
                    finish(() => resolve({ ms: Math.round(performance.now() - startedAt) }));
                }
                else if (d.error) {
                    finish(() => reject(new Error(`WSS ${host} menolak subscribe: ${d.error?.message ?? "error"}`)));
                }
            }
            catch {
                /* pesan lain diabaikan, tunggu id subscription */
            }
        };
        ws.onerror = () => finish(() => reject(new Error(`WSS ${host} error dari browser (jaringan/VPN/api-key/plan WSS)`)));
        ws.onclose = () => finish(() => reject(new Error(`WSS ${host} tertutup sebelum subscribe berhasil (api-key/plan WSS?)`)));
    });
}
function rpcHost(raw) {
    try {
        return new URL(raw).hostname;
    }
    catch {
        return "";
    }
}
async function rpcDirect(urls, method, params, timeoutMs = 6000) {
    const startedAt = performance.now();
    const attempts = urls.map(async (url) => {
        const host = rpcHost(url) || "RPC";
        let res;
        try {
            res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
                signal: AbortSignal.timeout(timeoutMs),
            });
        }
        catch (e) {
            // Timeout vs gagal jaringan/CORS harus bisa dibedakan user:
            // yang pertama RPC lambat, yang kedua jalur browser/URL.
            if (e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError")) {
                throw new Error(`${host} tidak menjawab dalam ${Math.round(timeoutMs / 1000)} dtk (timeout)`);
            }
            throw new Error(`${host} tidak terhubung dari browser (${errText(e)}) — jaringan HP, VPN, CORS, atau URL salah`);
        }
        if (!res.ok) {
            const arti = res.status === 401 || res.status === 403
                ? " — api-key ditolak/salah, cek URL RPC dari dashboard Helius"
                : res.status === 429
                    ? " — kena rate limit / kuota RPC habis"
                    : "";
            throw new Error(`${host} HTTP ${res.status}${arti}`);
        }
        let data;
        try {
            data = (await res.json());
        }
        catch {
            throw new Error(`${host} membalas bukan JSON RPC — URL ini mungkin bukan endpoint RPC`);
        }
        if (data.error) {
            const logs = data.error.data?.logs ?? [];
            throw new Error(`${host}: ${data.error.message ?? "RPC menolak"}${logs.length ? ` · ${logs[logs.length - 1]}` : ""}`);
        }
        return { result: data.result ?? null, host, ms: Math.round(performance.now() - startedAt) };
    });
    try {
        return await Promise.any(attempts);
    }
    catch (e) {
        // Jangan pernah tampilkan "All promises were rejected".
        throw new Error(errText(e));
    }
}
// Jalur cadangan lewat server sendiri: browser HP pengguna
// terbukti tidak bisa menjangkau domain Helius (HTTPS Failed to
// fetch + WSS error) sementara server nyambung dengan URL yang
// sama dan CORS Helius terbuka (*). Jadi RPC dibalapkan:
// langsung dari browser vs relay server sendiri ke RPC yang sama.
// Private key tidak pernah ikut; yang lewat server hanya
// panggilan RPC publik / transaksi yang sudah ditandatangani.
async function rpcViaServer(rpcUrl, method, params) {
    const r = await api.rpcRelay({ rpcUrl, method, params });
    if (r.error)
        throw new Error(`server sendiri→${r.host || "RPC"}: ${r.error}`);
    let result = null;
    try {
        result = JSON.parse(r.resultJson);
    }
    catch {
        throw new Error("server sendiri membalas relay RPC tidak terbaca");
    }
    return { result, host: `server sendiri→${r.host}`, ms: r.ms };
}
// Tes stream PumpPortal dari browser (pembanding debug jalur:
// bila ini nyambung tapi Helius browser gagal, yang diblokir
// khusus domain Helius di jaringan HP, bukan semua koneksi).
function testPumpPortalWss(timeoutMs = 6000) {
    const startedAt = performance.now();
    return new Promise((resolve, reject) => {
        let settled = false;
        let ws;
        try {
            ws = new WebSocket("wss://pumpportal.fun/api/data");
        }
        catch {
            reject(new Error("WSS pumpportal.fun tidak bisa dibuka dari browser"));
            return;
        }
        const finish = (fn) => {
            if (settled)
                return;
            settled = true;
            clearTimeout(timer);
            try {
                ws.close();
            }
            catch {
                /* sudah tertutup */
            }
            fn();
        };
        const timer = setTimeout(() => finish(() => reject(new Error(`WSS pumpportal.fun tidak menjawab dalam ${Math.round(timeoutMs / 1000)} dtk (timeout)`))), timeoutMs);
        ws.onopen = () => {
            ws.send(JSON.stringify({ method: "subscribeNewToken" }));
            finish(() => resolve({ ms: Math.round(performance.now() - startedAt) }));
        };
        ws.onerror = () => finish(() => reject(new Error("WSS pumpportal.fun error dari browser")));
        ws.onclose = () => finish(() => reject(new Error("WSS pumpportal.fun tertutup sebelum nyambung")));
    });
}
// Umur berjalan (koin/posisi) dirender komponen kecil ini
// sendiri tiap 200ms. Dulu state nowMs di App membuat SELURUH
// halaman (dompet + feed + log + konfigurasi) render ulang
// 5x/detik di HP — itu yang terasa sebagai visual delay/jank
// makin lama app jalan. Sekarang hanya teks umur ini yang
// berubah; sisa halaman diam kecuali data benar-benar berubah.
function AgeText(props) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const id = setInterval(() => {
            if (!document.hidden)
                setNow(Date.now());
        }, 200);
        return () => clearInterval(id);
    }, []);
    const sec = Math.max(0, props.baseSec + (props.sinceMs ? (now - props.sinceMs) / 1000 : 0));
    return <>{sec.toFixed(props.decimals ?? 1).replace(".", ",")}</>;
}
// Persentase profit/loss selalu berwarna: profit hijau,
// loss merah, tidak pernah abu-abu/redup. Tanpa teks "ROI"
// (permintaan pengguna 2026-12-28): cukup tanda + / − dan
// persennya, supaya tidak ketutup tombol Jual di baris posisi.
function RoiPct({ pct }) {
    return (<span className="font-bold whitespace-nowrap" style={{ color: pct >= 0 ? "var(--accent)" : "var(--red)" }}>
      {pct >= 0 ? "+" : ""}
      {pct.toFixed(1).replace(".", ",")}%
    </span>);
}
// PnL posisi terbuka dalam dolar + persen (permintaan
// 2026-12-28): trial memakai nilai jual bersih sekarang
// (exitSol: hasil kurva sesudah price impact + fee curve +
// priority) dikurangi total biaya masuk costSol — persis
// PnL yang tercatat saat close, jadi angka tampil tidak
// menyusut mengejutkan sesudah jual. Posisi real tetap nilai
// spot token x harga terakhir vs amountSol.
function positionPnl(h, solUsd) {
    if (h.status !== "confirmed" || !(h.tokenAmountUi && h.tokenAmountUi > 0)) {
        return null;
    }
    if (!(solUsd > 0))
        return null;
    const costSol = h.costSol ?? h.amountSol;
    if (!(costSol > 0))
        return null;
    if (h.trial && h.exitSol != null) {
        const pnlSol = h.exitSol - costSol;
        return { usd: pnlSol * solUsd, pct: (pnlSol / costSol) * 100 };
    }
    const priceSol = h.lastPriceSol ?? h.entryPriceSol;
    if (!(priceSol > 0))
        return null;
    const pnlSol = h.tokenAmountUi * priceSol - costSol;
    return { usd: pnlSol * solUsd, pct: (pnlSol / costSol) * 100 };
}
const fmtSignedUsd = (usd) => `${usd >= 0 ? "+" : "-"}$${Math.abs(usd).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: Math.abs(usd) >= 0.01 ? 2 : 4,
})}`;
// "PnL +$1.51 · +30,1%" berwarna hijau/merah mengikuti tanda.
function OpenMcapLine({ h, solUsd }) {
    const entryMcap = Number(h.entryMcapUsd) > 0 ? Number(h.entryMcapUsd) : mcapUsdFromPrice(h.entryPriceSol, solUsd);
    const currentMcap = mcapUsdFromPrice(h.lastPriceSol > 0 ? h.lastPriceSol : h.entryPriceSol, solUsd);
    return (<p className="mono grid min-w-0 grid-cols-2 gap-2 text-xs break-words text-[var(--dim)]" aria-label={`Mcap masuk ${fmtMcapUsd(entryMcap)}, mcap sekarang ${fmtMcapUsd(currentMcap)}`}>
      <span className="min-w-0 break-words">Mcap Masuk <b className="text-[var(--text)]">{fmtMcapUsd(entryMcap)}</b></span>
      <span className="min-w-0 text-right break-words">Mcap Sekarang <b className="text-[var(--text)]">{fmtMcapUsd(currentMcap)}</b></span>
    </p>);
}
function PnlUsdPct({ pnl }) {
    return (<span className="font-bold whitespace-nowrap" style={{ color: pnl.usd >= 0 ? "var(--accent)" : "var(--red)" }}>
      PnL {fmtSignedUsd(pnl.usd)} · <RoiPct pct={pnl.pct}/>
    </span>);
}
// Ikon token asli di daftar token terbeli; belum/gagal
// dimuat = huruf awal simbol di lingkaran yang sama.
function TokenAvatar(props) {
    const [broken, setBroken] = useState(false);
    return (<span aria-hidden className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-bold" style={{ background: "var(--border)", color: "var(--yellow)" }}>
      {props.symbol.slice(0, 1).toUpperCase()}
      {props.imageUrl && !broken && (<img src={props.imageUrl} alt="" loading="lazy" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover"/>)}
    </span>);
}
// Input angka bebas desimal: draft teks disimpan apa adanya
// selama mengetik, jadi "0", "0.", "0.0", "0.00", "0,005"
// tidak runtuh balik ke 0 / 0.1 seperti input type=number
// yang nilainya dipaksa Number tiap ketikan. Nilai hanya
// dikomit saat draft berupa angka sah; blur merapikan.
function NumField(props) {
    const [draft, setDraft] = useState(String(props.value));
    const [focused, setFocused] = useState(false);
    useEffect(() => {
        if (!focused)
            setDraft(String(props.value));
    }, [props.value, focused]);
    const parse = (text) => {
        const clean = text.trim().replace(",", ".");
        if (!/^\d+(\.\d+)?$/.test(clean) && !/^\.\d+$/.test(clean))
            return null;
        const n = Number(clean);
        return Number.isFinite(n) ? n : null;
    };
    return (<label className="min-w-0 text-xs font-bold text-[var(--dim)]">
      {props.label}
      <input type="text" inputMode="decimal" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label={props.label} value={draft} onFocus={(e) => {
            setFocused(true);
            e.target.select();
        }} onChange={(e) => {
            const text = e.target.value;
            if (!/^\d*[.,]?\d*$/.test(text))
                return;
            setDraft(text);
            const n = parse(text);
            if (n !== null)
                props.onCommit(n);
        }} onBlur={() => {
            setFocused(false);
            const n = parse(draft);
            if (n === null) {
                setDraft(String(props.value));
            }
            else {
                props.onCommit(n);
                setDraft(String(n));
            }
        }} className={`${INPUT} mono mt-1`}/>
      {props.chips && (<span className="mt-1 flex gap-1">
          {props.chips.map((chip) => (<button key={chip} type="button" aria-label={`${props.label}: ${String(chip).replace(".", ",")}`} onClick={() => {
                    props.onCommit(chip);
                    setDraft(String(chip));
                }} className="min-w-0 flex-1 truncate rounded-full border border-[var(--border)] bg-[var(--surface2)] px-0.5 py-1.5 text-center text-[11px] font-bold" style={props.value === chip
                    ? { color: "var(--accent)", borderColor: "var(--accent)" }
                    : { color: "var(--text)" }}>
              {String(chip).replace(".", ",")}
            </button>))}
        </span>)}
    </label>);
}
export function App() {
    const [encrypted, setEncrypted] = useState(() => loadJson(WALLET_KEY, null));
    const [keypair, setKeypair] = useState(null);
    // Sesi login tersimpan (default ON atas permintaan pengguna):
    // wallet langsung terbuka saat app dibuka lagi, tanpa PIN.
    // Auto snipe tetap OFF sampai pengguna menyalakannya sendiri.
    const [rememberSession, setRememberSession] = useState(() => {
        try {
            return localStorage.getItem(REMEMBER_KEY) !== "0";
        }
        catch {
            return true;
        }
    });
    const [sessionSaved, setSessionSaved] = useState(() => hasWalletSession());
    // Status penyimpanan awet server Space (wallet/RPC/config).
    const [storeStatus, setStoreStatus] = useState("memuat penyimpanan…");
    const storeTouchedRef = useRef(new Set());
    const [restoringSession, setRestoringSession] = useState(() => !!encrypted && rememberSession && hasWalletSession());
    const [realConfig, setRealConfig] = useState(() => {
        const stored = loadJson(CONFIG_KEY, {});
        const { buySol: _b, priorityFee: _f, tipSol: _t, maxDevBuySol: _d, minMcapSol: _n, maxMcapSol: _x, capSol: _c, ...rest } = stored;
        return { ...DEFAULT_CONFIG, ...rest };
    });
    // Konfigurasi trial terpisah penuh dari real. Pertama kali
    // (belum pernah disimpan) mulai dari salinan konfigurasi
    // real saat itu, sesudahnya berubah sendiri-sendiri.
    const [trialConfig, setTrialConfig] = useState(() => {
        const stored = loadJson(TRIAL_CONFIG_KEY, {});
        if (typeof stored.buyUsd === "number") {
            return { ...DEFAULT_CONFIG, ...stored };
        }
        const real = loadJson(CONFIG_KEY, {});
        const { buySol: _b, priorityFee: _f, tipSol: _t, maxDevBuySol: _d, minMcapSol: _n, maxMcapSol: _x, capSol: _c, ...rest } = real;
        return { ...DEFAULT_CONFIG, ...rest };
    });
    const [trialMode, setTrialMode] = useState(() => {
        try {
            return localStorage.getItem(MODE_KEY) === "trial";
        }
        catch {
            return false;
        }
    });
    // Konfigurasi aktif = punya mode yang sedang jalan. Semua
    // panel/field mengedit konfigurasi aktif ini saja.
    const config = trialMode ? trialConfig : realConfig;
    // Konfigurasi lama berbasis SOL dimigrasi ke USD sekali kurs
    // SOL/USD pertama terbaca, supaya nominal pengguna tidak berubah.
    const legacyConfigRef = useRef(null);
    if (legacyConfigRef.current === null) {
        const stored = loadJson(CONFIG_KEY, {});
        legacyConfigRef.current =
            typeof stored.buyUsd !== "number" && typeof stored.buySol === "number"
                ? stored
                : {};
    }
    const [rpc, setRpc] = useState(() => {
        try {
            return localStorage.getItem(RPC_KEY) ?? "";
        }
        catch {
            return "";
        }
    });
    const [rpcDraft, setRpcDraft] = useState(rpc);
    const [showRpc, setShowRpc] = useState(false);
    const [rpcDebug, setRpcDebug] = useState([]);
    // SNIPER per mode: Trial ON tetap ON saat lihat Real
    // (executor server melanjutkan trial), Real tidak pernah
    // ikut ON dari Trial dan mati saat pindah ke Trial
    // (uang asli tidak jalan tanpa terlihat).
    const [trialAuto, setTrialAuto] = useState(false);
    const [realAuto, setRealAuto] = useState(false);
    const autoSnipe = trialMode ? trialAuto : realAuto;
    const setAutoSnipe = (v) => { if (trialMode) setTrialAuto(v); else setRealAuto(v); };
    const [coins, setCoins] = useState([]);
    const [solUsd, setSolUsd] = useState(0);
    const [holdings, setHoldings] = useState([]);
    const [realHistory, setRealHistory] = useState([]);
    const [trialHistory, setTrialHistory] = useState([]);
    const trialHistoryRef = useRef([]);
    const [showRealHistory, setShowRealHistory] = useState(false);
    const realHistoryRef = useRef([]);
    const [log, setLog] = useState([]);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [busy, setBusy] = useState("");
    const [balance, setBalance] = useState(null);
    const [importText, setImportText] = useState("");
    const [pin, setPin] = useState("");
    const [unlockPin, setUnlockPin] = useState("");
    // Dialog konfirmasi pop-up (Ya/Tidak), bukan teks berubah
    // di dalam tombolnya: semua aksi yang butuh konfirmasi
    // (reset trial, hapus wallet, kirim SOL/token) membuka
    // pop-up ini.
    const [confirmDialog, setConfirmDialog] = useState(null);
    const [showConfig, setShowConfig] = useState(false);
    const configBaselineRef = useRef(null);
    const [configSavedNote, setConfigSavedNote] = useState("");
    const [showScoreInfo, setShowScoreInfo] = useState(false);
    const [showV3Info, setShowV3Info] = useState(false);
    // Draft seekbar V3 selama digeser; commit saat dilepas
    // supaya mirror server tidak dibanjiri tiap persen.
    const [v3Draft, setV3Draft] = useState(null);
    const [openScoreMint, setOpenScoreMint] = useState("");
    const [importCacheDialog, setImportCacheDialog] = useState(null);
    const [pendingMayhemPattern, setPendingMayhemPattern] = useState(null);
    const [patternGroupMode, setPatternGroupMode] = useState("biasa");
    const [showPatternQuick, setShowPatternQuick] = useState(false);
    const [cacheNote, setCacheNote] = useState("");
    const importCacheInputRef = useRef(null);
    // Isi Konfigurasi dibagi dropdown per kelompok fungsi
    // (Wallet+RPC, Beli & Fee, Jalur Cepat, Filter, Dev,
    // Batas, Auto Sell): membuka Konfigurasi hanya menampilkan
    // judul kelompoknya, satu kelompok terbuka dalam satu
    // waktu — tidak bablas semua field sekaligus.
    const [openConfigGroup, setOpenConfigGroup] = useState(null);
    // History order tidak ditampilkan semua di layar utama:
    // tersimpan saja, dibuka lewat tombol History bila mau lihat.
    const [showHistory, setShowHistory] = useState(false);
    // Panel Pola Harga (pengumpulan Tier 0/1/2): dropdown
    // tertutup default, data awet kunci sendiri.
    const [showPattern, setShowPattern] = useState(false);
    const [showLab, setShowLab] = useState(false);
    const [labExperiments, setLabExperiments] = useState([]);
    const [labPrompt, setLabPrompt] = useState("");
    const [labBusy, setLabBusy] = useState(false);
    const [labWsTest, setLabWsTest] = useState(null);
    const [labWsTesting, setLabWsTesting] = useState(false);
    useEffect(() => {
        const run = () => {
            const url = localStorage.getItem("sf-sync-url") ?? ""; const token = localStorage.getItem("sf-sync-token") ?? "";
            if (!url || token.length < 8) return;
            void api.syncAuto({ url, token }).then((r) => { if (r?.ok) addLog(`🔄 Auto sinkron: ${r.detail}`); }).catch(() => {});
        };
        const t = setTimeout(run, 4000);
        const iv = setInterval(run, 60000);
        return () => { clearTimeout(t); clearInterval(iv); };
    }, []);
    const testLabWs = async () => {
        if (labWsTesting) return;
        setLabWsTesting(true);
        setLabWsTest(null);
        try {
            // Tes dari browser HP persis pola sniper lama
            // (testRpcWss): WSS server ruangan gagal TLS ke
            // Helius, jalur yang dipakai Lab adalah browser.
            const httpsUrl = validRpc(rpc);
            if (!httpsUrl) throw new Error("RPC belum tersimpan di app");
            // Relay server yang sudah berfungsi di app ini
            // (rpcRelay): WSS langsung diblokir ruangan, harga
            // Lab lewat relay HTTPS server tiap 250ms.
            const r = await rpcViaServer(httpsUrl, "getHealth", []);
            setLabWsTest({ ok: true, detail: `relay server→${rpcHost(httpsUrl)} nyambung, WSS Helius jalan langsung dari browser di Vercel`, ms: r.ms });
            addLog(`📡 Test relay Helius: ✅ relay server→${rpcHost(httpsUrl)} nyambung ${r.ms}ms`);
        } catch (e) {
            setLabWsTest({ ok: false, detail: errText(e), ms: 0 });
            addLog(`📡 Test relay Helius: 🔴 gagal — ${errText(e)}`);
        } finally {
            setLabWsTesting(false);
        }
    };
    const [labForm, setLabForm] = useState({ sampleSize: "1000", entryDelaySec: "0", holdSec: "5", tpPct: "0", slPct: "0", minBuyers30: "0", maxDevBuySol: "0", maxTopSharePct: "0", mayhem: "any", requireNetIn: false, noDevSell: false });
    const [aiChat, setAiChat] = useState([]);
    const [aiDraft, setAiDraft] = useState("");
    const [aiBusy, setAiBusy] = useState(false);
    const [patternData, setPatternData] = useState(() => emptyPatternData());
    const [patternSummary, setPatternSummary] = useState(null);
    const patternSummaryAtRef = useRef(0);
    const fetchPatternSummary = () => {
        patternSummaryAtRef.current = Date.now();
        void api.patternSummary({}).then((r) => {
            if (!r?.ok || !r.summaryJson) return;
            try {
                const summary = JSON.parse(r.summaryJson);
                setPatternSummary(summary);
                // Data pola baru dibackup + dihapus di server:
                // bersihkan salinan lokal + pola terpilih,
                // supaya data lama tidak hidup lagi dari HP.
                if ((Number(summary?.resetAt) || 0) > (Number(patternDataRef.current?.resetAt) || 0)) {
                    const settings = patternDataRef.current?.settings;
                    patternDataRef.current = { ...emptyPatternData(), settings, resetAt: Number(summary.resetAt) };
                    patternSeenRef.current = new Set();
                    patternTapeStartedRef.current = new Set();
                    patternDirtyRef.current = true;
                    trialHistoryRef.current = [];
                    setTrialHistory([]);
                    realHistoryRef.current = [];
                    setRealHistory([]);
                    void persistLocal(TRIAL_HISTORY_KEY, "[]");
                    void persistLocal(REAL_HISTORY_KEY, "[]");
                    for (const [cfgRef, setter, key] of [
                        [trialConfigRef, setTrialConfig, TRIAL_CONFIG_KEY],
                        [realConfigRef, setRealConfig, CONFIG_KEY],
                    ]) {
                        if (patternFiltersOf(cfgRef.current).length) {
                            const next = { ...cfgRef.current, patternFilters: "", patternFilterKey: "",
                                patternFilterName: "", patternFilterFeatures: "", skipMayhem: true };
                            setter(next);
                            void persistLocal(key, JSON.stringify(next));
                        }
                    }
                }
                // Dinamis: pola terpilih ikut data terbaru —
                // exit (hold rata-rata durasi profit semua
                // token) + status Trust diperbarui dari
                // ringkasan server, Trial/Real terpisah,
                // pola yang dimatikan tidak dihidupkan lagi.
                const groups = Array.isArray(summary?.groups) ? summary.groups : [];
                if (!groups.length) return;
                const byKey = new Map(groups.map((g) => [g.key, g]));
                const syncCfg = (cfg) => {
                    const selected = patternFiltersOf(cfg);
                    if (!selected.length || cfg.activeTemplate) return null;
                    let changed = false;
                    const next = selected.map((entry) => {
                        const g = byKey.get(entry.key);
                        if (!g?.exit) return entry;
                        const updated = { ...entry, name: g.name, mayhem: g.mayhem === true,
                            trust: g.trust === true, trustScore: g.trustScore ?? null, features: g.features,
                            exit: { tpPct: g.exit.tpPct, slPct: g.exit.slPct, holdSec: g.exit.holdSec,
                                profitDurationAvgSec: g.exit.profitDurationAvgSec ?? null,
                                profitDurationN: g.exit.profitDurationN ?? 0 } };
                        if (JSON.stringify(updated) !== JSON.stringify(entry)) changed = true;
                        return updated;
                    });
                    if (!changed) return null;
                    const first = next[0] ?? null;
                    return { ...cfg, patternFilters: JSON.stringify(next),
                        patternFilterKey: first?.key ?? "", patternFilterName: first?.name ?? "",
                        patternFilterFeatures: first ? JSON.stringify(first.features) : "",
                        skipMayhem: !next.some((entry) => entry.mayhem) };
                };
                const nextTrial = syncCfg(trialConfigRef.current);
                if (nextTrial) { setTrialConfig(nextTrial); void persistLocal(TRIAL_CONFIG_KEY, JSON.stringify(nextTrial)); }
                const nextReal = syncCfg(realConfigRef.current);
                if (nextReal) { setRealConfig(nextReal); void persistLocal(CONFIG_KEY, JSON.stringify(nextReal)); }
            } catch { /* ringkasan rusak: pakai lokal */ }
        }).catch(() => { /* server belum siap */ });
    };
    const [patternLive, setPatternLive] = useState({ active: 0, scanOn: true });
    const [showLog, setShowLog] = useState(false);
    const [showTrialPositions, setShowTrialPositions] = useState(true);
    const [showRealPositions, setShowRealPositions] = useState(true);
    const [unlockError, setUnlockError] = useState("");
    const [streams, setStreams] = useState({
        pumpportal: "off",
        server: "off",
    });
    const [lastDetect, setLastDetect] = useState(null);
    // Alasan skip terakhir tampil di kolom notif panel auto
    // (log lengkap tetap di History tertutup): tanpa ini
    // "tidak ada yang terjaring" tidak kelihatan sebabnya.
    const [lastSkip, setLastSkip] = useState("");
    // Kolom notif: notif yang sedang terjadi (deteksi, skip,
    // peringatan setting) tampil melebar full-width, tiap
    // baris bisa dihilangkan lewat ✕. Peringatan setting yang
    // dihilangkan tersimpan awet (kunci mode+teks) — muncul
    // lagi hanya bila settingnya berubah jadi teks lain.
    // Baris deteksi/skip yang dihilangkan sembunyi sampai
    // auto di-toggle atau mode diganti, supaya tidak langsung
    // balik detik berikutnya oleh koin baru.
    const [dismissedWarnings, setDismissedWarnings] = useState(() => loadJson(NOTIF_DISMISS_KEY, []));
    const [hiddenNotifKinds, setHiddenNotifKinds] = useState([]);
    const [spent, setSpent] = useState(0);
    const [trialSpent, setTrialSpent] = useState(0);
    // Mode trial: akun virtual + konfirmasi reset dua langkah.
    const [trial, setTrial] = useState(() => loadJson(TRIAL_KEY, null));
    // Editor saldo virtual trial: ikon edit di dekat saldo
    // membuka panel edit kas sekarang, kartu tetap bersih
    // saat tertutup.
    const [balanceEdit, setBalanceEdit] = useState(false);
    const [balanceDraft, setBalanceDraft] = useState("");
    const [balanceBusy, setBalanceBusy] = useState(false);
    const [balanceError, setBalanceError] = useState("");
    // Search buy lewat input CA di atas feed: tombol search
    // membuka input, hasil cari tampil sebagai kartu koin
    // dengan tombol buy yang sama seperti feed.
    const [showCaSearch, setShowCaSearch] = useState(false);
    const [caInput, setCaInput] = useState("");
    const [caBusy, setCaBusy] = useState(false);
    const [caError, setCaError] = useState("");
    const [caResult, setCaResult] = useState(null);
    // Panel dompet di atas: saldo + token asli + Send/Sell.
    const [walletTokens, setWalletTokens] = useState([]);
    const [walletNote, setWalletNote] = useState("");
    const [walletLoading, setWalletLoading] = useState(false);
    const [sendSolOpen, setSendSolOpen] = useState(false);
    const [sendSolForm, setSendSolForm] = useState({ to: "", amount: "", confirm: false });
    const [tokenPanel, setTokenPanel] = useState(null);
    const [tokenSendForm, setTokenSendForm] = useState({ to: "", amount: "", confirm: false });
    const priceCacheRef = useRef(new Map());
    // Refresh dompet yang sedang jalan + antrean refresh paksa
    // (sesudah buy/sell/send): tidak ada dua baca dompet
    // bersamaan yang saling menimpa hasil visualnya.
    const walletRefreshRef = useRef(null);
    const walletRefreshQueuedRef = useRef(false);
    // Retry terjadwal bila baca token gagal/kena limit: daftar
    // token diisi ulang otomatis beberapa detik kemudian, bukan
    // menunggu refresh berkala 20 detik.
    const walletRetryRef = useRef({
        count: 0,
        timer: null,
    });
    const stateRef = useRef({ autoSnipe, config, realConfig, trialConfig, trialMode, keypair, rpc, holdings, solUsd, coins, trial });
    stateRef.current = { autoSnipe, config, realConfig, trialConfig, trialMode, keypair, rpc, holdings, solUsd, coins, trial };
    const realConfigRef = useRef(realConfig);
    realConfigRef.current = realConfig;
    const trialConfigRef = useRef(trialConfig);
    trialConfigRef.current = trialConfig;
    const trialModeRef = useRef(trialMode);
    trialModeRef.current = trialMode;
    const trialRef = useRef(trial);
    trialRef.current = trial;
    // Terpakai sesi trial (cap sesi yang sama seperti asli,
    // reset tiap auto snipe dinyalakan).
    const trialSpentRef = useRef(0);
    const trialSellingRef = useRef(new Set());
    const trialSellFailAtRef = useRef(new Map());
    const trialPriceRenderAtRef = useRef(new Map());
    const trialSellRef = useRef(null);
    const snipedRef = useRef(new Set(loadJson(SNIPED_KEY, [])));
    // Cache verdict riwayat dev (awet di server Space, dipulihkan
    // saat app dibuka): keputusan skip dev rug dibaca sinkron
    // dari sini, cek background mengisi/menyegarkan tanpa pernah
    // menahan buy — kecepatan snipe tidak berkurang.
    const devRugCacheRef = useRef(new Map());
    const devRugInFlightRef = useRef(new Map());
    const devRugPersistAtRef = useRef(0);
    // Dev winner harus ikut sejak detik pertama koin launching
    // di feed: bila verdict winner baru ketahuan sesaat sesudah
    // koin tampil (cek background selesai) dan koinnya tadi
    // ter-skip (mis. cooldown), buy langsung dipicu saat itu
    // juga selama umur koin masih detik-detik pertama.
    // Callback diisi sesudah buyCoin/passesFilter terdefinisi.
    const winnerBuyRef = useRef(null);
    const winnerTriedRef = useRef(new Set());
    const seenRef = useRef(new Set());
    const tipAccountsRef = useRef(loadJson(TIP_KEY, []));
    // Cache blockhash segar untuk template lokal: hot path buy
    // nol RPC baca. Disegarkan background tiap 10 detik.
    const blockhashCacheRef = useRef({ value: "", at: 0 });
    // Cache sinyal rug per mint (top holder/likuiditas/dev sell),
    // dicek background sejak koin tampil, verdict sinkron.
    const rugSignalsRef = useRef(new Map());
    const rugInFlightRef = useRef(new Set());
    const socialsRef = useRef(new Map());
    const socialInFlightRef = useRef(new Map());
    const swarmRef = useRef(new Map());
    // Jalur cepat Dikroyok Sniper: event trade PumpPortal
    // langsung (subscribeTokenTrade) tanpa polling RPC.
    // mint -> {creator, detectedAt, buyers:Set, solIn,
    // buyCount, sellCount, sigs:Set, metAt}
    const fastSwarmRef = useRef(new Map());
    // Kolektor pola harga: data mutable di ref (event stream
    // tidak boleh menunggu render), state hanya cermin UI yang
    // disinkron berkala. Tape aktif + langganan trade terpisah
    // dari posisi/wallet; reset trial/hapus wallet tidak
    // menyentuhnya.
    const patternDataRef = useRef(emptyPatternData());
    const patternTapesRef = useRef(new Map());
    const patternSubsRef = useRef(new Map());
    const patternSeenRef = useRef(new Set());
    const patternTapeStartedRef = useRef(new Set());
    const patternSigRef = useRef(new Set());
    const patternHookRef = useRef(null);
    const patternDirtyRef = useRef(false);
    const patternPersistAtRef = useRef(0);
    const patternSyncAtRef = useRef(0);
    const patternSocketRef = useRef({ open: 0, gapStart: 0, everOpen: false });
    const patternPullAtRef = useRef(0);
    const heliusAutoAtRef = useRef(0);
    const heliusAutoBusyRef = useRef(false);
    const patternServerRawFpRef = useRef("");
    const showPatternRef = useRef(false);
    const swarmInFlightRef = useRef(new Map());
    const symbolSeenRef = useRef(new Map());
    const checksRetryRef = useRef(null);
    const checksTriedRef = useRef(new Set());
    const spentRef = useRef(0);
    const lastBuyAtRef = useRef(0);
    const buyingRef = useRef(false);
    const addLog = useCallback((line) => {
        const time = new Date().toLocaleTimeString("id-ID", { hour12: false });
        setLog((prev) => [`${time} ${line}`, ...prev].slice(0, 60));
    }, []);
    // Alasan buy tidak jalan tampil di kolom notif, bukan cuma
    // History tertutup: tombol hijau diketuk tapi tidak terbeli
    // tanpa keterangan apa pun (keluhan 2026-12-28) tidak boleh
    // terulang — busy/gate/preview gagal semua lewat sini.
    const notifySkip = useCallback((line) => {
        setLastSkip(line.length > 110 ? `${line.slice(0, 110)}…` : line);
        setHiddenNotifKinds((prev) => prev.filter((k) => k !== "skip"));
    }, []);
    // Simpan awet: mirror lokal (cache) + browser ini.
    // Server yang menentukan awet/tidak, karena penyimpanan
    // lokal browser di browser ini dibersihkan antar buka app
    // di HP pengguna. Wallet yang dikirim hanya ciphertext
    // terenkripsi PIN.
    const persistLocal = useCallback(async (key, value) => {
        storeTouchedRef.current.add(key);
        // Data pola bisa megabita: mirror localStorage/IndexedDB
        // sinkron memblokir HP; server ruangan sumber awetnya.
        if (key !== PATTERN_KEY) void mirrorLocal(key, value);
        try {
            const r = await api.saveLocalStore({ key, value: value ?? "" });
            if (r.ok) {
                setStoreStatus("tersimpan awet di browser ini ✓");
                return true;
            }
            setStoreStatus(`gagal simpan ke server: ${r.error}`);
            addLog(`⚠️ Gagal simpan awet ke server Space: ${r.error}`);
            return false;
        }
        catch (e) {
            setStoreStatus(`gagal simpan ke server: ${errText(e)}`);
            addLog(`⚠️ Gagal simpan awet ke server Space: ${errText(e)}`);
            return false;
        }
    }, [addLog]);
    // Hilangkan peringatan setting dari kolom notif secara
    // awet: kunci mode+teks, jadi peringatan yang sama tidak
    // balik lagi antar buka app; setting berubah = teks baru
    // = peringatan baru tampil lagi.
    const dismissWarning = useCallback((warningKey) => {
        setDismissedWarnings((prev) => {
            if (prev.includes(warningKey))
                return prev;
            const next = [...prev, warningKey].slice(-50);
            void persistLocal(NOTIF_DISMISS_KEY, JSON.stringify(next));
            return next;
        });
    }, [persistLocal]);
    // --- Kolektor pola harga Tier 0/1/2 (hemat kuota) ---
    // Tier 0: semua create PumpPortal dicatat (gratis).
    // Tier 1: tape trade sampel deterministik hash mint.
    // Tier 2: tape kandidat lolos filter murah dari create.
    // Trade TIDAK di-subscribe untuk semua token: hanya tape
    // pola + Dikroyok Sniper bila filter itu aktif dan koin
    // lolos gerbang murah konfigurasi, semuanya di bawah cap
    // SOL/hari + maks tape bersamaan. Helius tidak dipakai di
    // jalur ini. Data terpisah dari wallet/trial.
    showPatternRef.current = showPattern;
    const patternSettingsNow = () => patternSettingsOf(patternDataRef.current);
    const patternDayRollover = () => {
        const data = patternDataRef.current;
        const today = patternDayKey();
        if (data.stats.day !== today) {
            data.stats.day = today;
            data.stats.createsToday = 0;
            data.stats.tradeEventsToday = 0;
            data.stats.tapesToday = 0;
            data.stats.labeledToday = 0;
            data.stats.heliusLimitAt = 0;
            data.stats.heliusLimitKind = "";
            data.stats.heliusLimitCredits = 0;
            data.stats.heliusPauseUntil = 0;
            data.stats.heliusLimitClearedAt = 0;
            patternDirtyRef.current = true;
        }
    };
    const patternBurnedSol = () => (patternDataRef.current.stats.tradeEventsToday / 10000) * PATTERN_TRADE_FEE_SOL_PER_10K;
    const patternCapHit = () => {
        const cap = patternEffectiveCapSol(patternSettingsNow());
        return cap > 0 && patternBurnedSol() >= cap;
    };
    const syncPatternUi = (force = false) => {
        const now = Date.now();
        // Panel tertutup: sinkron jarang saja (angka tombol),
        // jangan rerender seluruh app tiap 3 dtk. Array
        // creates/tapes tidak disalin (ribuan item) — panel
        // membaca ref yang sama, statistiknya ter-cache.
        if (!force && now - patternSyncAtRef.current < (showPatternRef.current ? 3000 : 15000)) return;
        patternSyncAtRef.current = now;
        const data = patternDataRef.current;
        setPatternData({ ...data, stats: { ...data.stats }, settings: { ...data.settings } });
        setPatternLive({ active: patternTapesRef.current.size, scanOn: Boolean(stateRef.current.config.scanOn) });
    };
    // Tape aktif diserialkan ke data supaya kolektor server
    // 24 jam bisa melanjutkannya saat ruangan ditutup (dan
    // sebaliknya tape server dilanjutkan client saat dibuka).
    const serializeActiveTapes = () => [...patternTapesRef.current.values()].map((tape) => ({
        mint: tape.mint, sym: tape.sym, dev: tape.dev, at: tape.at, tier: tape.tier,
        mcap0Sol: tape.mcap0Sol, mcap0Usd: tape.mcap0Usd, devBuySol: tape.devBuySol,
        mayhem: tape.mayhem, socialCount: null, snaps: tape.snaps,
        buckets: [...tape.buckets.values()].sort((a, b) => a.t - b.t)
            .map((x) => ({ t: x.t, bs: x.bs, ss: x.ss, b: x.b, s: x.s, by: x.buyers?.size ?? x.by ?? 0, mc: x.mc })),
        f30: tape.f30, endReason: "", gapSuspect: tape.gapSuspect,
        source: tape.source || "client",
        lastMcapSol: tape.lastMcapSol, lastSnapAt: tape.lastTradeAt || tape.at,
        buys: tape.buys, sells: tape.sells, solIn: tape.solIn, solOut: tape.solOut,
        realSol0: tape.realSol0 ?? null,
        lastChangeAt: tape.lastChangeAt || tape.lastTradeAt || tape.at,
    }));
    const persistPattern = (force = false) => {
        const now = Date.now();
        if (!patternDirtyRef.current) return;
        if (!force && now - patternPersistAtRef.current < 90000) return;
        patternPersistAtRef.current = now;
        patternDirtyRef.current = false;
        // Aktif lokal kosong TIDAK menimpa tape aktif server.
        const localActive = serializeActiveTapes();
        if (localActive.length) {
            const known = new Map((patternDataRef.current.active ?? []).map((t) => [t.mint, t]));
            for (const t of localActive) known.set(t.mint, t);
            patternDataRef.current.active = [...known.values()];
        }
        // Gabung dengan tulisan kolektor server sebelum simpan:
        // client tidak boleh menimpa create/tape server.
        void (async () => {
            try {
                const server = await api.loadPatternData({ knownFp: patternServerRawFpRef.current }).catch(() => null);
                const raw = server?.ok && !server.unchanged ? server.value : "";
                if (raw) {
                    patternServerRawFpRef.current = server.fp || patternServerRawFpRef.current;
                    const merged = mergePatternData(patternDataRef.current, JSON.parse(raw));
                    merged.active = serializeActiveTapes().length
                        ? mergePatternData({ ...merged, active: serializeActiveTapes() }, merged).active
                        : merged.active;
                    patternDataRef.current = merged;
                    syncPatternUi(true);
                }
            } catch { /* gabung gagal: simpan lokal apa adanya */ }
            void persistLocal(PATTERN_KEY, JSON.stringify(patternDataRef.current));
        })();
    };
    const pullPatternNow = () => {
        patternPullAtRef.current = Date.now();
        void (async () => {
            try {
                const server = await api.loadPatternData({ knownFp: patternServerRawFpRef.current }).catch(() => null);
                const raw = server?.ok && !server.unchanged ? server.value : "";
                if (!raw) { syncPatternUi(true); return; }
                patternServerRawFpRef.current = server.fp || patternServerRawFpRef.current;
                patternDataRef.current = mergePatternData(patternDataRef.current, JSON.parse(raw));
                syncPatternUi(true);
            } catch { /* tarik berikutnya */ }
        })();
    };
    const patternSubscribe = (mint, ws, reason) => {
        let sub = patternSubsRef.current.get(mint);
        if (!sub) {
            sub = { ws, reasons: new Set(), timer: null };
            patternSubsRef.current.set(mint, sub);
            try { ws.send(JSON.stringify({ method: "subscribeTokenTrade", keys: [mint] })); } catch { /* socket mati, gap tercatat */ }
        }
        sub.reasons.add(reason);
        if (reason === "swarm" && !sub.timer) {
            sub.timer = setTimeout(() => patternUnsubscribe(mint, "swarm"), 12000);
        }
    };
    const patternUnsubscribe = (mint, reason) => {
        const sub = patternSubsRef.current.get(mint);
        if (!sub) return;
        sub.reasons.delete(reason);
        if (reason === "swarm" && sub.timer) { clearTimeout(sub.timer); sub.timer = null; }
        if (sub.reasons.size === 0) {
            patternSubsRef.current.delete(mint);
            try { sub.ws.send(JSON.stringify({ method: "unsubscribeTokenTrade", keys: [mint] })); } catch { /* socket mati */ }
        }
    };
    const capturePatternSnapshots = (tape, now) => {
        const ageSec = (now - tape.at) / 1000;
        for (const h of PATTERN_HORIZONS) {
            if (ageSec >= h && !tape.snaps[h]) {
                tape.snaps[h] = {
                    mc: patRound(tape.lastMcapSol, 3),
                    roiPct: tape.mcap0Sol > 0 ? patRound((tape.lastMcapSol / tape.mcap0Sol - 1) * 100, 1) : 0,
                    buys: tape.buys, sells: tape.sells, buyers: tape.buyers.size,
                    solIn: patRound(tape.solIn), solOut: patRound(tape.solOut),
                };
            }
        }
        if (ageSec >= 30 && !tape.f30) {
            let top = 0;
            for (const v of tape.buyers.values()) top = Math.max(top, v);
            tape.f30 = {
                buyers: tape.buyers.size,
                solIn: patRound(tape.solIn), solOut: patRound(tape.solOut),
                topSharePct: tape.solIn > 0 ? patRound((top / tape.solIn) * 100, 1) : null,
                devSell: tape.devSellAt > 0 && tape.devSellAt - tape.at <= 30000,
            };
        }
    };
    const finalizePatternTape = (mint, reason, store = true) => {
        const tape = patternTapesRef.current.get(mint);
        if (!tape) return;
        patternTapesRef.current.delete(mint);
        patternUnsubscribe(mint, "pola");
        if (!store) return;
        const now = Date.now();
        capturePatternSnapshots(tape, now);
        const socials = socialsRef.current.get(mint);
        const stored = sanitizePatternTape({
            mint: tape.mint, sym: tape.sym, dev: tape.dev, at: tape.at, tier: tape.tier,
            mcap0Sol: tape.mcap0Sol, mcap0Usd: tape.mcap0Usd, devBuySol: tape.devBuySol,
            mayhem: tape.mayhem,
            socialCount: socials?.checked ? [socials.twitter, socials.telegram, socials.website].filter(Boolean).length : null,
            snaps: tape.snaps,
            buckets: [...tape.buckets.values()].sort((a, b) => a.t - b.t)
                .map((x) => ({ t: x.t, bs: x.bs, ss: x.ss, b: x.b, s: x.s, by: x.buyers.size, mc: x.mc })),
            f30: tape.f30, endReason: reason, gapSuspect: tape.gapSuspect, source: tape.source || "client",
        });
        if (stored) {
            const data = patternDataRef.current;
            data.tapes = [...data.tapes.filter((t) => !(t.mint === stored.mint && t.at === stored.at)), stored].slice(-PATTERN_MAX_TAPES);
            patternDayRollover();
            data.stats.totalTapes += 1;
            data.stats.tapesToday = (data.stats.tapesToday || 0) + 1;
            if (typeof stored.roiNetPct === "number") data.stats.labeledToday = (data.stats.labeledToday || 0) + 1;
            patternDirtyRef.current = true;
        }
        syncPatternUi(true);
        persistPattern(true);
    };
    const stopAllPatternTapes = (reason, store = true) => {
        for (const mint of [...patternTapesRef.current.keys()]) finalizePatternTape(mint, reason, store);
    };
    // Filter murah kandidat: hanya dari field event create,
    // sebelum subscribe trade (di sinilah kuota dihemat).
    const patternCheapCandidate = (d, mayhem) => {
        // Corong lebar: kandidat tidak lagi diikat filter
        // trading aktif (bias + sempit); hanya gerbang murah
        // dari event create. Mayhem disertakan (scalping
        // pendek), ditandai strip kuning di pola.
        const devBuySol = devBuyFromCreateEvent(d) ?? 0;
        const mcapSol = Number(d.marketCapSol) || 0;
        if (devBuySol > 5) return false;
        if (!(mcapSol >= 8 && mcapSol <= 600)) return false;
        return true;
    };
    const patternOnCreate = (d, ws, mayhem) => {
        const mint = typeof d.mint === "string" ? d.mint : "";
        if (!mint) return { swarm: false };
        // Create bisa sudah tercatat duluan lewat deteksi
        // server (PumpPortal WSS di HP bisa terblokir): jangan
        // hitung dobel, tapi tape/swarm tetap boleh mulai dari
        // event PumpPortal ini selama belum pernah jalan.
        const alreadyRecorded = patternSeenRef.current.has(mint);
        if (alreadyRecorded && patternSubsRef.current.has(mint)) return { swarm: false };
        patternSeenRef.current.add(mint);
        if (patternSeenRef.current.size > 9000) patternSeenRef.current = new Set([...patternSeenRef.current].slice(-7000));
        const now = Date.now();
        const settings = patternSettingsNow();
        const cfg = effectiveFilterCfg(stateRef.current.config);
        const devBuySol = devBuyFromCreateEvent(d) ?? 0;
        const mcapSol = Number(d.marketCapSol) || 0;
        const rate = stateRef.current.solUsd;
        // Gerbang murah Dikroyok Sniper: subscribe trade hanya
        // bila filter swarm aktif + koin lolos gerbang config.
        let wantSwarm = Boolean(cfg.filtersOn && (cfg.requireSwarm || patternFiltersOf(cfg).some((entry) => entry.trust)));
        if (wantSwarm && cfg.skipMayhem && mayhem === true) wantSwarm = false;
        if (wantSwarm && cfg.filtersOn && rate > 0) {
            const mcapUsd = mcapSol * rate;
            if (cfg.minMcapUsd > 0 && mcapSol > 0 && mcapUsd < cfg.minMcapUsd) wantSwarm = false;
            if (cfg.maxMcapUsd > 0 && mcapUsd > cfg.maxMcapUsd) wantSwarm = false;
            if (cfg.maxDevBuyUsd > 0 && devBuySol * rate > cfg.maxDevBuyUsd) wantSwarm = false;
        }
        if (!settings.on) {
            if (wantSwarm && !patternCapHit()) patternSubscribe(mint, ws, "swarm");
            else wantSwarm = false;
            return { swarm: wantSwarm };
        }
        patternDayRollover();
        const data = patternDataRef.current;
        const sample = patternIsSample(mint, settings.sampleEvery);
        const candidate = patternCheapCandidate(d, mayhem);
        const tier = sample && candidate ? "sampel+kandidat" : sample ? "sampel" : candidate ? "kandidat" : settings.mode === "penuh" ? "penuh" : "create";
        if (!alreadyRecorded) {
            data.stats.totalCreates += 1;
            data.stats.createsToday += 1;
            data.creates = [...data.creates, {
                m: mint, s: typeof d.symbol === "string" && d.symbol ? d.symbol : "?",
                d: typeof d.traderPublicKey === "string" ? d.traderPublicKey : "",
                at: now, mc: patRound(mcapSol, 3), db: patRound(devBuySol), mh: mayhem, tier,
            }].slice(-PATTERN_MAX_CREATES);
        } else {
            // Lengkapi catatan server dengan field PumpPortal.
            const rec = data.creates.find((c) => c.m === mint);
            if (rec) { rec.tier = tier; if (mcapSol > 0) rec.mc = patRound(mcapSol, 3); if (devBuySol > 0) rec.db = patRound(devBuySol); if (mayhem != null) rec.mh = mayhem; }
        }
        data.stats.lastCreateAt = now;
        data.stats.lastEventAt = now;
        patternDirtyRef.current = true;
        let startTape = (settings.mode === "penuh" ? true : sample || candidate) && !patternTapeStartedRef.current.has(mint);
        if (startTape && patternCapHit()) {
            startTape = false;
            data.stats.droppedCap += 1;
        } else if (startTape && patternTapesRef.current.size >= settings.maxTape) {
            startTape = false;
            data.stats.droppedFull += 1;
        }
        if (startTape) {
            patternTapeStartedRef.current.add(mint);
            if (patternTapeStartedRef.current.size > 9000) patternTapeStartedRef.current = new Set([...patternTapeStartedRef.current].slice(-7000));
            patternTapesRef.current.set(mint, {
                mint, sym: typeof d.symbol === "string" && d.symbol ? d.symbol : "?",
                dev: typeof d.traderPublicKey === "string" ? d.traderPublicKey : "",
                at: now, tier, mcap0Sol: mcapSol, mcap0Usd: rate > 0 ? mcapSol * rate : 0,
                devBuySol, mayhem, lastMcapSol: mcapSol, lastTradeAt: now, lastChangeAt: now, firstTradeAt: 0,
                buys: 0, sells: 0, solIn: 0, solOut: 0, buyers: new Map(),
                devSellAt: 0, buckets: new Map(), snaps: {}, f30: null, gapSuspect: false,
            });
            patternSubscribe(mint, ws, "pola");
            if (mayhem == null) {
                void api.checkMayhem({ mint, rpcUrl: "https://api.mainnet-beta.solana.com" })
                    .then((r) => {
                        const tape = patternTapesRef.current.get(mint);
                        if (!tape) return;
                        if (r.mayhem === true || r.mayhem === false) tape.mayhem = r.mayhem;
                    })
                    .catch(() => { /* status tetap ?, tape lanjut */ });
            }
        }
        if (wantSwarm && patternCapHit()) wantSwarm = false;
        if (wantSwarm) patternSubscribe(mint, ws, "swarm");
        if (showPatternRef.current) syncPatternUi();
        return { swarm: wantSwarm };
    };
    const patternOnTrade = (d) => {
        const mint = typeof d.mint === "string" ? d.mint : "";
        if (!mint) return;
        const sig = typeof d.signature === "string" ? d.signature : "";
        if (sig) {
            if (patternSigRef.current.has(sig)) return;
            patternSigRef.current.add(sig);
            if (patternSigRef.current.size > 8000) patternSigRef.current = new Set([...patternSigRef.current].slice(-6000));
        }
        const now = Date.now();
        const data = patternDataRef.current;
        data.stats.lastEventAt = now;
        // Meter kuota: hanya trade yang benar-benar di-stream
        // ke langganan kita (tape pola / swarm), dedupe dua
        // socket lewat signature di atas.
        if (patternSubsRef.current.has(mint)) {
            patternDayRollover();
            data.stats.tradeEventsToday += 1;
            patternDirtyRef.current = true;
        }
        const tape = patternTapesRef.current.get(mint);
        if (!tape) return;
        const ageSec = (now - tape.at) / 1000;
        if (ageSec > PATTERN_MAX_SEC + 30) return;
        const mcapSol = Number(d.marketCapSol) || tape.lastMcapSol;
        const sol = Number(d.solAmount) || 0;
        const trader = typeof d.traderPublicKey === "string" ? d.traderPublicKey : "";
        if (!tape.firstTradeAt) {
            tape.firstTradeAt = now;
            data.stats.firstTradeMsTotal += Math.max(0, now - tape.at);
            data.stats.firstTradeCount += 1;
        }
        tape.lastMcapSol = mcapSol;
        tape.lastTradeAt = now;
        tape.lastChangeAt = now;
        const width = ageSec < 30 ? 1 : 5;
        const bucketT = Math.floor(ageSec / width) * width;
        let bucket = tape.buckets.get(bucketT);
        if (!bucket) {
            bucket = { t: bucketT, bs: 0, ss: 0, b: 0, s: 0, buyers: new Set(), mc: mcapSol };
            tape.buckets.set(bucketT, bucket);
        }
        bucket.mc = mcapSol;
        if (d.txType === "sell") {
            tape.sells += 1; tape.solOut += sol;
            bucket.s += 1; bucket.ss = patRound(bucket.ss + sol);
            if (trader && trader === tape.dev && !tape.devSellAt) tape.devSellAt = now;
        } else {
            tape.buys += 1; tape.solIn += sol;
            bucket.b += 1; bucket.bs = patRound(bucket.bs + sol);
            if (trader && trader !== tape.dev) {
                tape.buyers.set(trader, (tape.buyers.get(trader) || 0) + sol);
                bucket.buyers.add(trader);
            }
        }
        patternDirtyRef.current = true;
    };
    const patternSocketUp = (ws) => {
        const st = patternSocketRef.current;
        st.open += 1;
        st.everOpen = true;
        if (st.gapStart) {
            const gapMs = Date.now() - st.gapStart;
            st.gapStart = 0;
            if (gapMs > 500) {
                patternDataRef.current.stats.gapCount += 1;
                patternDataRef.current.stats.gapMs += gapMs;
                patternDirtyRef.current = true;
                addLog(`📊 Stream pola sempat gap ${(gapMs / 1000).toFixed(1).replace(".", ",")} dtk — tape aktif ditandai gap, denominator hari ini tidak utuh.`);
            }
        }
        patternDataRef.current.stats.lastEventAt = Date.now();
        if (ws) {
            for (const mint of patternTapesRef.current.keys()) patternSubscribe(mint, ws, "pola");
        }
    };
    const patternSocketDown = () => {
        const st = patternSocketRef.current;
        st.open = Math.max(0, st.open - 1);
        if (st.open === 0 && st.everOpen && stateRef.current.config.scanOn && patternSettingsNow().on) {
            st.gapStart = Date.now();
            for (const tape of patternTapesRef.current.values()) tape.gapSuspect = true;
        }
    };
    const updatePatternSettings = (patch) => {
        const data = patternDataRef.current;
        data.settings = patternSettingsOf({ settings: { ...data.settings, ...patch } });
        if (!data.settings.on) stopAllPatternTapes("pengumpulan dimatikan");
        syncPatternUi(true);
        void api.patternSettingsSave({ settingsJson: JSON.stringify(data.settings) })
            .then(() => fetchPatternSummary()).catch(() => { /* setting lokal tetap dipakai sesi ini */ });
        addLog(`📊 Pengumpulan pola ${data.settings.on ? "ON" : "OFF"} · server 24 jam ${data.settings.serverOn ? "ON" : "OFF"} · mode ${data.settings.mode === "penuh" ? "PENUH (tape semua koin)" : "HEMAT (sampel+kandidat)"} · sampel 1/${data.settings.sampleEvery} · cap ${patternEffectiveCapSol(data.settings) > 0 ? `${patternEffectiveCapSol(data.settings)} SOL/hari berhenti otomatis` : "tanpa cap"} · maks ${data.settings.maxTape} tape · kredit Helius server maks ${data.settings.serverCreditCapPerDay.toLocaleString("id-ID")}/hari. Data lama tetap tersimpan.`);
    };
    // Tombol Coba lagi + reload otomatis saat Helius limit:
    // server mengetes Helius sekali sekarang juga; bisa =
    // limit dibersihkan, masih 429 = jeda 10 detik lalu
    // dicoba lagi otomatis. Cap harian tidak bisa ditembus.
    const refreshHeliusLimit = async (silent = false) => {
        try {
            const r = await api.heliusLimitRefresh({});
            const data = patternDataRef.current;
            if (r.ok) {
                data.stats.heliusLimitAt = 0;
                data.stats.heliusLimitKind = "";
                data.stats.heliusLimitCredits = 0;
                data.stats.heliusPauseUntil = 0;
                data.stats.heliusLimitClearedAt = Date.now();
                data.stats.serverCreditsToday = Math.max(data.stats.serverCreditsToday || 0, r.creditsToday || 0);
                addLog("🟢 Helius bisa lagi — limit dibersihkan, kolektor lanjut pakai Helius.");
            } else {
                if (r.limitAt > 0) {
                    data.stats.heliusLimitAt = r.limitAt;
                    data.stats.heliusLimitKind = r.kind || data.stats.heliusLimitKind;
                    data.stats.heliusPauseUntil = r.pauseUntil || data.stats.heliusPauseUntil;
                }
                if (!silent) addLog(`🔴 Helius masih limit: ${r.reason}`);
            }
            patternDirtyRef.current = true;
            syncPatternUi(true);
            persistPattern(true);
        } catch (e) {
            if (!silent) addLog(`🔴 Cek Helius gagal: ${errText(e)}`);
        }
    };
    const clearPatternData = async () => {
        // Backup dulu ke folder backup-pola/ di server,
        // baru hapus. Backup gagal = data tidak dihapus.
        let backup;
        try {
            backup = await api.patternDataBackupClear({ force: true });
        } catch (e) {
            addLog(`🗑️ Backup data pola gagal (${errText(e)}) — data TIDAK dihapus.`);
            return;
        }
        if (!backup?.ok) {
            addLog(`🗑️ Backup data pola gagal (${backup?.error || "tidak diketahui"}) — data TIDAK dihapus.`);
            return;
        }
        stopAllPatternTapes("data pola dihapus", false);
        for (const mint of [...patternSubsRef.current.keys()]) {
            patternUnsubscribe(mint, "pola");
            patternUnsubscribe(mint, "swarm");
        }
        const settings = patternSettingsNow();
        patternDataRef.current = { ...emptyPatternData(), settings, resetAt: backup.resetAt || Date.now() };
        patternSeenRef.current = new Set();
        patternTapeStartedRef.current = new Set();
        patternDirtyRef.current = true;
        trialHistoryRef.current = [];
        setTrialHistory([]);
        realHistoryRef.current = [];
        setRealHistory([]);
        syncPatternUi(true);
        persistPattern(true);
        fetchPatternSummary();
        addLog(`🗑️ Bersih-bersih selesai: semua dibackup dulu ke folder ${backup.backupKey} (${backup.tapes.toLocaleString("id-ID")} tape, ${backup.creates.toLocaleString("id-ID")} create, history trial ${backup.historyTrial} + real ${backup.historyReal}), lalu data pola/history/cache scan-create dihapus dan filter lama direset default — app ringan, koleksi mulai dari nol. Wallet, RPC, saldo trial, dan posisi terbuka tidak berubah.`);
    };
    const restorePatternData = (raw) => {
        if (!raw) return false;
        try {
            const parsed = JSON.parse(raw);
            const before = patternDataRef.current;
            // Gabung, bukan timpa: kolektor bisa sudah jalan
            // sebelum restore selesai, create sesi ini tidak hilang.
            patternDataRef.current = mergePatternData(before, parsed, before.stats.totalCreates === 0);
            for (const c of patternDataRef.current.creates) patternSeenRef.current.add(c.m);
            // Tape aktif dari server/sesi lalu dilanjutkan di
            // sini (subscribe ulang saat socket PumpPortal buka).
            for (const t of patternDataRef.current.active ?? []) {
                if (patternTapesRef.current.has(t.mint)) continue;
                if (Date.now() - t.at > 90000) continue;
                patternTapeStartedRef.current.add(t.mint);
                patternTapesRef.current.set(t.mint, {
                    mint: t.mint, sym: t.sym, dev: t.dev, at: t.at, tier: t.tier,
                    mcap0Sol: t.mcap0Sol, mcap0Usd: t.mcap0Usd, devBuySol: t.devBuySol,
                    mayhem: t.mayhem, lastMcapSol: t.lastMcapSol || t.mcap0Sol,
                    lastTradeAt: t.lastSnapAt || t.at, firstTradeAt: t.at,
                    buys: t.buys || 0, sells: t.sells || 0, solIn: t.solIn || 0, solOut: t.solOut || 0,
                    buyers: new Map(), devSellAt: 0,
                    buckets: new Map((t.buckets ?? []).map((x) => [x.t, { ...x, buyers: new Set() }])),
                    snaps: t.snaps ?? {}, f30: t.f30 ?? null, gapSuspect: Boolean(t.gapSuspect),
                    source: t.source === "server" ? "client+server" : (t.source || "client"),
                    realSol0: t.realSol0 ?? null, lastChangeAt: t.lastChangeAt || t.lastSnapAt || t.at,
                });
            }
            patternDirtyRef.current = true;
            syncPatternUi(true);
            return patternDataRef.current.stats.totalCreates > 0 || patternDataRef.current.tapes.length > 0;
        } catch { return false; }
    };
    // Create dari deteksi server (jalur cadangan saat
    // PumpPortal WSS terblokir di HP): denominator Tier 0
    // tetap tercatat walau panel tertutup. Tape tidak dimulai
    // dari sini (butuh stream trade PumpPortal); bila event
    // PumpPortal menyusul, tape/swarm mulai dari sana.
    const patternOnServerCoin = (coin) => {
        const mint = typeof coin?.mint === "string" ? coin.mint : "";
        if (!mint || patternSeenRef.current.has(mint)) return;
        const settings = patternSettingsNow();
        if (!settings.on) return;
        patternSeenRef.current.add(mint);
        if (patternSeenRef.current.size > 9000) patternSeenRef.current = new Set([...patternSeenRef.current].slice(-7000));
        patternDayRollover();
        const now = Date.now();
        const data = patternDataRef.current;
        const sample = patternIsSample(mint, settings.sampleEvery);
        const candidate = patternCheapCandidate({ solAmount: coin.devBuySol, marketCapSol: coin.mcapSol }, coin.mayhem ?? null);
        data.stats.totalCreates += 1;
        data.stats.createsToday += 1;
        data.stats.lastCreateAt = now;
        data.stats.lastEventAt = now;
        data.creates = [...data.creates, {
            m: mint, s: coin.symbol || "?", d: coin.dev || "",
            at: now, mc: patRound(coin.mcapSol, 3), db: patRound(coin.devBuySol),
            mh: coin.mayhem ?? null,
            tier: sample && candidate ? "sampel+kandidat" : sample ? "sampel" : candidate ? "kandidat" : settings.mode === "penuh" ? "penuh" : "create",
        }].slice(-PATTERN_MAX_CREATES);
        patternDirtyRef.current = true;
    };
    patternHookRef.current = {
        onCreate: patternOnCreate, onTrade: patternOnTrade,
        onServerCoin: patternOnServerCoin,
        socketUp: patternSocketUp, socketDown: patternSocketDown,
    };
    // Detak kolektor 1 dtk: snapshot horizon, finalisasi tape
    // selesai/mati, rem cap, sinkron UI + simpan awet berkala.
    useEffect(() => {
        const id = setInterval(() => {
            const now = Date.now();
            if (patternCapHit() && patternTapesRef.current.size > 0) {
                stopAllPatternTapes("cap kuota hari ini tercapai");
                addLog(`📊 Cap tape pola tercapai (${patternBurnedSol().toFixed(4)} SOL estimasi hari ini) — tape baru berhenti, create gratis tetap dicatat.`);
            }
            for (const [mint, tape] of [...patternTapesRef.current.entries()]) {
                capturePatternSnapshots(tape, now);
                const ageSec = (now - tape.at) / 1000;
                if (ageSec >= PATTERN_MAX_SEC) finalizePatternTape(mint, "horizon 60 dtk (1 menit)");
                else if (ageSec >= 40 && now - tape.lastTradeAt > 20000) finalizePatternTape(mint, "tidak ada trade 20 dtk");
            }
            if (showPatternRef.current || patternDirtyRef.current) syncPatternUi();
            persistPattern();
            // Reload otomatis Helius limit (429): jeda 10 detik,
            // tes lagi sendiri tanpa tombol selama app terbuka.
            // Kolektor server juga jeda 10 detik lalu lanjut
            // sendiri walau app tertutup. Cap harian tidak
            // dicoba ulang (menunggu reset).
            const heliusNow = heliusLimitOf(patternDataRef.current.stats, patternSettingsNow());
            if (heliusNow?.kind === "429" && !document.hidden && !heliusAutoBusyRef.current && now - heliusAutoAtRef.current >= 10_000) {
                heliusAutoAtRef.current = now;
                heliusAutoBusyRef.current = true;
                void refreshHeliusLimit(true).finally(() => { heliusAutoBusyRef.current = false; });
            }
            // Tarik tulisan kolektor server tiap menit supaya
            // status Helius limit/angka server tampil walau
            // client tidak sedang mengumpulkan.
            if (now - patternSummaryAtRef.current > 60000 && !document.hidden) fetchPatternSummary();
        }, 1000);
        const flush = () => { if (document.hidden) persistPattern(true); };
        document.addEventListener("visibilitychange", flush);
        return () => { clearInterval(id); document.removeEventListener("visibilitychange", flush); };
        // Fungsi kolektor membaca ref, aman dari closure basi.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // --- Filter dev pernah rug: cek background, keputusan cache ---
    // Verdict dibaca sinkron dari cache (nol jeda hot path). Cek
    // riwayat jalan background sejak koin tampil di feed; buy
    // tidak pernah menunggu cek yang belum selesai (soft gate di
    // execute hanya memakai verdict yang sudah siap sebelum
    // broadcast). Pengecualian dev winner (kriteria pengguna):
    // RATA-RATA mcap koin ciptaan dev >= ambang rata-rata,
    // ATAU ada koin ciptaannya berumur maksimal 1 hari yang
    // mcap-nya lebih dari ambang recent (default $10.000) —
    // tetap dibeli walau pernah rug, BERAPAPUN riwayat rug-nya.
    // Winner ikut sejak detik pertama koin
    // launching di feed: badge tampil di render pertama,
    // koinnya dipin di atas feed, bebas cooldown, dan verdict
    // yang baru ketahuan sesaat sesudah launching langsung
    // memicu buy (winnerBuyRef) selama umur masih muda.
    // Alasan winner dalam teks pendek (badge feed + log), null
    // bila bukan winner. Umur koin recent dicek ulang di sini
    // dari waktu lahirnya: cache lama tidak meloloskan koin
    // yang umurnya sudah lewat 1 hari.
    const winnerReason = useCallback((stats) => {
        if (!stats)
            return null;
        const cfg = stateRef.current.config;
        const parts = [];
        if (cfg.devWinnerAvgMcapUsd > 0 &&
            stats.priorCount > 0 &&
            stats.avgMcapUsd >= cfg.devWinnerAvgMcapUsd) {
            parts.push(`rata-rata mcap $${Math.round(stats.avgMcapUsd).toLocaleString("en-US")} dari ${stats.priorCount} koin ciptaan`);
        }
        const recentAgeMs = Date.now() - stats.recentBestCreatedAt;
        if (cfg.devWinnerRecentMcapUsd > 0 &&
            stats.recentBestCreatedAt > 0 &&
            recentAgeMs <= 24 * 60 * 60_000 &&
            recentAgeMs >= -5 * 60_000 &&
            stats.recentBestMcapUsd > cfg.devWinnerRecentMcapUsd) {
            const ageH = Math.max(0, recentAgeMs) / 3_600_000;
            const ageText = ageH < 1
                ? `${Math.max(1, Math.round(ageH * 60))} menit`
                : `${ageH.toFixed(1).replace(".", ",")} jam`;
            parts.push(`koin ≤1 hari ${stats.recentBestSymbol} mcap $${Math.round(stats.recentBestMcapUsd).toLocaleString("en-US")} (umur ${ageText})`);
        }
        return parts.length ? parts.join(" + ") : null;
    }, []);
    const isDevWinner = useCallback((stats) => winnerReason(stats) !== null, [winnerReason]);
    const scoreOfCoin = useCallback((coin, statsOverride, sigOverride, modeOverride) => {
        const stats = statsOverride !== undefined ? statsOverride : coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : null) ?? null;
        return coinScore(coin, {
            cfg: stateRef.current.config,
            scoreMode: modeOverride,
            solUsd: stateRef.current.solUsd,
            devStats: stats,
            devWinner: isDevWinner(stats),
            rugSignals: sigOverride !== undefined ? sigOverride : rugSignalsRef.current.get(coin.mint) ?? null,
            swarm: coin.swarm ?? swarmRef.current.get(coin.mint) ?? null,
            socials: coin.socials ?? socialsRef.current.get(coin.mint) ?? null,
        });
    }, [isDevWinner]);
    const scoreBreakdownOfCoin = useCallback((coin, statsOverride, sigOverride, modeOverride) => {
        const stats = statsOverride !== undefined ? statsOverride : coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : null) ?? null;
        return coinScoreBreakdown(coin, {
            cfg: stateRef.current.config,
            scoreMode: modeOverride,
            solUsd: stateRef.current.solUsd,
            devStats: stats,
            devWinner: isDevWinner(stats),
            rugSignals: sigOverride !== undefined ? sigOverride : rugSignalsRef.current.get(coin.mint) ?? null,
            swarm: coin.swarm ?? swarmRef.current.get(coin.mint) ?? null,
            socials: coin.socials ?? socialsRef.current.get(coin.mint) ?? null,
        });
    }, [isDevWinner]);
    const socialsOfCoin = useCallback((coin) => coin.socials ?? socialsRef.current.get(coin.mint) ?? null, []);
    const enrichCoinForSnapshot = useCallback((coin) => {
        const cfg = effectiveFilterCfg(stateRef.current.config);
        const v1Score = scoreOfCoin(coin, undefined, undefined, "simple");
        const v2Score = scoreOfCoin(coin, undefined, undefined, "riset");
        const swarm = coin.swarm ?? swarmRef.current.get(coin.mint) ?? null;
        const veto = researchVetoSkip(coin, { ...cfg, filterVersion: "v2" }, {
            devStats: coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : null) ?? null,
            rugSignals: rugSignalsRef.current.get(coin.mint) ?? null,
            swarm,
        });
        const v3Score = Math.round(v1Score * 0.45 + v2Score * 0.55);
        const derived = v3Derived(cfg);
        return {
            ...coin,
            solUsd: stateRef.current.solUsd,
            score: v3Active(cfg) ? v3Score : v2Active(cfg) && !v1Active(cfg) ? v2Score : v1Score,
            scoreBreakdown: scoreBreakdownOfCoin(coin, undefined, undefined, v3Active(cfg) ? undefined : v2Active(cfg) && !v1Active(cfg) ? "riset" : "simple"),
            socials: socialsOfCoin(coin),
            swarm,
            v1Score,
            v2Score,
            v3Score: v3Active(cfg) ? v3Score : null,
            v1Pass: (minScoreOf(cfg) === 0 || v1Score >= minScoreOf(cfg)) &&
                (!(v1Active(cfg) || v3Active(cfg)) || !cfg.requireSwarm || swarmMet(swarm, cfg)) &&
                (!(v1Active(cfg) || v3Active(cfg)) || !cfg.requireSocial || (socialCount(socialsOfCoin(coin)) ?? -1) >= Math.min(3, Math.max(1, Number(cfg.socialMinCount) || 1))),
            v2Pass: v2Score >= researchMinScoreOf(cfg) && !veto,
            // Hasil komponen V3 saja (ambang level), terpisah
            // dari pengetatan manual bila dikombinasi V1/V2.
            v3Pass: v3Active(cfg)
                ? v1Score >= derived.minScore && v2Score >= derived.researchMinScore &&
                    (!derived.requireSwarm || swarmMet(swarm, derived)) &&
                    (!derived.requireSocial || (socialCount(socialsOfCoin(coin)) ?? -1) >= derived.socialMinCount) &&
                    !v3GateSkip(coin, cfg, { swarm, rugSignals: rugSignalsRef.current.get(coin.mint) ?? null }) &&
                    (derived.antiRugLevel !== "hard" || !veto)
                : null,
        };
    }, [scoreOfCoin, scoreBreakdownOfCoin, socialsOfCoin]);
    // Dikroyok Sniper: baca serangan buy awal onchain lewat
    // server, cache per mint. Begitu threshold tercapai dan
    // koin masih muda, checksRetry mencoba auto buy lagi
    // (nyopet), tetap AND Score/HARD/sosial di passesFilter.
    const ensureSwarm = useCallback((coin) => {
        const cfg = effectiveFilterCfg(stateRef.current.config);
        const win = Math.min(30, Math.max(1, Number(cfg.swarmWindowSec) || 3));
        const cached = swarmRef.current.get(coin.mint);
        if (cached && Date.now() - cached.at < 200)
            return Promise.resolve(cached.swarm);
        const flying = swarmInFlightRef.current.get(coin.mint);
        if (flying)
            return flying;
        const job = (async () => {
            try {
                const r = await api.tokenSwarm({
                    mint: coin.mint,
                    creator: coin.dev || "",
                    windowSec: win,
                    rpcUrl: stateRef.current.rpc,
                });
                const swarm = { ...r, at: Date.now() };
                swarmRef.current.set(coin.mint, { swarm, at: Date.now() });
                if (swarmRef.current.size > 200) {
                    const oldest = swarmRef.current.keys().next().value;
                    if (oldest) swarmRef.current.delete(oldest);
                }
                setCoins((prev) => prev.map((c) => c.mint === coin.mint ? { ...c, swarm } : c));
                checksRetryRef.current?.(coin.mint);
                return swarm;
            }
            catch {
                return cached?.swarm ?? null;
            }
            finally {
                swarmInFlightRef.current.delete(coin.mint);
            }
        })();
        swarmInFlightRef.current.set(coin.mint, job);
        return job;
    }, []);
    const prefetchSwarm = useCallback((coin) => {
        const cfg = effectiveFilterCfg(stateRef.current.config);
        if (!cfg.filtersOn || (!(v1Active(cfg) && cfg.requireSwarm) && !v2Active(cfg) && !v3Active(cfg) && !patternFiltersOf(cfg).some((entry) => entry.trust)))
            return;
        if (swarmInFlightRef.current.size >= 6)
            return;
        void ensureSwarm(coin);
        // Selama jendela serangan masih jalan, poll lagi tiap
        // 250ms supaya threshold yang baru tercapai langsung
        // memicu nyopet, bukan menunggu koin berikutnya.
        const win = Math.min(30, Math.max(1, Number(cfg.swarmWindowSec) || 3));
        let tries = 0;
        const timer = setInterval(() => {
            tries++;
            const ageNow = coin.ageSec + (coin.detectedAt ? (Date.now() - coin.detectedAt) / 1000 : 0);
            const swarm = swarmRef.current.get(coin.mint)?.swarm;
            if (tries > 14 || ageNow > win + 8 || (swarm?.checked && swarmMet(swarm, effectiveFilterCfg(stateRef.current.config)))) {
                clearInterval(timer);
                return;
            }
            void ensureSwarm(coin);
        }, 250);
    }, [ensureSwarm]);
    const socialGateSkip = useCallback((coin, cfg) => {
        if (!cfg.requireSocial) return "";
        const socials = socialsOfCoin(coin);
        const need = Math.min(3, Math.max(1, Number(cfg.socialMinCount) || 1));
        if (!socials?.checked) return "Anti Rug/sosial: sosial media belum terbaca (wajib sosial ON)";
        const count = socialCount(socials);
        return count < need ? `sosial media ${count}/${need} (wajib sosial ON)` : "";
    }, [socialsOfCoin]);
    // Anti Rug Creator HARD: fail-closed. Semua data creator
    // harus terbaca dan bersih; data kosong = skip auto buy
    // dengan alasan. Manual buy tetap override (tidak lewat sini).
    const antiRugHardSkip = useCallback((coin, cfg) => {
        if (antiRugLevelOf(cfg) !== "hard") return "";
        if (coin.mayhem === true) return "Anti Rug HARD: Mayhem Mode";
        if (coin.mayhem !== false) return "Anti Rug HARD: status Mayhem belum terbaca";
        if (!coin.dev) return "Anti Rug HARD: alamat creator belum terbaca";
        const stats = coin.devRug ?? devRugCacheRef.current.get(coin.dev)?.stats ?? null;
        if (!stats) return "Anti Rug HARD: riwayat creator belum terbaca";
        if (stats.rugCount > 0) return `Anti Rug HARD: creator pernah rug ${stats.rugCount}x (tanpa pengecualian winner)`;
        if (coin.devBuySol == null || !Number.isFinite(Number(coin.devBuySol))) return "Anti Rug HARD: dev buy awal belum terbaca";
        if (Number(coin.devBuySol) > 10) return `Anti Rug HARD: dev buy awal ${Number(coin.devBuySol).toFixed(2)} SOL terlalu besar`;
        const rate = stateRef.current.solUsd;
        const mcapUsd = Number(coin.mcapSol) > 0 && rate > 0 ? Number(coin.mcapSol) * rate : 0;
        if (!(mcapUsd > 0)) return "Anti Rug HARD: mcap awal belum terbaca";
        if (mcapUsd < 2000) return `Anti Rug HARD: mcap awal $${Math.round(mcapUsd)} terlalu kecil`;
        const sig = rugSignalsRef.current.get(coin.mint);
        if (!sig || sig.topHolderPct < 0 || sig.top10Pct < 0) return "Anti Rug HARD: top holder/bundle belum terbaca";
        if (sig.liquiditySol < 0) return "Anti Rug HARD: likuiditas awal belum terbaca";
        if (sig.devTokenPct < 0) return "Anti Rug HARD: saldo token creator/dev sell belum terbaca";
        const topLimit = cfg.maxTopHolderPct > 0 ? cfg.maxTopHolderPct : 25;
        const top10Limit = cfg.maxTop10Pct > 0 ? cfg.maxTop10Pct : 40;
        if (sig.topHolderPct > topLimit) return `Anti Rug HARD: top holder ${sig.topHolderPct.toFixed(0)}% > ${topLimit}% (bundle)`;
        if (sig.top10Pct > top10Limit) return `Anti Rug HARD: top 10 holder ${sig.top10Pct.toFixed(0)}% > ${top10Limit}% (bundle)`;
        if (cfg.minLiquidityUsd > 0 && rate > 0 && sig.liquiditySol * rate < cfg.minLiquidityUsd) return `Anti Rug HARD: likuiditas $${Math.round(sig.liquiditySol * rate)} < $${cfg.minLiquidityUsd}`;
        if ((coin.devBuySol ?? 0) > 0.05 && sig.devTokenPct < 0.1) return "Anti Rug HARD: creator/dev sudah sell cepat";
        return "";
    }, []);
    const devRugVerdict = useCallback((coin, cfgOverride) => {
        const cfg = cfgOverride ?? effectiveFilterCfg(stateRef.current.config);
        const stats = coin.devRug ??
            (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : undefined) ??
            null;
        if (!stats)
            return { known: false, skipReason: "", winnerNote: "" };
        const reason = winnerReason(stats);
        if (reason) {
            return {
                known: true,
                skipReason: "",
                winnerNote: stats.rugCount > 0
                    ? `dev pernah rug (${stats.rugCount} koin hancur) tapi dev winner: ${reason} — pengecualian winner, ikut sejak detik pertama launching di feed`
                    : `dev winner: ${reason} — ikut sejak detik pertama launching di feed`,
            };
        }
        if (!cfg.skipDevRug || stats.rugCount <= 0) {
            return { known: true, skipReason: "", winnerNote: "" };
        }
        return {
            known: true,
            skipReason: `dev pernah rug (${stats.rugCount} dari ${stats.priorCount} koin ciptaan sebelumnya hancur mcap < $1.000, rata-rata mcap $${Math.round(stats.avgMcapUsd).toLocaleString("en-US")}, koin ≤1 hari terbaik ${stats.recentBestSymbol || "-"} $${Math.round(stats.recentBestMcapUsd).toLocaleString("en-US")} — belum lolos kriteria winner)`,
            winnerNote: "",
        };
    }, [winnerReason]);
    const persistDevRugCache = useCallback((force = false) => {
        const now = Date.now();
        if (!force && now - devRugPersistAtRef.current < 10_000)
            return;
        devRugPersistAtRef.current = now;
        const entries = [...devRugCacheRef.current.entries()]
            .sort((a, b) => b[1].at - a[1].at)
            .slice(0, 200);
        void persistLocal(DEV_RUG_KEY, JSON.stringify(entries));
    }, [persistLocal]);
    // Ambil verdict dev (background): dedupe per dev, hasil masuk
    // cache + label feed. Tidak pernah dipanggil dengan await di
    // jalur buy kecuali soft gate yang tidak menunggu.
    const ensureDevRug = useCallback((dev, mint) => {
        const cached = devRugCacheRef.current.get(dev);
        if (cached &&
            typeof cached.stats.avgMcapUsd === "number" &&
            Date.now() - cached.at < 60 * 60_000) {
            return Promise.resolve(cached.stats);
        }
        const flying = devRugInFlightRef.current.get(dev);
        if (flying)
            return flying;
        const job = (async () => {
            try {
                const r = await api.checkDevRug({ dev, mint });
                if (!r.ok)
                    return cached?.stats ?? null;
                const stats = {
                    rugCount: r.rugCount,
                    priorCount: r.priorCount,
                    totalCreated: r.totalCreated,
                    bestMcapUsd: r.bestMcapUsd,
                    bestSymbol: r.bestSymbol,
                    avgMcapUsd: r.avgMcapUsd,
                    recentBestMcapUsd: r.recentBestMcapUsd,
                    recentBestSymbol: r.recentBestSymbol,
                    recentBestCreatedAt: r.recentBestCreatedAt,
                    recentCount: r.recentCount,
                    deadRatePct: r.deadRatePct ?? 0,
                    launches24h: r.launches24h ?? r.recentCount ?? 0,
                    migrationCount: r.migrationCount ?? 0,
                    matureMigrationCount: r.matureMigrationCount ?? 0,
                };
                devRugCacheRef.current.set(dev, { stats, at: Date.now() });
                // Winner disimpan awet SEKETIKA (tanpa throttle):
                // launching berikutnya dari dev ini verdictnya
                // sudah ada di cache, jadi badge + buy jalan di
                // detik pertama koin tampil di feed.
                persistDevRugCache(isDevWinner(stats));
                setCoins((prev) => prev.map((c) => (c.dev === dev && !c.devRug ? { ...c, devRug: stats } : c)));
                // Verdict winner baru ketahuan sesaat sesudah
                // launching: koin dev ini yang masih detik-detik
                // pertama langsung ikut buy (bila tadi ter-skip
                // cooldown dll), tidak menunggu koin berikutnya.
                if (isDevWinner(stats)) {
                    for (const c of stateRef.current.coins) {
                        if (c.dev === dev)
                            winnerBuyRef.current?.({ ...c, devRug: stats });
                    }
                }
                for (const c of stateRef.current.coins) {
                    if (c.dev === dev)
                        checksRetryRef.current?.(c.mint);
                }
                return stats;
            }
            catch {
                return cached?.stats ?? null;
            }
            finally {
                devRugInFlightRef.current.delete(dev);
            }
        })();
        devRugInFlightRef.current.set(dev, job);
        return job;
    }, [persistDevRugCache, isDevWinner]);
    // Prefetch background untuk koin feed sejak detik pertama
    // launching (jalan walau toggle skip rug OFF, supaya badge
    // dev winner tetap tampil di feed): cap 8 cek bersamaan
    // dari HP, sisanya dilewati (koin berikutnya memicu lagi;
    // server juga mengecek dev dari hub deteksinya sendiri dan
    // antreannya mendahulukan koin paling baru).
    const prefetchDevRug = useCallback((coin) => {
        // Filter OFF = mode cepat: nol cek riwayat dev.
        if (!stateRef.current.config.filtersOn || !coin.dev)
            return;
        if (coin.devRug) {
            devRugCacheRef.current.set(coin.dev, { stats: coin.devRug, at: Date.now() });
            if (isDevWinner(coin.devRug))
                persistDevRugCache(true);
            return;
        }
        const cached = devRugCacheRef.current.get(coin.dev);
        if (cached &&
            typeof cached.stats.avgMcapUsd === "number" &&
            Date.now() - cached.at < 60 * 60_000)
            return;
        if (devRugInFlightRef.current.size >= 8)
            return;
        void ensureDevRug(coin.dev, coin.mint);
    }, [ensureDevRug, isDevWinner, persistDevRugCache]);
    const usdOfSol = useCallback((sol) => (solUsd > 0 && sol > 0 ? fmtUsd(sol * solUsd) : ""), [solUsd]);
    // Harga SOL/USD untuk estimasi USD (DexScreener lewat server,
    // cache server 20 detik; client segarkan tiap 60 detik).
    useEffect(() => {
        let alive = true;
        const tick = async () => {
            const r = await api.solPrice({}).catch(() => null);
            if (!alive || !r || !(r.solUsd > 0))
                return;
            setSolUsd(r.solUsd);
            const legacy = legacyConfigRef.current;
            if (legacy && Object.keys(legacy).length) {
                legacyConfigRef.current = {};
                const conv = (v) => (typeof v === "number" && v > 0 ? Math.round(v * r.solUsd * 10000) / 10000 : 0);
                setRealConfig((prev) => {
                    const next = {
                        ...prev,
                        buyUsd: conv(legacy.buySol) || prev.buyUsd,
                        priorityFeeUsd: conv(legacy.priorityFee),
                        tipUsd: conv(legacy.tipSol),
                        maxDevBuyUsd: conv(legacy.maxDevBuySol),
                        minMcapUsd: conv(legacy.minMcapSol),
                        maxMcapUsd: conv(legacy.maxMcapSol),
                        capUsd: conv(legacy.capSol) || prev.capUsd,
                    };
                    void persistLocal(CONFIG_KEY, JSON.stringify(next));
                    return next;
                });
                addLog(`💱 Konfigurasi lama SOL dimigrasi ke USD (kurs $${r.solUsd.toFixed(2)}), tersimpan awet.`);
            }
        };
        void tick();
        const id = setInterval(() => void tick(), 30_000);
        return () => {
            alive = false;
            clearInterval(id);
        };
    }, [addLog, persistLocal]);
    // Konversi USD konfigurasi -> SOL saat eksekusi.
    const ensureSolUsd = useCallback(async () => {
        if (stateRef.current.solUsd > 0)
            return stateRef.current.solUsd;
        const r = await api.solPrice({}).catch(() => null);
        if (r && r.solUsd > 0) {
            setSolUsd(r.solUsd);
            stateRef.current.solUsd = r.solUsd;
            return r.solUsd;
        }
        return 0;
    }, []);
    const solOfUsd = useCallback((usd) => (solUsd > 0 && usd > 0 ? `≈ ${(usd / solUsd).toFixed(4)} SOL` : ""), [solUsd]);
    const persistSessionRef = useRef(false);
    const persistSession = useCallback(async (kp) => {
        if (persistSessionRef.current)
            return;
        persistSessionRef.current = true;
        let lastError = "";
        try {
            for (let attempt = 0; attempt < 3; attempt++) {
                try {
                    const blob = await saveWalletSession(kp);
                    // Verifikasi tulis-baca: sesi hanya disebut tersimpan
                    // bila benar-benar bisa dimuat lagi.
                    const check = await loadWalletSession(kp.publicKey);
                    if (!check)
                        throw new Error("sesi tidak terbaca ulang setelah disimpan");
                    // Ciphertext sesi juga awet di browser ini; kunci
                    // pembukanya tetap hanya di HP ini, jadi buka lagi
                    // tanpa PIN tetap jalan walau localStorage dibersihkan
                    // selama kunci perangkat di IndexedDB HP masih ada.
                    await persistLocal(SESSION_KEY, blob);
                    setSessionSaved(true);
                    addLog("💾 Sesi login tersimpan — buka app lagi wallet langsung terbuka tanpa PIN (auto snipe tetap OFF sampai kamu ON-kan).");
                    return;
                }
                catch (e) {
                    lastError = errText(e);
                    await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
                }
            }
            setSessionSaved(false);
            addLog(`⚠️ Sesi login belum tersimpan (${lastError}); wallet tetap terbuka sekarang, dicoba simpan lagi otomatis. Bila tetap gagal, buka lagi perlu PIN sekali.`);
        }
        finally {
            persistSessionRef.current = false;
        }
    }, [addLog, persistLocal]);
    // Pulihkan penyimpanan awet + sesi login sekali saat app
    // dibuka. Sumber utama browser ini (penyimpanan lokal
    // browser di browser ini terbukti dibersihkan antar buka app
    // di HP pengguna — itu sebabnya simpan lokal selalu hilang).
    // Mirror lokal hanya cadangan/migrasi: nilai lokal yang belum
    // ada di server diunggah sekali.
    useEffect(() => {
        void (async () => {
            // Bersih-bersih sekali jalan yang diminta pengguna
            // (2026-12-30) dijalankan di sini, sebelum data
            // dimuat, karena post-submit tidak tereksekusi
            // sebagai pemilik dan data lama masih tampil.
            // Server: backup dulu ke backup-pola/, baru hapus;
            // sudah pernah jalan = already, langsung lewat.
            // Bukan pemilik/gagal = diam, restore tetap jalan.
            try {
                const autoClean = await Promise.race([
                    api.patternDataBackupClear({ auto: true }),
                    new Promise((resolve) => setTimeout(() => resolve(null), 60000)),
                ]);
                if (autoClean?.ok && !autoClean.already) {
                    addLog(`🗑️ Bersih-bersih selesai: dibackup dulu ke folder ${autoClean.backupKey} (${autoClean.tapes.toLocaleString("id-ID")} tape, ${autoClean.creates.toLocaleString("id-ID")} create, history trial ${autoClean.historyTrial} + real ${autoClean.historyReal}), lalu data pola/history/filter lama/cache scan-create dibersihkan — app ringan, mulai dari nol. Wallet, RPC, saldo trial, posisi terbuka tidak berubah.`);
                }
            } catch { /* bukan pemilik / server sibuk: restore lanjut */ }
            const server = await api.loadLocalStore({ excludePattern: true }).catch(() => null);
            const serverValues = server?.ok ? server.values : {};
            if (server && !server.ok) {
                setStoreStatus(`penyimpanan server tidak terbaca: ${server.error}`);
            }
            else if (server) {
                setStoreStatus(Object.keys(serverValues).length
                    ? "penyimpanan awet terbaca dari browser ini ✓"
                    : "penyimpanan server terbaca, masih kosong — simpan wallet/RPC/konfigurasi untuk mengisinya");
            }
            const pick = async (key) => {
                const fromServer = serverValues[key];
                if (typeof fromServer === "string" && fromServer)
                    return fromServer;
                const local = await loadMirror(key);
                if (local && server?.ok)
                    void persistLocal(key, local);
                return local;
            };
            const restored = [];
            let enc = encrypted;
            const rawWallet = await pick(WALLET_KEY);
            if (rawWallet && !storeTouchedRef.current.has(WALLET_KEY)) {
                try {
                    enc = JSON.parse(rawWallet);
                    setEncrypted(enc);
                    restored.push("wallet");
                }
                catch {
                    enc = null;
                }
            }
            const savedRpc = await pick(RPC_KEY);
            if (savedRpc && validRpc(savedRpc) && !storeTouchedRef.current.has(RPC_KEY)) {
                setRpc(savedRpc);
                setRpcDraft(savedRpc);
                restored.push("RPC");
            }
            const rawConfig = await pick(CONFIG_KEY);
            let restoredRealConfig = null;
            if (rawConfig && !storeTouchedRef.current.has(CONFIG_KEY)) {
                try {
                    const stored = JSON.parse(rawConfig);
                    if (typeof stored.buyUsd === "number") {
                        restoredRealConfig = {
                            ...DEFAULT_CONFIG,
                            ...stored,
                        };
                        setRealConfig(restoredRealConfig);
                        restored.push("konfigurasi real");
                    }
                    else if (typeof stored.buySol === "number") {
                        legacyConfigRef.current = stored;
                    }
                }
                catch {
                    /* konfigurasi rusak: default tetap dipakai */
                }
            }
            // Konfigurasi trial terpisah penuh: dipulihkan dari
            // kuncinya sendiri; belum pernah ada = mulai dari
            // salinan konfigurasi real, sesudahnya sendiri-sendiri.
            const rawTrialConfig = await pick(TRIAL_CONFIG_KEY);
            if (rawTrialConfig && !storeTouchedRef.current.has(TRIAL_CONFIG_KEY)) {
                try {
                    const stored = JSON.parse(rawTrialConfig);
                    if (typeof stored.buyUsd === "number") {
                        setTrialConfig({
                            ...DEFAULT_CONFIG,
                            ...stored,
                        });
                        restored.push("konfigurasi trial");
                    }
                }
                catch {
                    /* konfigurasi trial rusak: salinan real tetap dipakai */
                }
            }
            else if (restoredRealConfig && !storeTouchedRef.current.has(TRIAL_CONFIG_KEY)) {
                setTrialConfig(restoredRealConfig);
            }
            const savedMode = await pick(MODE_KEY);
            if (savedMode && !storeTouchedRef.current.has(MODE_KEY)) {
                setTrialMode(savedMode === "trial");
                if (savedMode === "trial")
                    restored.push("mode trial");
            }
            const rawDismissed = await pick(NOTIF_DISMISS_KEY);
            if (rawDismissed && !storeTouchedRef.current.has(NOTIF_DISMISS_KEY)) {
                try {
                    const parsed = JSON.parse(rawDismissed);
                    if (Array.isArray(parsed)) {
                        setDismissedWarnings(parsed.filter((v) => typeof v === "string"));
                    }
                }
                catch {
                    /* abaikan */
                }
            }
            const rawSniped = await pick(SNIPED_KEY);
            if (rawSniped) {
                try {
                    for (const mint of JSON.parse(rawSniped))
                        snipedRef.current.add(mint);
                }
                catch {
                    /* abaikan */
                }
            }
            const rawTrial = await pick(TRIAL_KEY);
            if (rawTrial && !storeTouchedRef.current.has(TRIAL_KEY)) {
                try {
                    const parsed = JSON.parse(rawTrial);
                    if (parsed &&
                        typeof parsed.cashSol === "number" &&
                        Array.isArray(parsed.positions)) {
                        if (Array.isArray(parsed.history) && parsed.history.length && !trialHistoryRef.current.length) {
                            trialHistoryRef.current = parsed.history;
                            setTrialHistory(parsed.history);
                            void persistLocal(TRIAL_HISTORY_KEY, JSON.stringify(parsed.history));
                        }
                        setTrial({
                            ...parsed,
                            // Posisi pending trial = buy yang belum landing
                            // saat app ditutup; kas belum terpotong, dibuang.
                            positions: parsed.positions
                                .filter((h) => h.status === "confirmed")
                                // selling=true yang ikut tersimpan (app ditutup
                                // di tengah jual) tidak boleh mengunci tombol
                                // Jual selamanya sesudah dibuka lagi.
                                .map((h) => ({ ...h, selling: false })),
                            history: Array.isArray(parsed.history) ? parsed.history : [],
                            sniped: Array.isArray(parsed.sniped) ? parsed.sniped : [],
                        });
                        restored.push("akun trial");
                    }
                }
                catch {
                    /* akun trial rusak: mulai baru saat trial dinyalakan */
                }
            }
            const rawTrialHistory = await pick(TRIAL_HISTORY_KEY);
            if (rawTrialHistory && !storeTouchedRef.current.has(TRIAL_HISTORY_KEY)) {
                try {
                    const parsedTH = JSON.parse(rawTrialHistory);
                    if (Array.isArray(parsedTH)) {
                        trialHistoryRef.current = parsedTH;
                        setTrialHistory(parsedTH);
                        restored.push("history trial");
                    }
                }
                catch { /* history trial rusak: mulai kosong */ }
            }
            const rawRealHistory = await pick(REAL_HISTORY_KEY);
            if (rawRealHistory && !storeTouchedRef.current.has(REAL_HISTORY_KEY)) {
                try {
                    const parsedHist = JSON.parse(rawRealHistory);
                    if (Array.isArray(parsedHist)) {
                        realHistoryRef.current = parsedHist;
                        setRealHistory(parsedHist);
                        restored.push("history real");
                    }
                }
                catch { /* history real rusak: mulai kosong */ }
            }
            const rawAiChat = await pick(AI_CHAT_KEY);
            if (rawAiChat && !storeTouchedRef.current.has(AI_CHAT_KEY)) {
                try {
                    const parsedChat = JSON.parse(rawAiChat);
                    if (Array.isArray(parsedChat)) setAiChat(parsedChat.filter((m) => m && typeof m.text === "string").slice(-40));
                }
                catch { /* chat rusak: mulai kosong */ }
            }
            // Data pola megabita dimuat belakangan (idle) supaya
            // ruangan cepat terbuka; panel/feed tidak menunggu
            // parse+sanitize ribuan tape.
            // Ringkasan pola dihitung server; data tape mentah
            // TIDAK diunduh ke HP saat ruangan dibuka.
            setTimeout(() => fetchPatternSummary(), 800);
            const rawDevRug = await pick(DEV_RUG_KEY);
            if (rawDevRug) {
                try {
                    const entries = JSON.parse(rawDevRug);
                    for (const [dev, entry] of entries) {
                        // Cache format lama (tanpa rata-rata/recent) dibuang
                        // supaya dev dicek ulang dengan kriteria winner baru.
                        if (dev &&
                            entry?.stats &&
                            typeof entry.stats.avgMcapUsd === "number" &&
                            typeof entry.at === "number") {
                            devRugCacheRef.current.set(dev, entry);
                        }
                    }
                    if (devRugCacheRef.current.size)
                        restored.push("cache riwayat dev");
                }
                catch {
                    /* abaikan */
                }
            }
            const savedRemember = await pick(REMEMBER_KEY);
            const remember = savedRemember !== null ? savedRemember !== "0" : rememberSession;
            if (savedRemember !== null)
                setRememberSession(remember);
            if (restored.length) {
                addLog(`💾 ${restored.join(" + ")} dipulihkan dari penyimpanan awet browser ini — tidak perlu impor/isi ulang.`);
            }
            if (!enc || !remember) {
                setRestoringSession(false);
                return;
            }
            setRestoringSession(true);
            const serverSessionBlob = await pick(SESSION_KEY);
            const kp = await loadWalletSession(enc.publicKey, serverSessionBlob);
            setRestoringSession(false);
            if (kp) {
                setKeypair(kp);
                setSessionSaved(true);
                addLog("🔓 Sesi login tersimpan dipakai — wallet langsung terbuka tanpa PIN, RPC tetap terpasang. Auto snipe tetap OFF, ketuk ON kalau mau jalan.");
            }
            else {
                setSessionSaved(false);
                if (hasWalletSession()) {
                    addLog("Sesi login tersimpan tidak terbaca, buka wallet pakai PIN sekali ini.");
                }
            }
        })();
        // Hanya saat pertama dibuka; nilai awal encrypted/rememberSession.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [addLog, persistLocal]);
    // Wallet terbuka + simpan sesi ON tapi sesi belum tersimpan
    // (mis. blob lama rusak): simpan ulang otomatis.
    useEffect(() => {
        if (!keypair || !rememberSession || sessionSaved || restoringSession)
            return;
        void persistSession(keypair);
        const id = setInterval(() => void persistSession(keypair), 15_000);
        return () => clearInterval(id);
    }, [keypair, rememberSession, sessionSaved, restoringSession, persistSession]);
    // Simpan RPC (bentuk https) lokal; stream dibuka sebagai WSS
    // dari URL yang sama. Dipakai tombol Simpan, Tes RPC yang
    // berhasil salah satu jalur, dan auto ON bila kolom RPC terisi
    // tapi belum tersimpan (status "tanpa RPC" padahal kolom penuh).
    const saveRpcLocal = useCallback((httpsUrl) => {
        void persistLocal(RPC_KEY, httpsUrl || null);
        setRpc(httpsUrl);
        setRpcDraft(httpsUrl);
    }, [persistLocal]);
    // RPC yang diketik valid langsung tersimpan otomatis (tidak
    // perlu ketuk Simpan), jadi reload tidak menghilangkannya.
    useEffect(() => {
        const clean = validRpc(rpcDraft);
        if (!clean || clean === rpc)
            return;
        const id = setTimeout(() => {
            void persistLocal(RPC_KEY, clean);
            setRpc(clean);
            addLog(`💾 RPC ${rpcHost(clean)} tersimpan otomatis + awet di server Space.`);
        }, 800);
        return () => clearTimeout(id);
    }, [rpcDraft, rpc, addLog, persistLocal]);
    const toggleRememberSession = (checked) => {
        setRememberSession(checked);
        void persistLocal(REMEMBER_KEY, checked ? "1" : "0");
        if (!checked) {
            void persistLocal(SESSION_KEY, null);
            void clearWalletSession().then(() => {
                setSessionSaved(false);
                addLog("Sesi login dihapus — buka app lagi perlu PIN.");
            });
        }
        else if (keypair) {
            void persistSession(keypair);
        }
        else {
            addLog("Simpan sesi ON — sesi tersimpan setelah wallet dibuka pakai PIN.");
        }
    };
    // Simpan konfigurasi HANYA untuk mode aktif: edit saat
    // trial tidak menyentuh konfigurasi real, dan sebaliknya.
    const saveConfig = (patch) => {
        // Template scalping aktif = setting manual OFF.
        // Patch manual ditolak; hanya apply/restore template
        // (patch membawa activeTemplate) yang boleh lewat.
        const cur = trialModeRef.current ? trialConfigRef.current : realConfigRef.current;
        // Toggle operasional (Stop Scan, Filter ON/OFF) bukan
        // setting strategi template: selalu boleh lewat, kalau
        // tidak tombol Stop Scan macet saat template aktif.
        const operationalOnly = Object.keys(patch).every((k) => k === "scanOn" || k === "filtersOn");
        if (cur?.activeTemplate && !("activeTemplate" in patch) && !operationalOnly) {
            setConfigSavedNote(`Template ${cur.activeTemplate} aktif — setting manual OFF. Tekan Kembali manual untuk mengubah.`);
            return;
        }
        if (trialModeRef.current) {
            setTrialConfig((prev) => {
                const next = { ...prev, ...patch };
                void persistLocal(TRIAL_CONFIG_KEY, JSON.stringify(next));
                return next;
            });
        }
        else {
            setRealConfig((prev) => {
                const next = { ...prev, ...patch };
                void persistLocal(CONFIG_KEY, JSON.stringify(next));
                return next;
            });
        }
    };
    const applyScalpTemplate = (tpl) => {
        const cur = trialModeRef.current ? trialConfigRef.current : realConfigRef.current;
        const backup = cur?.activeTemplate ? (cur.manualBackup || "") : JSON.stringify(cur);
        saveConfig({
            filtersOn: true, autoSell: true, skipMayhem: true, skipDevRug: true,
            patternFilters: "", patternFilterKey: "", patternFilterName: "", patternFilterFeatures: "",
            skipDevSellFast: true, requireSocial: false, socialMinCount: 1,
            requireSwarm: false, minMcapUsd: 0, maxMcapUsd: 0, maxDevBuyUsd: 0,
            maxTopHolderPct: 25, maxTop10Pct: 40, minScore: 25, researchMinScore: 65,
            ...tpl.cfg,
            scoreMode: tpl.cfg.filterVersion === "v2" ? "riset" : "simple",
            templateName: tpl.name, activeTemplate: tpl.name, manualBackup: backup,
        });
        addLog(`🧩 Template scalping aktif: ${tpl.name} · TP ${tpl.cfg.takeProfitPct}% SL ${tpl.cfg.stopLossPct}% hold ${tpl.cfg.holdSec}dtk · setting manual OFF${patternFiltersOf(cur).length ? " · Filter by Pola dimatikan" : ""}.`);
    };
    const restoreManualConfig = () => {
        const cur = trialModeRef.current ? trialConfigRef.current : realConfigRef.current;
        let backup = null;
        try { backup = cur?.manualBackup ? JSON.parse(cur.manualBackup) : null; } catch { backup = null; }
        if (backup && typeof backup === "object") {
            saveConfig({ ...backup, activeTemplate: "", manualBackup: "", templateName: backup.templateName || "" });
        } else {
            saveConfig({ activeTemplate: "", manualBackup: "", templateName: "" });
        }
        addLog("↩️ Kembali manual — setting konfigurasi sebelumnya dipulihkan.");
    };
    // Field khusus trial (saldo awal/jeda) selalu menulis
    // konfigurasi trial, walau panelnya terlihat saat mode
    // real (posisi trial masih terbuka).
    const saveTrialConfig = (patch) => {
        setTrialConfig((prev) => {
            const next = { ...prev, ...patch };
            void persistLocal(TRIAL_CONFIG_KEY, JSON.stringify(next));
            return next;
        });
    };
    // Tombol Simpan konfigurasi bot: field memang langsung
    // teraplikasi supaya preview/feed ikut berubah, tombol ini
    // titik simpan resminya. Sebelum simpan, konfigurasi
    // sekarang dicocokkan ke histori pola mode aktif (Trial/
    // Real terpisah). Mirip pola lama yang rata-rata minus =
    // pop-up peringatan; profit = pop-up info. Tidak pernah
    // memblokir: Tetap simpan lanjut, Batal mengembalikan
    // konfigurasi ke sebelum panel Konfigurasi dibuka.
    const commitConfigSave = (modeLabel, cfg) => {
        const key = modeLabel === "trial" ? TRIAL_CONFIG_KEY : CONFIG_KEY;
        void persistLocal(key, JSON.stringify(cfg));
        configBaselineRef.current = { mode: modeLabel, config: { ...cfg } };
        setConfigSavedNote(`✓ Konfigurasi ${modeLabel} tersimpan ${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`);
        addLog(`💾 Konfigurasi ${modeLabel} disimpan · Filter ${filterVersionLabel(cfg)}${v3Active(cfg) ? ` Level ${v3LevelOf(cfg)}%` : ""} · Score V1 ≥ ${effectiveFilterCfg(cfg).minScore} · TP ${cfg.takeProfitPct}% SL ${cfg.stopLossPct}% · hold ${cfg.holdSec} dtk · buy $${cfg.buyUsd}.`);
    };
    const revertConfigSave = (modeLabel) => {
        const base = configBaselineRef.current;
        if (!base || base.mode !== modeLabel) return;
        if (modeLabel === "trial") {
            setTrialConfig(base.config);
            void persistLocal(TRIAL_CONFIG_KEY, JSON.stringify(base.config));
        } else {
            setRealConfig(base.config);
            void persistLocal(CONFIG_KEY, JSON.stringify(base.config));
        }
        setConfigSavedNote(`Batal — konfigurasi ${modeLabel} dikembalikan ke sebelum panel dibuka.`);
        addLog(`↩️ Simpan konfigurasi ${modeLabel} dibatalkan, setting dikembalikan.`);
    };
    const requestConfigSave = () => {
        const modeLabel = trialModeRef.current ? "trial" : "real";
        const cfg = trialModeRef.current ? trialConfigRef.current : realConfigRef.current;
        if (!configBaselineRef.current || configBaselineRef.current.mode !== modeLabel) {
            configBaselineRef.current = { mode: modeLabel, config: { ...cfg } };
        }
        const current = filtersSnapshot(cfg, null, true);
        const records = modeLabel === "trial" ? trialHistoryRef.current : realHistoryRef.current;
        const matches = patternStats(records, modeLabel)
            .map((g) => ({ ...g, similarity: patternSimilarity(current, g.snapshot) }))
            .filter((g) => g.snapshot && g.similarity >= 70 && (g.avgPct !== 0 || g.totalRoiPct !== 0))
            .sort((a, b) => b.similarity - a.similarity || b.n - a.n);
        const match = matches[0];
        if (!match) {
            commitConfigSave(modeLabel, cfg);
            return;
        }
        const minus = match.totalRoiPct < 0;
        setConfirmDialog({
            title: match.layakDilirik ? "👀 Pola ini layak dilirik (ROI positif)" : minus ? "⚠️ Pola ini dulu ROI total minus" : "✅ Pola ini dulu ROI total profit",
            message: `Konfigurasi ${modeLabel} ini ${match.similarity >= 100 ? "sama persis" : `${match.similarity}% mirip`} pola ${match.name}. Histori pola itu: ${Math.round(match.minusPct)}% minus · ${Math.round(match.winPct)}% win · ROI total ${fmtPctSigned(match.totalRoiPct)} · rata-rata ROI/trade ${fmtPctSigned(match.avgRoiPct)} · rata-rata PnL ${fmtPctSigned(match.avgPct)}${match.avgUsd != null ? ` / ${fmtUsdSigned(match.avgUsd)}` : ""} dari ${match.n} trade.${match.layakDilirik ? " Win-nya rendah tapi ROI total positif, jadi pola ini layak dilirik." : ""} ${minus ? "Tetap simpan konfigurasi ini?" : "Simpan konfigurasi ini?"}`,
            yaLabel: "Tetap simpan",
            tidakLabel: "Batal",
            danger: minus,
            onYa: () => commitConfigSave(modeLabel, cfg),
            onTidak: () => revertConfigSave(modeLabel),
        });
    };
    // Import/Export data cache dari gear. Export hanya history,
    // ringkasan detail order/pola, konfigurasi bot/filter/score Trial+Real,
    // akun trial, dan cache ringan. Wallet real, private key
    // plaintext/terenkripsi, PIN, sesi login, dan RPC/API key
    // sengaja TIDAK ikut file.
    const exportCache = () => {
        const payload = {
            app: "sniper-faster-simple",
            kind: "cache-export",
            version: 1,
            exportedAt: new Date().toISOString(),
            data: {
                configReal: realConfigRef.current,
                configTrial: trialConfigRef.current,
                trial: trialRef.current ? {
                    ...trialRef.current,
                    positions: trialRef.current.positions.map((h) => ({ ...h, selling: false })),
                    history: trialHistoryRef.current,
                } : null,
                historyTrial: trialHistoryRef.current,
                historyReal: realHistoryRef.current,
                snipedReal: [...snipedRef.current].slice(-300),
                dismissedWarnings,
                patternData: patternDataRef.current,
            },
            evaluation: {
                trial: patternStats(trialHistoryRef.current, "trial"),
                real: patternStats(realHistoryRef.current, "real"),
                pricePatterns: pricePatternStats(patternDataRef.current.tapes),
            },
            excluded: ["wallet real", "private key", "PIN", "sesi login", "RPC/API key"],
        };
        try {
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
            a.href = url;
            a.download = `sniper-faster-simple-cache-${stamp}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            setCacheNote(`✓ Export cache diunduh: ${trialHistoryRef.current.length} history trial + ${realHistoryRef.current.length} history real + ${patternDataRef.current.tapes.length} tape pola harga, tanpa wallet/PIN/RPC.`);
            addLog("⬇️ Export data cache JSON diunduh (history/pola/konfigurasi/trial; tanpa wallet, private key, PIN, sesi, RPC).");
        } catch (e) {
            setError(`Export cache gagal diunduh: ${errText(e)}`);
        }
    };
    const readImportCacheFile = async (file) => {
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            const data = parsed?.data && typeof parsed.data === "object" ? parsed.data : parsed;
            if (!data || typeof data !== "object" || Array.isArray(data))
                throw new Error("isi file bukan export cache Sniper Faster Simple");
            if (parsed?.app && parsed.app !== "sniper-faster-simple")
                throw new Error("file ini bukan export Sniper Faster Simple");
            const imported = {
                configReal: sanitizeImportedConfig(data.configReal ?? data["sf-config"]),
                configTrial: sanitizeImportedConfig(data.configTrial ?? data["sf-config-trial"]),
                historyTrial: sanitizeImportedHistory(data.historyTrial ?? data["sf-trial-history"]),
                historyReal: sanitizeImportedHistory(data.historyReal ?? data["sf-real-history"]),
                trialRaw: data.trial ?? data["sf-trial"] ?? null,
                snipedReal: Array.isArray(data.snipedReal ?? data["sf-sniped"])
                    ? (data.snipedReal ?? data["sf-sniped"]).filter((v) => typeof v === "string").slice(-300) : null,
                dismissedWarnings: Array.isArray(data.dismissedWarnings ?? data["sf-notif-dismissed"])
                    ? (data.dismissedWarnings ?? data["sf-notif-dismissed"]).filter((v) => typeof v === "string").slice(-50) : null,
                patternData: sanitizePatternData(data.patternData ?? data["sf-pattern-data"]),
            };
            if (!imported.configReal && !imported.configTrial && !imported.historyTrial && !imported.historyReal && !imported.trialRaw && !imported.patternData)
                throw new Error("tidak ada history/konfigurasi/trial/pola harga yang terbaca di file");
            setImportCacheDialog({ fileName: file.name, imported });
            setCacheNote("");
        } catch (e) {
            setError(`Import cache gagal: ${errText(e)}`);
        }
    };
    const applyImportCache = (mode) => {
        const imported = importCacheDialog?.imported;
        if (!imported) return;
        const replace = mode === "ganti";
        const nextRealConfig = imported.configReal ?? (replace ? { ...DEFAULT_CONFIG } : realConfigRef.current);
        const nextTrialConfig = imported.configTrial ?? (replace ? { ...DEFAULT_CONFIG } : trialConfigRef.current);
        const nextTrialHistory = imported.historyTrial
            ? (replace ? imported.historyTrial : mergeHistoryRecords(trialHistoryRef.current, imported.historyTrial))
            : (replace ? [] : trialHistoryRef.current);
        const nextRealHistory = imported.historyReal
            ? (replace ? imported.historyReal : mergeHistoryRecords(realHistoryRef.current, imported.historyReal))
            : (replace ? [] : realHistoryRef.current);
        const importedTrial = sanitizeImportedTrial(imported.trialRaw, nextTrialHistory);
        const nextTrial = importedTrial ?? (replace ? null : (trialRef.current ? { ...trialRef.current, history: nextTrialHistory } : null));
        setRealConfig(nextRealConfig);
        setTrialConfig(nextTrialConfig);
        trialHistoryRef.current = nextTrialHistory;
        setTrialHistory(nextTrialHistory);
        realHistoryRef.current = nextRealHistory;
        setRealHistory(nextRealHistory);
        trialRef.current = nextTrial;
        setTrial(nextTrial);
        if (imported.snipedReal) {
            snipedRef.current = new Set(replace ? imported.snipedReal : [...snipedRef.current, ...imported.snipedReal].slice(-300));
            void persistLocal(SNIPED_KEY, JSON.stringify([...snipedRef.current]));
        } else if (replace) {
            snipedRef.current = new Set();
            void persistLocal(SNIPED_KEY, "[]");
        }
        if (imported.dismissedWarnings) {
            const nextDismissed = replace ? imported.dismissedWarnings : [...new Set([...dismissedWarnings, ...imported.dismissedWarnings])].slice(-50);
            setDismissedWarnings(nextDismissed);
            void persistLocal(NOTIF_DISMISS_KEY, JSON.stringify(nextDismissed));
        }
        if (imported.patternData) {
            patternDataRef.current = replace
                ? imported.patternData
                : mergePatternData(patternDataRef.current, imported.patternData);
            for (const c of patternDataRef.current.creates) patternSeenRef.current.add(c.m);
            patternDirtyRef.current = true;
            syncPatternUi(true);
            persistPattern(true);
        }
        void persistLocal(CONFIG_KEY, JSON.stringify(nextRealConfig));
        void persistLocal(TRIAL_CONFIG_KEY, JSON.stringify(nextTrialConfig));
        void persistLocal(TRIAL_HISTORY_KEY, JSON.stringify(nextTrialHistory));
        void persistLocal(REAL_HISTORY_KEY, JSON.stringify(nextRealHistory));
        void persistLocal(TRIAL_KEY, nextTrial ? JSON.stringify({
            ...nextTrial,
            positions: nextTrial.positions.map((h) => ({ ...h, selling: false })),
            history: nextTrialHistory,
        }) : null);
        configBaselineRef.current = {
            mode: trialModeRef.current ? "trial" : "real",
            config: { ...(trialModeRef.current ? nextTrialConfig : nextRealConfig) },
        };
        setImportCacheDialog(null);
        setCacheNote(`✓ Import cache ${replace ? "diganti" : "digabung"} dan langsung aktif: ${nextTrialHistory.length} history trial + ${nextRealHistory.length} history real${imported.patternData ? ` + ${patternDataRef.current.tapes.length} tape pola harga` : ""}. Wallet/PIN/RPC tidak berubah.`);
        addLog(`⬆️ Import data cache ${replace ? "GANTI" : "GABUNG"} diterapkan langsung: history trial ${nextTrialHistory.length}, history real ${nextRealHistory.length}, konfigurasi Trial+Real aktif. Wallet/PIN/RPC tidak ikut berubah.`);
    };
    // Tip account Jito di-cache + disegarkan background: hot
    // path buy tidak pernah menunggu ambil tip account.
    useEffect(() => {
        const refresh = () => {
            void api
                .tipAccounts({})
                .then((r) => {
                if (r.accounts.length) {
                    tipAccountsRef.current = r.accounts;
                    try {
                        localStorage.setItem(TIP_KEY, JSON.stringify(r.accounts));
                    }
                    catch {
                        /* abaikan */
                    }
                }
            })
                .catch(() => { });
        };
        refresh();
        const id = setInterval(refresh, 300_000);
        return () => clearInterval(id);
    }, []);
    // Kunci tanda tangan WebCrypto dihangatkan begitu wallet
    // terbuka, jadi sign di hot path ±1ms.
    useEffect(() => {
        if (keypair)
            warmSigner(keypair);
    }, [keypair]);
    // Pemanasan koneksi browser saat auto snipe ON: TLS handshake
    // ke PumpPortal/Jito/PublicNode dibayar di background tiap
    // 15 detik, bukan saat koin lahir. Tanpa Helius (hemat
    // kredit + anti-429); jalur Helius browser memang sering
    // diblokir HP pengguna, relay server yang menghangatkan sisi
    // servernya. Berhenti saat auto OFF / Stop Scan.
    useEffect(() => {
        if (!autoSnipe || !config.scanOn)
            return;
        const warm = () => {
            const ping = (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(6000) })
                .then((r) => r.arrayBuffer())
                .catch(() => { });
            void ping("https://pumpportal.fun/", { method: "GET", mode: "no-cors" });
            void ping("https://singapore.mainnet.block-engine.jito.wtf/api/v1/getTipAccounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTipAccounts", params: [] }),
            });
            void ping("https://beta.helius-rpc.com/", { method: "GET", mode: "no-cors" });
            void ping(PUBLIC_RPC, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getHealth", params: [] }),
            });
        };
        warm();
        const id = setInterval(warm, 15_000);
        return () => clearInterval(id);
    }, [autoSnipe, config.scanOn]);
    const rpcUrls = useCallback(() => {
        const custom = validRpc(stateRef.current.rpc);
        return [...(custom ? [custom] : []), PUBLIC_RPC];
    }, []);
    const refreshBalance = useCallback(async () => {
        const kp = stateRef.current.keypair;
        if (!kp)
            return;
        try {
            // Saldo cukup dari RPC publik: Helius disimpan untuk
            // deteksi, supaya tidak kena 429 gara-gara cek saldo.
            const r = await rpcViaServer(PUBLIC_RPC, "getBalance", [
                kp.publicKey,
                { commitment: "confirmed" },
            ]);
            const lamports = Number(r.result?.value ?? 0);
            setBalance(lamports / 1e9);
        }
        catch {
            /* saldo lama tetap tampil */
        }
    }, []);
    // Baca dompet asli: saldo SOL + semua token, selalu lewat
    // server sendiri (RPC publik duluan, Helius hanya menyusul
    // bila publik lambat/gagal — lihat action walletInfo).
    // Jalur browser langsung ke Helius dicabut: dari HP pengguna
    // domainnya sering diblokir dan 3 request paralelnya ikut
    // memicu 429. Token ditampilkan BEGITU terbaca; simbol/harga
    // DexScreener menyusul di background (dulu daftar token
    // menunggu sampai 15 panggilan harga selesai, itu yang
    // membuat token terasa telat tampil di dompet).
    const refreshWalletInfo = useCallback(async (force = false) => {
        const kp = stateRef.current.keypair;
        if (!kp) {
            setWalletTokens([]);
            setWalletNote("");
            return;
        }
        if (walletRefreshRef.current) {
            // Refresh paksa (sesudah buy/sell/send) tidak dibuang:
            // diantrekan satu putaran lagi sesudah yang jalan selesai,
            // supaya hasil basi dari refresh sebelum transaksi tidak
            // menimpa tampilan token yang baru masuk/keluar.
            if (force)
                walletRefreshQueuedRef.current = true;
            return walletRefreshRef.current;
        }
        const scheduleWalletRetry = () => {
            const retry = walletRetryRef.current;
            if (retry.timer || retry.count >= 6)
                return;
            retry.count += 1;
            retry.timer = setTimeout(() => {
                retry.timer = null;
                if (!document.hidden)
                    void refreshWalletInfo(true);
            }, 5_000);
        };
        const run = (async () => {
            setWalletLoading(true);
            try {
                const r = await api.walletInfo({
                    owner: kp.publicKey,
                    rpcUrl: stateRef.current.rpc,
                    fresh: force,
                });
                if (r.error)
                    throw new Error(r.error);
                setBalance(r.balanceSol);
                const known = new Map(stateRef.current.holdings.map((h) => [h.mint, h.symbol]));
                const balanceOnly = r.source.includes("saldo saja");
                if (balanceOnly) {
                    // Token belum terbaca (semua jalur kena limit/gagal):
                    // daftar lama tetap tampil + retry terjadwal 5 detik
                    // mengisi ulang daftar token begitu limit lewat.
                    scheduleWalletRetry();
                }
                else {
                    walletRetryRef.current.count = 0;
                }
                // Cadangan saldo-saja (token belum terbaca): daftar
                // token lama tetap tampil, jangan dikosongkan.
                if (!balanceOnly) {
                    setWalletTokens(r.tokens.map((t) => {
                        const cached = priceCacheRef.current.get(t.mint);
                        return {
                            ...t,
                            symbol: known.get(t.mint) ?? cached?.symbol ?? "",
                            priceSol: cached?.priceSol ?? 0,
                            priceUsd: cached?.priceUsd ?? 0,
                        };
                    }));
                }
                setWalletNote(balanceOnly
                    ? `token belum tersinkron, dicoba lagi otomatis · ${r.source} · ${new Date().toLocaleTimeString("id-ID", { hour12: false })}`
                    : `${r.tokens.length} token · ${r.source} · ${new Date().toLocaleTimeString("id-ID", { hour12: false })}`);
                // Simbol + harga menyusul tanpa menahan tampilan token.
                const unknown = r.tokens.filter((t) => {
                    const cached = priceCacheRef.current.get(t.mint);
                    return !cached || Date.now() - cached.at > 60_000;
                });
                if (unknown.length) {
                    void Promise.all(unknown.slice(0, 15).map(async (t) => {
                        const p = await api.tokenPrice({ mint: t.mint }).catch(() => null);
                        priceCacheRef.current.set(t.mint, {
                            symbol: p?.symbol ?? "",
                            priceSol: p?.priceSol ?? 0,
                            priceUsd: p?.priceUsd ?? 0,
                            at: Date.now(),
                        });
                    })).then(() => {
                        setWalletTokens((prev) => prev.map((t) => {
                            const cached = priceCacheRef.current.get(t.mint);
                            if (!cached)
                                return t;
                            const symbol = t.symbol || cached.symbol;
                            if (symbol === t.symbol && cached.priceSol === t.priceSol && cached.priceUsd === t.priceUsd) {
                                return t;
                            }
                            return { ...t, symbol, priceSol: cached.priceSol, priceUsd: cached.priceUsd };
                        }));
                    });
                }
            }
            catch (e) {
                setWalletNote(`Gagal baca dompet: ${errText(e)} · dicoba lagi otomatis`);
                scheduleWalletRetry();
            }
            finally {
                setWalletLoading(false);
            }
        })();
        walletRefreshRef.current = run;
        try {
            await run;
        }
        finally {
            if (walletRefreshRef.current === run)
                walletRefreshRef.current = null;
            if (walletRefreshQueuedRef.current) {
                walletRefreshQueuedRef.current = false;
                void refreshWalletInfo(true);
            }
        }
    }, []);
    const tokenAmount = useCallback(async (mint) => {
        const kp = stateRef.current.keypair;
        if (!kp)
            return 0;
        // Jalur utama server sendiri (RPC publik duluan + hedge
        // Helius bila lambat, fresh tanpa cache, request digabung
        // dengan refresh panel): PublicNode memblokir
        // getTokenAccountsByOwner, jadi tidak dipakai untuk ini.
        try {
            const r = await api.walletInfo({
                owner: kp.publicKey,
                rpcUrl: stateRef.current.rpc,
                fresh: true,
            });
            if (!r.error) {
                const found = r.tokens.find((t) => t.mint === mint)?.amountUi ?? 0;
                if (found > 0)
                    return found;
                if (!r.source.includes("saldo saja"))
                    return 0;
            }
        }
        catch {
            /* lanjut cadangan relay publik */
        }
        let total = 0;
        for (const programId of [TOKEN_PROGRAM, TOKEN_2022_PROGRAM]) {
            try {
                const r = await rpcViaServer(PUBLIC_RPC, "getTokenAccountsByOwner", [
                    kp.publicKey,
                    { programId },
                    { encoding: "jsonParsed", commitment: "confirmed" },
                ]);
                const accounts = r.result?.value ?? [];
                for (const acc of accounts) {
                    const info = acc.account?.data?.parsed?.info;
                    if (info?.mint === mint)
                        total += info.tokenAmount?.uiAmount ?? 0;
                }
            }
            catch {
                /* program satunya tetap dicoba */
            }
        }
        return total;
    }, []);
    // --- Eksekusi buy/sell langsung dari browser ---
    const execute = useCallback(async (args) => {
        const { keypair: kp } = stateRef.current;
        const cfg = realConfigRef.current;
        if (!kp)
            throw new Error("Wallet masih terkunci.");
        // Kurs dari cache dipakai sinkron; fetch hanya bila kosong.
        const rate = stateRef.current.solUsd > 0 ? stateRef.current.solUsd : await ensureSolUsd();
        if (!(rate > 0))
            throw new Error("Kurs SOL/USD belum terbaca, transaksi dibatalkan supaya nominal USD tidak salah konversi.");
        const priorityFeeSol = cfg.priorityFeeUsd / rate;
        const tipSolExec = cfg.tipUsd / rate;
        const t0 = performance.now();
        const buildStarted = performance.now();
        // Buat transaksi dibalapkan browser vs server sendiri:
        // jalur browser HP bisa diblokir ke domain tertentu,
        // yang pertama berhasil dipakai, tanda tangan tetap lokal.
        const buildBrowser = async () => {
            const res = await fetch("https://pumpportal.fun/api/trade-local", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    publicKey: kp.publicKey,
                    action: args.side === "beli" ? "buy" : "sell",
                    mint: args.mint,
                    amount: args.amount,
                    denominatedInSol: String(args.denominatedInSol),
                    slippage: cfg.slippage,
                    priorityFee: priorityFeeSol,
                    pool: "pump",
                }),
                signal: AbortSignal.timeout(10_000),
            });
            const buf = new Uint8Array(await res.arrayBuffer());
            if (!res.ok || buf.length < 100) {
                const text = new TextDecoder().decode(buf).slice(0, 220);
                throw new Error(`PumpPortal menolak buat transaksi (HTTP ${res.status})${text ? `: ${text}` : ""}`);
            }
            return { buf, via: "browser" };
        };
        const buildServer = async () => {
            const r = await api.tradeLocal({
                publicKey: kp.publicKey,
                action: args.side === "beli" ? "buy" : "sell",
                mint: args.mint,
                amount: args.amount,
                denominatedInSol: args.denominatedInSol,
                slippage: cfg.slippage,
                priorityFee: priorityFeeSol,
            });
            if (r.error || !r.txBase64)
                throw new Error(r.error || "server sendiri gagal buat transaksi");
            const bin = atob(r.txBase64);
            const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++)
                buf[i] = bin.charCodeAt(i);
            return { buf, via: "server sendiri" };
        };
        // Template lokal (buy_v3): format transaksi siap, saat
        // mint muncul tinggal isi mint/jumlah/blockhash cache,
        // tanda tangan, broadcast — nol request buat-transaksi.
        // Tip config dibagi dua bila race Helius Sender aktif:
        // separuh tip Jito, separuh tip Sender, keduanya di
        // transaksi yang sama (signature sama semua jalur).
        const heliusApiKey = (() => {
            try {
                return new URL(stateRef.current.rpc).searchParams.get("api-key") ?? "";
            }
            catch {
                return "";
            }
        })();
        const senderTipSol = cfg.senderRace && heliusApiKey && tipSolExec > 0 && priorityFeeSol > 0
            ? tipSolExec / 2
            : 0;
        const jitoTipSol = tipSolExec - senderTipSol;
        const templateTipsHolder = { current: null };
        const buildTemplate = async () => {
            const blockhash = blockhashCacheRef.current;
            if (!blockhash.value || Date.now() - blockhash.at > 20_000) {
                throw new Error("blockhash cache belum segar");
            }
            // Jumlah token dari mcap feed (harga sesudah dev buy);
            // tanpa mcap pakai estimasi lahir ~30 SOL mcap.
            // Diskon 1% untuk fee curve; batas maxSolCost =
            // nominal x (1+slippage) tetap pengaman harga.
            const mcapSol = args.mcapSol && args.mcapSol > 0 ? args.mcapSol : 30;
            const tokenRaw = BigInt(Math.max(1, Math.floor(((args.amount * 1e15) / mcapSol) * 0.99)));
            const maxSolLamports = BigInt(Math.round(args.amount * (1 + cfg.slippage / 100) * 1e9));
            const tips = [];
            if (cfg.useJito && jitoTipSol > 0 && tipAccountsRef.current.length) {
                tips.push({
                    account: tipAccountsRef.current[Math.floor(Math.random() * tipAccountsRef.current.length)] ?? "",
                    lamports: jitoTipSol * 1e9,
                });
            }
            if (senderTipSol > 0) {
                tips.push({
                    account: HELIUS_SENDER_TIP_ACCOUNTS[Math.floor(Math.random() * HELIUS_SENDER_TIP_ACCOUNTS.length)] ?? "",
                    lamports: senderTipSol * 1e9,
                });
            }
            const buf = await buildPumpBuyTemplateTx({
                user: kp.publicKey,
                mint: args.mint,
                tokenAmountRaw: tokenRaw,
                maxSolLamports,
                priorityFeeLamports: priorityFeeSol * 1e9,
                blockhash: blockhash.value,
                tips,
            });
            templateTipsHolder.current = tips;
            return { buf, via: "template lokal" };
        };
        const useTemplate = cfg.templateBuy &&
            args.side === "beli" &&
            args.denominatedInSol &&
            args.mayhem !== true;
        let built;
        if (useTemplate) {
            try {
                built = await buildTemplate();
            }
            catch {
                // Template gagal dibangun (blockhash basi/PDA):
                // jatuh ke buat transaksi PumpPortal seperti dulu.
                templateTipsHolder.current = null;
                try {
                    built = await Promise.any([buildBrowser(), buildServer()]);
                }
                catch (e) {
                    throw new Error(errText(e));
                }
            }
        }
        else {
            try {
                built = await Promise.any([buildBrowser(), buildServer()]);
            }
            catch (e) {
                throw new Error(errText(e));
            }
        }
        const buf = built.buf;
        const buildMs = Math.round(performance.now() - buildStarted);
        if (args.gate) {
            const gateReason = await args.gate;
            if (gateReason)
                throw new Error(`SKIP_GATE:${gateReason}`);
        }
        if (args.softGate) {
            // Race dengan janji yang langsung selesai: verdict yang
            // sudah siap menang, yang masih jalan kalah dan buy
            // lanjut detik itu juga (nol jeda tambahan).
            const softReason = await Promise.race([args.softGate, Promise.resolve("")]);
            if (softReason)
                throw new Error(`SKIP_GATE:${softReason}`);
        }
        let unsigned = buf;
        let tipNote = "";
        let tipInserted = false;
        if (templateTipsHolder.current) {
            // Tip sudah di dalam template (Jito dan/atau Sender).
            tipInserted = templateTipsHolder.current.length > 0 && jitoTipSol > 0;
            if (tipSolExec > 0) {
                tipNote =
                    ` · tip $${cfg.tipUsd} (${tipSolExec.toFixed(4)} SOL` +
                        (senderTipSol > 0
                            ? `, separuh Jito separuh Sender${senderTipSol >= 0.001 ? " Max" : " SWQoS"})`
                            : ")");
            }
        }
        else if (args.side === "beli" && tipSolExec > 0 && tipAccountsRef.current.length) {
            const tipAccount = tipAccountsRef.current[Math.floor(Math.random() * tipAccountsRef.current.length)] ?? "";
            const withTip = tipAccount
                ? addTipInstruction(unsigned, kp.publicKey, tipAccount, tipSolExec * 1e9)
                : null;
            if (withTip) {
                unsigned = withTip;
                tipInserted = true;
                tipNote = ` · tip $${cfg.tipUsd} (${tipSolExec.toFixed(4)} SOL)`;
            }
            else {
                tipNote = " · tip gagal disisipkan, lanjut tanpa tip";
            }
        }
        const signStarted = performance.now();
        const signed = await signSerializedTx(kp, unsigned);
        const signMs = Math.round(performance.now() - signStarted);
        const signedB64 = bytesToB64(signed);
        const urls = [...rpcUrls(), ...(cfg.useJito && tipSolExec > 0 ? [JITO_TX_URL] : [])];
        // Relay server ke RPC publik: browser sudah membalap
        // Helius + PublicNode + Jito, relay ke Helius yang sama
        // cuma mendobelkan request ke api-key yang sama (429).
        const relayUrl = PUBLIC_RPC;
        const sendParams = [
            signedB64,
            { encoding: "base64", skipPreflight: true, preflightCommitment: "processed", maxRetries: 0 },
        ];
        // Signature dihitung lokal dari transaksi bertanda tangan
        // (signature pertama), jadi jalur bundle yang membalas
        // bundleId tetap tahu signature-nya tanpa menunggu RPC.
        const localSignature = (() => {
            let at = 0;
            let count = 0;
            let shift = 0;
            for (;;) {
                const byte = signed[at++];
                if (byte === undefined)
                    return "";
                count |= (byte & 0x7f) << shift;
                if (!(byte & 0x80))
                    break;
                shift += 7;
            }
            return count > 0 ? base58Encode(signed.slice(at, at + 64)) : "";
        })();
        // BundleId yang diterima block engine (untuk cek status
        // bundle di jalur konfirmasi); terisi walau jalur lain
        // yang menang balapan broadcast.
        const bundleIds = [];
        const useBundle = cfg.batchBundle && cfg.useJito && tipInserted && !!localSignature;
        const sendBundleBrowser = async (url) => {
            const startedAt = performance.now();
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    jsonrpc: "2.0",
                    id: 1,
                    method: "sendBundle",
                    params: [[signedB64], { encoding: "base64" }],
                }),
                signal: AbortSignal.timeout(6000),
            });
            const data = (await res.json().catch(() => null));
            if (!res.ok || !data?.result) {
                throw new Error(`bundle ${rpcHost(url)}: ${data?.error?.message ?? `HTTP ${res.status}`}`);
            }
            bundleIds.push({ id: data.result, url });
            return {
                result: localSignature,
                host: `Jito bundle ${rpcHost(url).split(".")[0]}`,
                ms: Math.round(performance.now() - startedAt),
            };
        };
        const sendBundleServer = async () => {
            const r = await api.sendBundle({ txBase64: signedB64 });
            if (r.error || !r.bundleId)
                throw new Error(r.error || "bundle server gagal");
            if (r.url)
                bundleIds.push({ id: r.bundleId, url: r.url });
            return { result: localSignature, host: `server sendiri→Jito bundle ${r.region}`, ms: r.ms };
        };
        // Signature sama di semua jalur, jadi balapan aman (tidak
        // mungkin dobel beli): browser (Helius/PublicNode/Jito tx
        // + bundle multi-region) vs relay server sendiri.
        // Jalur Helius Sender: transaksi yang sama (tip Sender
        // sudah di dalam) dikirim ke Gatekeeper Sender dari
        // browser + relay server sendiri, dibalapkan jalur lain.
        // Tip >= 0,001 SOL = Sender Max (semua jalur + buffer
        // prioritas); di bawahnya jalur SWQoS saja.
        const useSender = !!templateTipsHolder.current && senderTipSol > 0 && !!localSignature;
        const senderSwqosOnly = senderTipSol < 0.001;
        const sendSenderBrowser = async () => {
            const startedAt = performance.now();
            const res = await fetch(`https://beta.helius-rpc.com/fast?api-key=${encodeURIComponent(heliusApiKey)}` +
                (senderSwqosOnly ? "&swqos_only=true" : ""), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    jsonrpc: "2.0",
                    id: 1,
                    method: "sendTransaction",
                    params: sendParams,
                }),
                signal: AbortSignal.timeout(6000),
            });
            const data = (await res.json().catch(() => null));
            if (!res.ok || !data?.result) {
                throw new Error(`Helius Sender: ${data?.error?.message ?? `HTTP ${res.status}`}`);
            }
            return {
                result: data.result,
                host: `Helius Sender${senderSwqosOnly ? " SWQoS" : " Max"}`,
                ms: Math.round(performance.now() - startedAt),
            };
        };
        const sendSenderServer = async () => {
            const r = await api.sendSender({
                txBase64: signedB64,
                rpcUrl: stateRef.current.rpc,
                swqosOnly: senderSwqosOnly,
            });
            if (r.error || !r.signature)
                throw new Error(r.error || "Sender server gagal");
            return {
                result: r.signature,
                host: `server sendiri→Helius Sender${senderSwqosOnly ? " SWQoS" : " Max"}`,
                ms: r.ms,
            };
        };
        const broadcast = async () => {
            try {
                return await Promise.any([
                    rpcDirect(urls, "sendTransaction", sendParams, 6000),
                    rpcViaServer(relayUrl, "sendTransaction", sendParams),
                    ...(useBundle
                        ? [...JITO_BUNDLE_URLS.map((u) => sendBundleBrowser(u)), sendBundleServer()]
                        : []),
                    ...(useSender ? [sendSenderBrowser(), sendSenderServer()] : []),
                ]);
            }
            catch (e) {
                throw new Error(errText(e));
            }
        };
        let sent;
        try {
            sent = await broadcast();
        }
        catch {
            sent = await broadcast();
        }
        const signature = String(sent.result ?? "");
        if (!signature)
            throw new Error("Broadcast tidak memberi signature.");
        const totalMs = Math.round(performance.now() - t0);
        const detectMs = args.detectedAt ? Math.max(0, Date.now() - args.detectedAt) : null;
        const timing = `buat ${buildMs}ms via ${built.via} · tanda tangan ${signMs}ms${tipNote}${useBundle ? " · batch bundle" : ""}${useSender ? " · race Sender" : ""} · broadcast ${sent.ms}ms via ${sent.host}` +
            ` · total ${fmtSec(totalMs)}` +
            (detectMs !== null ? ` · deteksi→terkirim ${fmtSec(detectMs)}` : "");
        // Konfirmasi onchain menyusul di background, dua jalur
        // dibalapkan TANPA Helius (nol kuota/429):
        // 1) long-poll server sendiri (confirmTx): server mengecek
        //    getSignatureStatuses pipelined tiap ±100ms ke RPC
        //    publik, HP cukup satu request menunggu;
        // 2) polling browser langsung ke PublicNode: cek pertama
        //    150ms sesudah broadcast, lalu tiap ±350ms.
        // Dulu: tidur 800–1200ms + RTT serial dari HP, dan ukur
        // slot landing memblokir status confirmed — itu delay-nya.
        // Posisi buy hanya terbuka setelah "confirmed" + token
        // terbukti masuk dompet.
        const broadcastAt = Date.now();
        const confirmation = (async () => {
            let done = false;
            let processedLogged = false;
            const logProcessed = (source) => {
                if (processedLogged || done)
                    return;
                processedLogged = true;
                addLog(`📥 ${args.side} ${args.symbol} masuk blok (processed) ${fmtSec(Date.now() - broadcastAt)} sesudah broadcast via ${source}, menunggu confirmed…`);
            };
            const finish = (status, source) => {
                if (done)
                    return status;
                done = true;
                if (status === "failed") {
                    addLog(`⚠️ ${args.side} ${args.symbol} GAGAL di chain · ${short(signature)} (hanya fee terpakai)`);
                }
                else {
                    const confirmMs = args.detectedAt ? Math.max(0, Date.now() - args.detectedAt) : null;
                    addLog(`✓ ${args.side} ${args.symbol} terkonfirmasi ${fmtSec(Date.now() - broadcastAt)} sesudah broadcast via ${source}${confirmMs !== null ? ` · deteksi→terkonfirmasi ${fmtSec(confirmMs)}` : ""} · ${short(signature)}`);
                    if (args.side === "beli")
                        measureLanding();
                }
                void refreshBalance();
                return status;
            };
            // Ukur slot landing di BACKGROUND: tidak lagi memblokir
            // status confirmed/posisi terbuka/cek TP seperti dulu.
            const measureLanding = () => {
                void (async () => {
                    try {
                        const readTx = () => Promise.any([
                            rpcDirect([PUBLIC_RPC], "getTransaction", [signature, { commitment: "confirmed", maxSupportedTransactionVersion: 1, encoding: "json" }], 6000),
                            rpcViaServer(relayUrl, "getTransaction", [
                                signature,
                                { commitment: "confirmed", maxSupportedTransactionVersion: 1, encoding: "json" },
                            ]),
                        ]);
                        const readSigs = () => Promise.any([
                            rpcDirect([PUBLIC_RPC], "getSignaturesForAddress", [args.mint, { limit: 1000, commitment: "confirmed" }], 6000),
                            rpcViaServer(relayUrl, "getSignaturesForAddress", [
                                args.mint,
                                { limit: 1000, commitment: "confirmed" },
                            ]),
                        ]);
                        const [tx, sigs] = await Promise.all([readTx(), readSigs()]);
                        const list = sigs.result ?? [];
                        const index = list.findIndex((x) => x.signature === signature);
                        const slot = Number(tx.result?.slot ?? 0);
                        const creationSlot = list[list.length - 1]?.slot ?? 0;
                        if (slot > 0) {
                            addLog(`🏁 ${args.symbol} landing slot ${slot.toLocaleString("id-ID")}` +
                                (creationSlot ? ` · +${slot - creationSlot} slot dari pembuatan` : "") +
                                (index >= 0
                                    ? ` · ${list.length - 1 - index} tx token sebelum kita (create + pembeli lebih dulu)`
                                    : ""));
                        }
                    }
                    catch {
                        /* ukuran slot gagal dibaca, transaksi tetap sah */
                    }
                })();
            };
            // Jalur server: long-poll pertama kembali begitu
            // processed (sinyal awal), berikutnya tunggu confirmed.
            // Belum terlihat ±4 dtk: broadcast ulang tx yang sama
            // sekali (signature sama, aman) lalu lanjut menunggu.
            const serverLane = (async () => {
                try {
                    const first = await api.confirmTx({
                        signature,
                        waitMs: 4000,
                        returnOnProcessed: true,
                    });
                    if (done)
                        return null;
                    if (first.status === "confirmed" || first.status === "failed") {
                        return finish(first.status, first.source || "server sendiri");
                    }
                    if (first.status === "processed") {
                        logProcessed(first.source || "server sendiri");
                    }
                    else {
                        addLog(`🔁 ${args.side} ${args.symbol} belum terlihat di chain ±4 dtk, broadcast ulang transaksi yang sama…`);
                        await broadcast().catch(() => { });
                    }
                    const second = await api.confirmTx({
                        signature,
                        waitMs: 15000,
                        returnOnProcessed: false,
                    });
                    if (done)
                        return null;
                    if (second.status === "confirmed" || second.status === "failed") {
                        return finish(second.status, second.source || "server sendiri");
                    }
                    if (second.status === "processed")
                        logProcessed(second.source || "server sendiri");
                }
                catch {
                    /* jalur browser tetap jalan */
                }
                return null;
            })();
            // Jalur browser: PublicNode langsung, cek pertama cepat,
            // berhenti bila jalur browser terbukti mati (3x gagal).
            const browserLane = (async () => {
                let failures = 0;
                await new Promise((r) => setTimeout(r, 80));
                while (!done && Date.now() - broadcastAt < 25_000) {
                    try {
                        const st = await rpcDirect([PUBLIC_RPC], "getSignatureStatuses", [[signature], { searchTransactionHistory: false }], 2500);
                        failures = 0;
                        const value = st.result?.value?.[0];
                        if (value?.err)
                            return finish("failed", "browser · PublicNode");
                        if (value?.confirmationStatus === "confirmed" ||
                            value?.confirmationStatus === "finalized") {
                            return finish("confirmed", "browser · PublicNode");
                        }
                        if (value?.confirmationStatus === "processed") {
                            logProcessed("browser · PublicNode");
                        }
                    }
                    catch {
                        failures++;
                        if (failures >= 3)
                            return null;
                    }
                    await new Promise((r) => setTimeout(r, 180));
                }
                return null;
            })();
            // Jalur status bundle Jito: getInflightBundleStatuses
            // bisa bilang "Landed" (masuk blok) sebelum RPC publik
            // membaca processed. Hanya sinyal awal di log; status
            // confirmed tetap dari getSignatureStatuses.
            const bundleLane = (async () => {
                if (!useBundle)
                    return null;
                await new Promise((r) => setTimeout(r, 250));
                while (!done && Date.now() - broadcastAt < 10_000) {
                    const known = [...bundleIds];
                    if (known.length) {
                        try {
                            const first = known[0];
                            if (!first)
                                break;
                            const res = await fetch(first.url, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    jsonrpc: "2.0",
                                    id: 1,
                                    method: "getInflightBundleStatuses",
                                    params: [known.map((b) => b.id)],
                                }),
                                signal: AbortSignal.timeout(3000),
                            });
                            const data = (await res.json().catch(() => null));
                            const landed = (data?.result?.value ?? []).find((v) => v?.status === "Landed");
                            if (landed) {
                                logProcessed(`Jito bundle landed${landed.landed_slot ? ` slot ${landed.landed_slot.toLocaleString("id-ID")}` : ""}`);
                                return null;
                            }
                        }
                        catch {
                            return null;
                        }
                    }
                    await new Promise((r) => setTimeout(r, 300));
                }
                return null;
            })();
            void bundleLane;
            const winner = await Promise.race([
                serverLane.then((r) => r ?? new Promise(() => { })),
                browserLane.then((r) => r ?? new Promise(() => { })),
                new Promise((r) => setTimeout(() => r(null), 25_000)),
            ]);
            if (winner)
                return winner;
            done = true;
            addLog(`⏳ ${args.side} ${args.symbol} belum terkonfirmasi ±25 dtk · ${short(signature)} cek Solscan`);
            return "timeout";
        })();
        return { signature, timing, confirmation };
    }, [addLog, refreshBalance, rpcUrls, ensureSolUsd]);
    // Cache blockhash segar (refresh background 10 detik selama
    // wallet terbuka): hot path send nol RPC baca, pola zero-RPC
    // dari referensi under-100ms. Blockhash berlaku ±150 slot,
    // cache <10 detik aman dipakai.
    useEffect(() => {
        if (!keypair)
            return;
        let alive = true;
        const refresh = async () => {
            try {
                // Blockhash dari RPC publik saja tiap 10 detik (berlaku
                // ±60 detik): dulu tiap 2 detik membalap browser Helius
                // + relay Helius, ikut memicu 429.
                const bh = await rpcViaServer(PUBLIC_RPC, "getLatestBlockhash", [
                    { commitment: "confirmed" },
                ]);
                const value = bh.result?.value?.blockhash ?? "";
                if (alive && value)
                    blockhashCacheRef.current = { value, at: Date.now() };
            }
            catch {
                /* cache lama tetap dipakai selama <10 detik */
            }
        };
        void refresh();
        const id = setInterval(() => void refresh(), 10_000);
        return () => {
            alive = false;
            clearInterval(id);
        };
    }, [keypair, rpcUrls]);
    // --- Send SOL / Send token: transaksi legacy dibuat lokal,
    // tanda tangan lokal, broadcast RPC pengguna + PublicNode ---
    const buildAndSend = useCallback(async (ixs) => {
        const kp = stateRef.current.keypair;
        if (!kp)
            throw new Error("Wallet masih terkunci.");
        const relayUrl = PUBLIC_RPC;
        let blockhash = Date.now() - blockhashCacheRef.current.at < 10_000 ? blockhashCacheRef.current.value : "";
        if (!blockhash) {
            const bh = await Promise.any([
                rpcDirect([PUBLIC_RPC], "getLatestBlockhash", [{ commitment: "confirmed" }], 8000),
                rpcViaServer(relayUrl, "getLatestBlockhash", [{ commitment: "confirmed" }]),
            ]).catch((e) => {
                throw new Error(errText(e));
            });
            blockhash = bh.result?.value?.blockhash ?? "";
        }
        if (!blockhash)
            throw new Error("Gagal ambil blockhash, coba lagi.");
        // Urutan akun Solana: signer writable, signer readonly,
        // non-signer writable, non-signer readonly. Payer pertama.
        const merged = new Map();
        const touch = (pubkey, signer, writable) => {
            const cur = merged.get(pubkey) ?? { signer: false, writable: false };
            cur.signer = cur.signer || signer;
            cur.writable = cur.writable || writable;
            merged.set(pubkey, cur);
        };
        touch(kp.publicKey, true, true);
        for (const ix of ixs) {
            touch(ix.program, false, false);
            for (const a of ix.accounts)
                touch(a.pubkey, !!a.signer, !!a.writable);
        }
        const rank = (v) => v.signer ? (v.writable ? 0 : 1) : v.writable ? 2 : 3;
        const keys = [...merged.entries()]
            .sort((a, b) => {
            if (a[0] === kp.publicKey)
                return -1;
            if (b[0] === kp.publicKey)
                return 1;
            return rank(a[1]) - rank(b[1]);
        })
            .map(([pubkey]) => pubkey);
        const numSigners = keys.filter((k) => merged.get(k)?.signer).length;
        const numReadonlySigned = keys.filter((k) => merged.get(k)?.signer && !merged.get(k)?.writable).length;
        const numReadonlyUnsigned = keys.filter((k) => !merged.get(k)?.signer && !merged.get(k)?.writable).length;
        const compact = (value) => {
            const out = [];
            let v = value;
            for (;;) {
                const byte = v & 0x7f;
                v >>= 7;
                if (v === 0) {
                    out.push(byte);
                    break;
                }
                out.push(byte | 0x80);
            }
            return out;
        };
        const parts = [numSigners, numReadonlySigned, numReadonlyUnsigned];
        parts.push(...compact(keys.length));
        for (const k of keys)
            parts.push(...base58Decode(k));
        parts.push(...base58Decode(blockhash));
        parts.push(...compact(ixs.length));
        for (const ix of ixs) {
            parts.push(keys.indexOf(ix.program), ...compact(ix.accounts.length));
            for (const a of ix.accounts)
                parts.push(keys.indexOf(a.pubkey));
            parts.push(...compact(ix.data.length), ...ix.data);
        }
        const message = new Uint8Array(parts);
        const unsigned = new Uint8Array(1 + 64 + message.length);
        unsigned[0] = 1;
        unsigned.set(message, 65);
        const signed = await signSerializedTx(kp, unsigned);
        const sendParams = [
            bytesToB64(signed),
            { encoding: "base64", skipPreflight: false, preflightCommitment: "confirmed" },
        ];
        const sent = await Promise.any([
            rpcDirect(rpcUrls(), "sendTransaction", sendParams, 10000),
            rpcViaServer(relayUrl, "sendTransaction", sendParams),
        ]).catch((e) => {
            throw new Error(errText(e));
        });
        const signature = String(sent.result ?? "");
        if (!signature)
            throw new Error("Broadcast tidak memberi signature.");
        return signature;
    }, [rpcUrls]);
    const sendSol = useCallback(async () => {
        const kp = stateRef.current.keypair;
        if (!kp)
            return;
        const to = sendSolForm.to.trim();
        const lamports = parseDecimalToRaw(sendSolForm.amount, 9);
        if (!isValidSolanaAddress(to)) {
            setError("Alamat tujuan SOL tidak valid (harus alamat Solana base58).");
            return;
        }
        if (to === kp.publicKey) {
            setError("Alamat tujuan sama dengan dompet sendiri.");
            return;
        }
        if (!lamports || lamports <= 0n) {
            setError("Jumlah SOL tidak valid.");
            return;
        }
        if (balance !== null && lamports > BigInt(Math.floor(balance * 1e9))) {
            setError(`Saldo cuma ${balance.toFixed(4)} SOL, tidak cukup untuk kirim segitu + fee.`);
            return;
        }
        setBusy("send-sol");
        setError("");
        try {
            const data = new Uint8Array(12);
            const view = new DataView(data.buffer);
            view.setUint32(0, 2, true); // SystemProgram::Transfer
            view.setBigUint64(4, lamports, true);
            const signature = await buildAndSend([
                {
                    program: SYSTEM_PROGRAM,
                    accounts: [
                        { pubkey: kp.publicKey, signer: true, writable: true },
                        { pubkey: to, writable: true },
                    ],
                    data,
                },
            ]);
            addLog(`📤 Send ${sendSolForm.amount} SOL ke ${short(to)} terkirim · ${short(signature)}`);
            setNotice(`📤 ${sendSolForm.amount} SOL terkirim ke ${short(to)} · tx ${short(signature)}`);
            setSendSolForm({ to: "", amount: "", confirm: false });
            setSendSolOpen(false);
            setTimeout(() => void refreshWalletInfo(true), 1500);
        }
        catch (e) {
            setError(`Send SOL gagal: ${errText(e)}`);
            addLog(`❌ Send SOL gagal: ${errText(e)}`);
        }
        finally {
            setBusy("");
        }
    }, [addLog, balance, buildAndSend, refreshWalletInfo, sendSolForm]);
    const sendToken = useCallback(async (token) => {
        const kp = stateRef.current.keypair;
        if (!kp)
            return;
        const to = tokenSendForm.to.trim();
        const raw = parseDecimalToRaw(tokenSendForm.amount, token.decimals);
        const label = token.symbol || short(token.mint);
        if (!isValidSolanaAddress(to)) {
            setError("Alamat tujuan token tidak valid (harus alamat Solana base58).");
            return;
        }
        if (to === kp.publicKey) {
            setError("Alamat tujuan sama dengan dompet sendiri.");
            return;
        }
        if (!raw || raw <= 0n) {
            setError(`Jumlah ${label} tidak valid.`);
            return;
        }
        if (raw > BigInt(token.amountRaw || "0")) {
            setError(`Saldo ${label} cuma ${fmtAmount(token.amountUi)}, tidak cukup.`);
            return;
        }
        if (!token.tokenAccount) {
            setError("Akun token sumber tidak terbaca, ketuk Refresh dompet lalu coba lagi.");
            return;
        }
        setBusy(`send-${token.mint}`);
        setError("");
        try {
            const destAta = await deriveAssociatedTokenAddress(to, token.mint, token.programId);
            const ixs = [];
            // Buat ATA tujuan bila belum ada (idempotent: aman
            // walau ternyata sudah ada). Biaya rent ±0,002 SOL.
            let destExists = false;
            try {
                const info = await rpcDirect([PUBLIC_RPC], "getAccountInfo", [destAta, { commitment: "confirmed", encoding: "base64", dataSlice: { offset: 0, length: 0 } }], 8000);
                destExists = !!info.result?.value;
            }
            catch {
                destExists = false;
            }
            if (!destExists) {
                ixs.push({
                    program: ATA_PROGRAM,
                    accounts: [
                        { pubkey: kp.publicKey, signer: true, writable: true },
                        { pubkey: destAta, writable: true },
                        { pubkey: to },
                        { pubkey: token.mint },
                        { pubkey: SYSTEM_PROGRAM },
                        { pubkey: token.programId },
                    ],
                    data: new Uint8Array([1]), // CreateIdempotent
                });
            }
            const data = new Uint8Array(10);
            data[0] = 12; // TransferChecked
            new DataView(data.buffer).setBigUint64(1, raw, true);
            data[9] = token.decimals;
            ixs.push({
                program: token.programId,
                accounts: [
                    { pubkey: token.tokenAccount, writable: true },
                    { pubkey: token.mint },
                    { pubkey: destAta, writable: true },
                    { pubkey: kp.publicKey, signer: true },
                ],
                data,
            });
            const signature = await buildAndSend(ixs);
            addLog(`📤 Send ${tokenSendForm.amount} ${label} ke ${short(to)} terkirim${destExists ? "" : " (akun token tujuan dibuat, rent ±0,002 SOL)"} · ${short(signature)}`);
            setNotice(`📤 ${tokenSendForm.amount} ${label} terkirim ke ${short(to)} · tx ${short(signature)}`);
            setTokenSendForm({ to: "", amount: "", confirm: false });
            setTokenPanel(null);
            setTimeout(() => void refreshWalletInfo(true), 1500);
        }
        catch (e) {
            setError(`Send ${label} gagal: ${errText(e)}`);
            addLog(`❌ Send ${label} gagal: ${errText(e)}`);
        }
        finally {
            setBusy("");
        }
    }, [addLog, buildAndSend, refreshWalletInfo, rpcUrls, tokenSendForm]);
    const sellWalletToken = useCallback(async (token, pct) => {
        const label = token.symbol || short(token.mint);
        const amount = (token.amountUi * pct) / 100;
        if (!(amount > 0))
            return;
        setBusy(`sell-${token.mint}`);
        setError("");
        try {
            addLog(`💰 Sell ${label} ${pct}% (${fmtAmount(amount)})…`);
            const r = await execute({
                mint: token.mint,
                symbol: label,
                side: "jual",
                amount,
                denominatedInSol: false,
            });
            addLog(`✅ Sell ${label} ${pct}% terkirim · ${r.timing} · ${short(r.signature)}`);
            setNotice(`✅ Sell ${label} ${pct}% terkirim · tx ${short(r.signature)}`);
            if (pct >= 100) {
                setHoldings((prev) => prev.filter((h) => h.mint !== token.mint));
                setTokenPanel(null);
            }
            // Begitu terkonfirmasi, panel Dompet langsung
            // diperbarui (token hilang/berkurang detik itu juga),
            // bukan menunggu timer/refresh berkala.
            void r.confirmation.then((result) => {
                if (result === "confirmed") {
                    setWalletTokens((prev) => pct >= 100
                        ? prev.filter((t) => t.mint !== token.mint)
                        : prev.map((t) => t.mint === token.mint
                            ? { ...t, amountUi: Math.max(0, t.amountUi - amount) }
                            : t));
                }
                void refreshWalletInfo(true);
            });
        }
        catch (e) {
            setError(`Sell ${label} gagal: ${errText(e)}`);
            addLog(`❌ Sell ${label} gagal: ${errText(e)}`);
        }
        finally {
            setBusy("");
        }
    }, [addLog, execute, refreshWalletInfo]);
    // Verdict sinyal rug dari cache background (top holder/
    // bundle, likuiditas tipis, dev sell cepat). Sinkron,
    // buy tidak pernah menunggu ceknya.
    const rugSignalSkip = useCallback((coin, cfgOverride) => {
        const cfg = cfgOverride ?? effectiveFilterCfg(stateRef.current.config);
        const sig = rugSignalsRef.current.get(coin.mint);
        if (!sig)
            return "";
        if (cfg.maxTopHolderPct > 0 && sig.topHolderPct > cfg.maxTopHolderPct) {
            return `top holder ${sig.topHolderPct.toFixed(0)}% > ${cfg.maxTopHolderPct}% (bundle)`;
        }
        if (cfg.maxTop10Pct > 0 && sig.top10Pct > cfg.maxTop10Pct) {
            return `top 10 holder ${sig.top10Pct.toFixed(0)}% > ${cfg.maxTop10Pct}% (bundle)`;
        }
        const rate = stateRef.current.solUsd;
        if (cfg.minLiquidityUsd > 0 &&
            rate > 0 &&
            sig.liquiditySol >= 0 &&
            sig.liquiditySol * rate < cfg.minLiquidityUsd) {
            return `likuiditas $${(sig.liquiditySol * rate).toFixed(0)} < $${cfg.minLiquidityUsd}`;
        }
        if (cfg.skipDevSellFast &&
            (coin.devBuySol ?? 0) > 0.05 &&
            sig.devTokenPct >= 0 &&
            sig.devTokenPct < 0.1) {
            return "dev sudah sell cepat (saldo token dev habis)";
        }
        return "";
    }, []);
    // Cek sinyal rug background sejak koin tampil di feed
    // (maks 4 bersamaan, dedupe per mint). Tidak menahan
    // deteksi/buy; verdict yang siap dipakai passesFilter +
    // soft gate buyCoin.
    const prefetchRugSignals = useCallback((coin) => {
        const cfg = effectiveFilterCfg(stateRef.current.config);
        // Jalan juga saat filter OFF bila sell langsung aktif:
        // sinyal top holder harus sudah siap sesudah buy supaya
        // sell bisa jalan di detik yang sama. Tetap background.
        if (!cfg.filtersOn && !cfg.instantSellTopHolder)
            return;
        if (coin.mayhem === true && !cfg.instantSellTopHolder)
            return;
        if (!cfg.instantSellTopHolder && antiRugLevelOf(cfg) !== "hard" && !v2Active(cfg) && !v3Active(cfg) &&
            !(cfg.maxTopHolderPct > 0 || cfg.maxTop10Pct > 0 || cfg.minLiquidityUsd > 0 || cfg.skipDevSellFast)) {
            return;
        }
        const cached = rugSignalsRef.current.get(coin.mint);
        if (cached && Date.now() - cached.at < 15_000)
            return;
        if (rugInFlightRef.current.has(coin.mint) || rugInFlightRef.current.size >= 4)
            return;
        rugInFlightRef.current.add(coin.mint);
        void api
            .checkRugSignals({
            mint: coin.mint,
            ...(coin.dev ? { dev: coin.dev } : {}),
            rpcUrl: stateRef.current.rpc,
        })
            .then((r) => {
            if (!r.error && r.topHolderPct >= 0) {
                rugSignalsRef.current.set(coin.mint, {
                    topHolderPct: r.topHolderPct,
                    top10Pct: r.top10Pct,
                    liquiditySol: r.liquiditySol,
                    devTokenPct: r.devTokenPct,
                    at: Date.now(),
                });
                if (rugSignalsRef.current.size > 200) {
                    const oldest = rugSignalsRef.current.keys().next().value;
                    if (oldest)
                        rugSignalsRef.current.delete(oldest);
                }
                // Alarm feed langsung merah begitu verdict rug
                // siap, tidak menunggu render berikutnya.
                setCoins((prev) => prev.some((c) => c.mint === coin.mint) ? [...prev] : prev);
                checksRetryRef.current?.(coin.mint);
            }
        })
            .catch(() => { })
            .finally(() => rugInFlightRef.current.delete(coin.mint));
    }, [rugSignalSkip]);
    const ensureRugSignals = useCallback(async (coin) => {
        const cached = rugSignalsRef.current.get(coin.mint);
        if (cached && Date.now() - cached.at < 15_000)
            return cached;
        try {
            const r = await api.checkRugSignals({
                mint: coin.mint,
                ...(coin.dev ? { dev: coin.dev } : {}),
                rpcUrl: stateRef.current.rpc,
            });
            if (!r.error && r.topHolderPct >= 0) {
                const sig = {
                    topHolderPct: r.topHolderPct,
                    top10Pct: r.top10Pct,
                    liquiditySol: r.liquiditySol,
                    devTokenPct: r.devTokenPct,
                    at: Date.now(),
                };
                rugSignalsRef.current.set(coin.mint, sig);
                setCoins((prev) => prev.some((c) => c.mint === coin.mint) ? [...prev] : prev);
                return sig;
            }
        } catch { /* fail-closed di gate HARD */ }
        return cached ?? null;
    }, []);
    const ensureSocials = useCallback((coin) => {
        const cached = socialsRef.current.get(coin.mint);
        if (cached?.checked)
            return Promise.resolve(cached);
        const flying = socialInFlightRef.current.get(coin.mint);
        if (flying)
            return flying;
        const job = (async () => {
            try {
                const r = await api.tokenSocials({ mint: coin.mint, uri: coin.uri ?? "" });
                const socials = {
                    twitter: r.twitter || "",
                    telegram: r.telegram || "",
                    website: r.website || "",
                    checked: Boolean(r.checked),
                };
                if (socials.checked)
                    socialsRef.current.set(coin.mint, socials);
                setCoins((prev) => prev.map((c) => c.mint === coin.mint ? { ...c, socials } : c));
                checksRetryRef.current?.(coin.mint);
                return socials;
            } catch {
                return cached ?? { twitter: "", telegram: "", website: "", checked: false };
            } finally {
                socialInFlightRef.current.delete(coin.mint);
            }
        })();
        socialInFlightRef.current.set(coin.mint, job);
        return job;
    }, []);
    const prefetchSocials = useCallback((coin) => {
        if (socialsRef.current.get(coin.mint)?.checked)
            return;
        if (socialInFlightRef.current.has(coin.mint) || socialInFlightRef.current.size >= 4)
            return;
        void ensureSocials(coin);
    }, [ensureSocials]);
    // --- Mode trial: preview onchain + jeda latency real ---
    // Buy/sell trial tidak broadcast apa pun. Urutannya meniru
    // transaksi real: preview onchain saat terdeteksi, tunggu
    // selama latency transaksi real (ms), lalu preview onchain
    // DIULANG dan hasil (token diterima / SOL keluar + saldo
    // virtual) disesuaikan ke estimasi terbaru — harga yang
    // bergerak selama jeda (pembeli lain masuk duluan) ikut
    // terhitung, bukan harga ideal saat deteksi.
    // History real persisten (terpisah dari trial): dicatat
    // saat posisi real close (TP/SL/hold, sell manual, sell
    // langsung) lengkap pola harga per 3 detik + filter yang
    // dipakai. PnL USD/% estimasi dari harga terakhir terbaca
    // saat sell terkirim (hasil onchain persis cek Solscan).
    const recordRealHistory = useCallback((h, reason) => {
        const entry = h.entryPriceSol > 0 ? h.entryPriceSol : 0;
        const last = h.lastPriceSol > 0 ? h.lastPriceSol : entry;
        const pnlPct = typeof h.roiPct === "number" ? h.roiPct : entry > 0 && last > 0 ? (last / entry - 1) * 100 : 0;
        const pnlSol = (h.amountSol ?? 0) * (pnlPct / 100);
        const rate = stateRef.current.solUsd;
        const record = {
            symbol: h.symbol,
            mint: h.mint,
            pnlSol,
            pnlPct,
            pnlUsd: rate > 0 ? pnlSol * rate : (h.amountUsd ?? 0) * (pnlPct / 100),
            reason,
            at: Date.now(),
            openedAt: h.at ?? null,
            amountUsd: h.amountUsd ?? 0,
            entryPriceSol: entry,
            exitPriceSol: last,
            entryMcapUsd: Number(h.entryMcapUsd) > 0 ? Number(h.entryMcapUsd) : mcapUsdFromPrice(entry, rate),
            exitMcapUsd: mcapUsdFromPrice(last, rate),
            priceTrail: trailWithSample(h.priceTrail, h.at ?? Date.now(), last, entry),
            filtersUsed: h.filtersUsed ?? null,
        };
        const next = [record, ...realHistoryRef.current].slice(0, 100);
        realHistoryRef.current = next;
        setRealHistory(next);
        void persistLocal(REAL_HISTORY_KEY, JSON.stringify(next));
    }, [persistLocal]);
    const updateTrial = useCallback((next, persist = true) => {
        trialRef.current = next;
        setTrial(next);
        if (persist) {
            void persistLocal(TRIAL_KEY, next
                ? JSON.stringify({
                    ...next,
                    positions: next.positions.map((h) => ({ ...h, selling: false })),
                })
                : null);
        }
    }, [persistLocal]);
    const trialLatencyMsFor = useCallback((side) => {
        const cfg = trialConfigRef.current;
        if (cfg.trialLatencyMs > 0)
            return Math.round(cfg.trialLatencyMs);
        // Model latency real: buat transaksi (template lokal
        // ±10ms / PumpPortal ±350ms terukur) + tanda tangan
        // ±5ms + broadcast balapan ±150ms + landing 1 slot
        // Solana ±215ms. Sell selalu PumpPortal (tidak ada
        // template sell).
        return side === "beli" && cfg.templateBuy ? 380 : 720;
    }, []);
    const ensureTrialAccount = useCallback(async () => {
        const existing = trialRef.current;
        if (existing)
            return existing;
        const rate = await ensureSolUsd();
        if (!(rate > 0)) {
            throw new Error("Kurs SOL/USD belum terbaca, saldo awal trial belum bisa dibuat.");
        }
        const startUsd = trialConfigRef.current.trialStartUsd;
        const startSol = startUsd / rate;
        const account = {
            startUsd,
            startSol,
            cashSol: startSol,
            realizedPnlSol: 0,
            trades: 0,
            wins: 0,
            startedAt: Date.now(),
            positions: [],
            history: [],
            sniped: [],
        };
        updateTrial(account);
        addLog(`🧪 Akun trial dibuat: saldo awal $${startUsd} (≈ ${startSol.toFixed(4)} SOL @ $${rate.toFixed(2)}).`);
        return account;
    }, [addLog, ensureSolUsd, updateTrial]);
    const resetTrial = useCallback(async () => {
        const rate = await ensureSolUsd();
        if (!(rate > 0)) {
            setError("Kurs SOL/USD belum terbaca, reset trial ditunda.");
            return;
        }
        const startUsd = trialConfigRef.current.trialStartUsd;
        const startSol = startUsd / rate;
        trialSpentRef.current = 0;
        setTrialSpent(0);
        updateTrial({
            startUsd,
            startSol,
            cashSol: startSol,
            realizedPnlSol: 0,
            trades: 0,
            wins: 0,
            startedAt: Date.now(),
            positions: [],
            history: trialHistoryRef.current,
            sniped: [],
        });
        addLog(`🧪 Trial direset: saldo awal $${startUsd} (≈ ${startSol.toFixed(4)} SOL @ $${rate.toFixed(2)}), posisi kosong. History + ringkasan detail order tetap tersimpan (hapus hanya lewat tombol Hapus history).`);
    }, [addLog, ensureSolUsd, updateTrial]);
    // Preview onchain dengan retry singkat: curve koin yang
    // baru lahir kadang belum terbaca RPC publik di percobaan
    // pertama; retry-nya sendiri bagian dari jeda landing.
    const trialPreviewRetry = useCallback(async (args) => {
        let lastError = "";
        for (let attempt = 0; attempt < 3; attempt++) {
            if (attempt > 0) {
                await new Promise((r) => setTimeout(r, 350));
            }
            const r = await api
                .trialPreview({
                mint: args.mint,
                side: args.side,
                amountSol: args.amountSol ?? 0,
                tokenAmountUi: args.tokenAmountUi ?? 0,
                slippagePct: trialConfigRef.current.slippage,
            })
                .catch(() => null);
            if (r && !r.error)
                return r;
            lastError = r?.error || "preview onchain gagal dihubungi";
            if (/complete\/migrasi/.test(lastError))
                break;
        }
        throw new Error(lastError);
    }, []);
    const trialSell = useCallback(async (h, reason) => {
        if (trialSellingRef.current.has(h.mint))
            return;
        trialSellingRef.current.add(h.mint);
        const markSelling = (selling) => {
            const cur = trialRef.current;
            if (!cur)
                return;
            updateTrial({
                ...cur,
                positions: cur.positions.map((x) => x.mint === h.mint ? { ...x, selling } : x),
            }, false);
        };
        markSelling(true);
        try {
            const cfg = trialConfigRef.current;
            const tokenAmountUi = h.tokenAmountUi ?? 0;
            if (!(tokenAmountUi > 0))
                throw new Error("jumlah token trial 0");
            const latencyMs = trialLatencyMsFor("jual");
            const t0 = Date.now();
            // Kurs + preview onchain jalan PARALEL dengan jeda
            // latency, dan semuanya berbatas waktu: dulu preview
            // ditunggu berurutan tanpa batas (RPC publik 6 dtk +
            // cadangan 6 dtk, retry 3x) sehingga tombol Jual
            // stuck "Menjual…" puluhan detik (GOAT, 2026-12-28).
            const ratePromise = Promise.race([
                ensureSolUsd().catch(() => 0),
                new Promise((r) => setTimeout(() => r(0), 1_500)),
            ]);
            const previewArgs = {
                mint: h.mint,
                side: "jual",
                amountSol: 0,
                tokenAmountUi,
                slippagePct: cfg.slippage,
            };
            const firstPreview = api.trialPreview(previewArgs).catch(() => null);
            const waitMs = Math.max(0, latencyMs - (Date.now() - t0));
            if (waitMs > 0)
                await new Promise((r) => setTimeout(r, waitMs));
            // Preview pertama ditunggu maks 2,5 dtk sesudah jeda.
            let preview = await Promise.race([
                firstPreview,
                new Promise((r) => setTimeout(() => r(null), 2_500)),
            ]);
            if (preview && !preview.error && preview.solOut > 0) {
                // Harga sesudah jeda latency: preview ulang singkat
                // (maks 1,2 dtk); gagal/lambat = pakai preview awal.
                const again = await Promise.race([
                    api.trialPreview(previewArgs).catch(() => null),
                    new Promise((r) => setTimeout(() => r(null), 1_200)),
                ]);
                if (again && !again.error && again.solOut > 0)
                    preview = again;
            }
            const rate = await ratePromise;
            let solOut = 0;
            let feeSol = 0;
            let sourceNote = "";
            if (preview && !preview.error && preview.solOut > 0) {
                solOut = preview.solOut;
                feeSol = preview.feeSol;
            }
            const prioritySol = rate > 0
                ? cfg.priorityFeeUsd / rate
                : h.amountUsd > 0
                    ? cfg.priorityFeeUsd * (h.amountSol / h.amountUsd)
                    : 0;
            let netSol;
            if (solOut > 0) {
                netSol = Math.max(0, solOut - prioritySol - BASE_FEE_SOL);
            }
            else {
                // Preview onchain lambat/gagal (termasuk curve sudah
                // migrasi): jual trial tetap jalan pakai nilai jual
                // bersih terakhir yang tampil di ekuitas (exitSol
                // posisi terbaru) — hasil close sama dengan angka
                // yang dilihat pengguna, posisi tidak terkunci hanya
                // karena RPC publik lambat. Belum ada exitSol =
                // nilai spot terakhir dikurangi fee curve 1%.
                const latest = trialRef.current?.positions.find((x) => x.mint === h.mint) ?? h;
                if (latest.exitSol != null && latest.exitSol > 0) {
                    netSol = latest.exitSol;
                    feeSol = (tokenAmountUi * (latest.lastPriceSol ?? h.entryPriceSol)) * 0.01;
                    sourceNote =
                        " · preview onchain lambat/gagal, dijual pakai nilai jual bersih terakhir tampil";
                }
                else {
                    const priceSol = h.lastPriceSol ?? h.entryPriceSol;
                    if (!(priceSol > 0)) {
                        throw new Error(preview?.error || "preview onchain gagal dan harga terakhir belum terbaca");
                    }
                    const grossSol = tokenAmountUi * priceSol;
                    feeSol = grossSol * 0.01;
                    netSol = Math.max(0, grossSol - feeSol - prioritySol - BASE_FEE_SOL);
                    sourceNote =
                        " · preview onchain lambat/gagal, dijual pakai harga terakhir terbaca";
                }
            }
            const costSol = h.costSol ?? h.amountSol;
            const pnlSol = netSol - costSol;
            const pnlPct = costSol > 0 ? (pnlSol / costSol) * 100 : 0;
            const cur = trialRef.current;
            if (!cur)
                throw new Error("akun trial hilang");
            updateTrial({
                ...cur,
                cashSol: cur.cashSol + netSol,
                realizedPnlSol: cur.realizedPnlSol + pnlSol,
                trades: cur.trades + 1,
                wins: cur.wins + (pnlSol > 0 ? 1 : 0),
                positions: cur.positions.filter((x) => x.mint !== h.mint),
                history: trialHistoryRef.current,
            });
            {
                const nextHistory = [
                    {
                        symbol: h.symbol,
                        mint: h.mint,
                        pnlSol,
                        pnlPct,
                        pnlUsd: rate > 0 ? pnlSol * rate : (h.amountUsd ?? 0) * (pnlPct / 100),
                        reason,
                        at: Date.now(),
                        openedAt: h.at ?? null,
                        amountUsd: h.amountUsd ?? 0,
                        entryPriceSol: h.entryPriceSol ?? 0,
                        exitPriceSol: h.lastPriceSol ?? h.entryPriceSol ?? 0,
                        entryMcapUsd: Number(h.entryMcapUsd) > 0 ? Number(h.entryMcapUsd) : mcapUsdFromPrice(h.entryPriceSol, rate),
                        exitMcapUsd: mcapUsdFromPrice(h.lastPriceSol ?? h.entryPriceSol, rate),
                        priceTrail: trailWithSample((cur.positions.find((x) => x.mint === h.mint) ?? h).priceTrail, h.at ?? Date.now(), h.lastPriceSol ?? h.entryPriceSol, h.entryPriceSol),
                        filtersUsed: h.filtersUsed ?? null,
                    },
                    ...trialHistoryRef.current,
                ].slice(0, 100);
                trialHistoryRef.current = nextHistory;
                setTrialHistory(nextHistory);
                void persistLocal(TRIAL_HISTORY_KEY, JSON.stringify(nextHistory));
            }
            addLog(`🧪 TRIAL jual ${h.symbol} 100% (${reason}) · jeda latency ${latencyMs}ms${sourceNote} · masuk saldo ${netSol.toFixed(4)} SOL${rate > 0 ? ` (≈ $${(netSol * rate).toFixed(2)})` : ""} sesudah fee curve ${feeSol.toFixed(4)} + priority ${prioritySol.toFixed(4)} SOL · PnL ${pnlSol >= 0 ? "+" : ""}${pnlSol.toFixed(4)} SOL (${pnlPct >= 0 ? "+" : ""}${pnlPct.toFixed(1).replace(".", ",")}%) · kas trial ${(trialRef.current?.cashSol ?? 0).toFixed(4)} SOL · tanpa broadcast.`);
        }
        catch (e) {
            trialSellFailAtRef.current.set(h.mint, Date.now());
            markSelling(false);
            addLog(`❌ TRIAL jual ${h.symbol} gagal: ${errText(e)} — posisi trial tetap terbuka, dicoba lagi.`);
        }
        finally {
            trialSellingRef.current.delete(h.mint);
        }
    }, [addLog, ensureSolUsd, trialLatencyMsFor, updateTrial]);
    trialSellRef.current = trialSell;
    // Ikon asli token terbeli dimuat background sekali per mint
    // (termasuk posisi lama seperti GOAT yang belum punya ikon);
    // gagal = huruf awal tetap tampil, tidak dicoba berulang.
    const tokenImageTriedRef = useRef(new Set());
    useEffect(() => {
        const targets = [...(trial?.positions ?? []), ...holdings].filter((h) => !h.imageUrl && !tokenImageTriedRef.current.has(h.mint));
        for (const h of targets) {
            tokenImageTriedRef.current.add(h.mint);
            void api
                .tokenImage({ mint: h.mint, uri: h.metaUri ?? "" })
                .then((r) => {
                if (!r.imageUrl)
                    return;
                const cur = trialRef.current;
                if (cur?.positions.some((x) => x.mint === h.mint && !x.imageUrl)) {
                    updateTrial({
                        ...cur,
                        positions: cur.positions.map((x) => x.mint === h.mint ? { ...x, imageUrl: r.imageUrl } : x),
                    });
                }
                setHoldings((prev) => prev.some((x) => x.mint === h.mint && !x.imageUrl)
                    ? prev.map((x) => x.mint === h.mint ? { ...x, imageUrl: r.imageUrl } : x)
                    : prev);
            })
                .catch(() => { });
        }
    }, [trial, holdings, updateTrial]);
    // --- Edit saldo virtual semaunya, kapan saja ---
    // Kas trial sekarang diganti nominal USD pilihan;
    // posisi/history/sniped utuh, selisihnya dicatat sebagai
    // netDepositsSol supaya PnL tidak berubah gara-gara edit.
    const parseBalanceDraft = () => {
        const n = Number(balanceDraft.replace(/\s/g, "").replace(",", "."));
        return Number.isFinite(n) && n >= 0 && n <= 10_000_000 ? n : null;
    };
    const saveTrialCashEdit = async () => {
        const usd = parseBalanceDraft();
        if (usd === null) {
            setBalanceError("Isi nominal $0–$10.000.000, contoh 250.");
            return;
        }
        const cur = trialRef.current;
        if (!cur) {
            setBalanceError("Akun trial belum dibuat.");
            return;
        }
        setBalanceBusy(true);
        setBalanceError("");
        try {
            const rate = await ensureSolUsd();
            if (!(rate > 0)) {
                setBalanceError("Kurs SOL/USD belum terbaca, coba lagi sebentar.");
                return;
            }
            const latest = trialRef.current ?? cur;
            const cashSol = usd / rate;
            const next = {
                ...latest,
                cashSol,
                netDepositsSol: (latest.netDepositsSol ?? 0) + (cashSol - latest.cashSol),
            };
            updateTrial(next, false);
            const saved = await persistLocal(TRIAL_KEY, JSON.stringify({
                ...next,
                positions: next.positions.map((h) => ({ ...h, selling: false })),
            }));
            addLog(`✏️ Saldo kas trial diubah manual jadi $${usd} (≈ ${cashSol.toFixed(4)} SOL @ $${rate.toFixed(2)}). Posisi, history, dan PnL tidak berubah.`);
            if (!saved) {
                setBalanceError("Saldo sudah berubah di layar, tapi simpan ke server gagal — jangan tutup dulu, coba Simpan lagi.");
                return;
            }
            setBalanceEdit(false);
        }
        finally {
            setBalanceBusy(false);
        }
    };
    const trialBuyCoin = useCallback(async (coin, auto) => {
        if (buyingRef.current) {
            if (!auto) {
                notifySkip(`⏳ ${coin.symbol} belum terbeli: buy lain masih jalan, ketuk lagi sebentar lagi.`);
            }
            return;
        }
        buyingRef.current = true;
        try {
            const cfg = effectiveFilterCfg(trialConfigRef.current);
            const rate = await ensureSolUsd();
            if (!(rate > 0)) {
                throw new Error("Kurs SOL/USD belum terbaca, buy trial dibatalkan supaya nominal USD tidak salah konversi.");
            }
            const account = await ensureTrialAccount();
            const buySolExec = cfg.buyUsd / rate;
            const prioritySol = cfg.priorityFeeUsd / rate;
            const tipSol = cfg.useJito ? cfg.tipUsd / rate : 0;
            const costSol = buySolExec + prioritySol + tipSol + ATA_RENT_SOL + BASE_FEE_SOL;
            if (account.cashSol < costSol) {
                addLog(`⏭️ TRIAL ${coin.symbol} skip: saldo trial kurang — kas ${account.cashSol.toFixed(4)} SOL, butuh ${costSol.toFixed(4)} SOL (beli + fee/tip/rent). Naikkan saldo lewat ikon edit di dekat saldo trial.`);
                notifySkip(`⏭️ ${coin.symbol} tidak terbeli: saldo trial kurang.`);
                return;
            }
            const devVerdict = auto && cfg.filtersOn ? devRugVerdict(coin, cfg) : null;
            const latencyMs = trialLatencyMsFor("beli");
            addLog(`🧪 TRIAL ${auto ? "auto snipe" : "buy"} ${coin.symbol} · Score ${coin.score ?? scoreOfCoin(coin)} (min ${minScoreOf(cfg)}) · $${cfg.buyUsd} (≈ ${buySolExec.toFixed(4)} SOL @ $${rate.toFixed(2)}) · umur ${coin.ageSec.toFixed(1).replace(".", ",")} dtk${devVerdict?.winnerNote ? ` · 🏆 ${devVerdict.winnerNote}` : ""}${auto && !cfg.filtersOn ? " · filter OFF" : ""} · preview onchain + jeda latency ${latencyMs}ms…`);
            // Gate/soft gate filter yang sama seperti buy asli,
            // jalan selama jeda latency (tidak menambah jeda).
            const softGate = auto && cfg.filtersOn
                ? (async () => {
                    const rugSkip = rugSignalSkip(coin, cfg);
                    if (rugSkip)
                        return rugSkip;
                    let stats = coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : null) ?? null;
                    if (coin.dev && devVerdict && !devVerdict.known) {
                        stats = await ensureDevRug(coin.dev, coin.mint);
                        if (stats && cfg.skipDevRug) {
                            const reason = devRugVerdict({
                                ...coin,
                                devRug: stats,
                            }, cfg).skipReason;
                            if (reason)
                                return reason;
                        }
                    }
                    if (antiRugLevelOf(cfg) === "hard" || v2Active(cfg) || v3Active(cfg) || (v1Active(cfg) && (cfg.requireSocial || cfg.requireSwarm))) {
                        await Promise.all([
                            antiRugLevelOf(cfg) === "hard" || v2Active(cfg) || v3Active(cfg) ? ensureRugSignals(coin) : Promise.resolve(null),
                            (v1Active(cfg) && cfg.requireSocial) || v3Active(cfg) ? ensureSocials(coin) : Promise.resolve(null),
                            ((v1Active(cfg) || v3Active(cfg)) && cfg.requireSwarm) || v2Active(cfg) || v3Active(cfg) ? ensureSwarm(coin) : Promise.resolve(null),
                        ]);
                        coin.socials = socialsRef.current.get(coin.mint) ?? coin.socials ?? null;
                        coin.swarm = swarmRef.current.get(coin.mint)?.swarm ?? coin.swarm ?? null;
                        if (stats)
                            coin.devRug = stats;
                        const hardSkip = antiRugHardSkip(coin, v2Active(cfg) ? { ...cfg, antiRugLevel: "hard" } : cfg);
                        if (hardSkip)
                            return hardSkip;
                        if (v1Active(cfg) || v3Active(cfg)) {
                            const socialSkip = socialGateSkip(coin, cfg);
                            if (socialSkip)
                                return socialSkip;
                            const swarmSkip = swarmGateSkip(coin, cfg, { swarm: coin.swarm });
                            if (swarmSkip)
                                return swarmSkip;
                        }
                        const vetoSkip = researchVetoSkip(coin, cfg, {
                            devStats: stats,
                            rugSignals: rugSignalsRef.current.get(coin.mint) ?? null,
                            swarm: coin.swarm,
                        });
                        if (vetoSkip)
                            return vetoSkip;
                        const v3Skip = v3GateSkip(coin, cfg, {
                            swarm: coin.swarm,
                            rugSignals: rugSignalsRef.current.get(coin.mint) ?? null,
                        });
                        if (v3Skip)
                            return v3Skip;
                    }
                    const freshScore = scoreOfCoin(coin, stats, undefined, "simple");
                    const freshScore2 = scoreOfCoin(coin, stats, undefined, "riset");
                    coin.v1Score = freshScore;
                    coin.v2Score = freshScore2;
                    coin.v3Score = v3Active(cfg) ? Math.round(freshScore * 0.45 + freshScore2 * 0.55) : null;
                    coin.score = v3Active(cfg) ? coin.v3Score : v2Active(cfg) && !v1Active(cfg) ? freshScore2 : freshScore;
                    coin.scoreBreakdown = scoreBreakdownOfCoin(coin, stats, undefined, v3Active(cfg) ? undefined : v2Active(cfg) && !v1Active(cfg) ? "riset" : "simple");
                    if ((v1Active(cfg) || v3Active(cfg)) && minScoreOf(cfg) > 0 && freshScore < minScoreOf(cfg))
                        return `Filter ${v3Active(cfg) ? `V3 Level ${v3LevelOf(cfg)}% · ` : ""}V1 score ${freshScore} < ${minScoreOf(cfg)}`;
                    if ((v2Active(cfg) || v3Active(cfg)) && freshScore2 < researchMinScoreOf(cfg))
                        return `Filter ${v3Active(cfg) ? `V3 Level ${v3LevelOf(cfg)}% · ` : ""}V2 score riset ${freshScore2} < ${researchMinScoreOf(cfg)}`;
                    return antiRugLevelOf(cfg) === "normal" ? rugSignalSkip(coin, cfg) : "";
                })()
                : undefined;
            const trialPatterns = patternFiltersOf(cfg);
            const gate = auto && cfg.filtersOn && coin.mayhem == null && (cfg.skipMayhem || trialPatterns.length > 0)
                ? (async () => {
                    try {
                        const r = await Promise.race([
                            api.checkMayhem({ mint: coin.mint, rpcUrl: stateRef.current.rpc }),
                            new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3_000)),
                        ]);
                        if (r.mayhem == null)
                            return `status Mayhem tidak terbaca (${r.error || "bonding curve kosong"}), buy trial dibatalkan supaya Mayhem tidak ikut terbeli`;
                        coin.mayhem = r.mayhem;
                        if (r.mayhem === true && cfg.skipMayhem)
                            return `Mayhem Mode (cek bonding curve ${r.ms}ms, toggle skip Mayhem ON)`;
                        // Status Mayhem baru terbaca: pola yang cocok
                        // harus tetap cocok dengan status aslinya
                        // (pola Biasa tidak meloloskan koin Mayhem,
                        // pola Mayhem tidak meloloskan koin Biasa).
                        if (trialPatterns.length && !bestPatternMatch(cfg, coin, rate))
                            return `Filter Pola: tidak ada pola aktif yang cocok sesudah status Mayhem terbaca (${r.mayhem ? "Mayhem" : "Biasa"})`;
                        return "";
                    }
                    catch {
                        return "cek Mayhem gagal/timeout, buy trial dibatalkan supaya Mayhem tidak ikut terbeli";
                    }
                })()
                : undefined;
            // Posisi pending trial + tandai sudah di-snipe trial
            // (daftar terpisah dari snipe asli).
            const pending = {
                mint: coin.mint,
                symbol: coin.symbol,
                status: "pending",
                entryPriceSol: coin.priceSol > 0 ? coin.priceSol : 0,
                amountSol: buySolExec,
                amountUsd: cfg.buyUsd,
                costSol,
                trial: true,
                metaUri: coin.uri,
                at: Date.now(),
                patternExit: auto && cfg.filtersOn ? patternExitOfMatch(bestPatternMatch(cfg, coin, rate)) : null,
                filtersUsed: filtersSnapshot(cfg, enrichCoinForSnapshot(coin), auto),
                priceTrail: [],
            };
            {
                const cur = trialRef.current ?? account;
                updateTrial({
                    ...cur,
                    sniped: [...cur.sniped.filter((m) => m !== coin.mint), coin.mint].slice(-300),
                    positions: [
                        ...cur.positions.filter((x) => x.mint !== coin.mint),
                        pending,
                    ],
                });
            }
            const dropPending = () => {
                const cur = trialRef.current;
                if (!cur)
                    return;
                updateTrial({
                    ...cur,
                    positions: cur.positions.filter((x) => x.mint !== coin.mint),
                });
            };
            const t0 = Date.now();
            // Preview awal saat deteksi (estimasi sebelum jeda).
            const initial = await api
                .trialPreview({
                mint: coin.mint,
                side: "beli",
                amountSol: buySolExec,
                tokenAmountUi: 0,
                slippagePct: cfg.slippage,
            })
                .catch(() => null);
            if (gate) {
                const gateReason = await gate;
                if (gateReason) {
                    dropPending();
                    addLog(`⏭️ TRIAL ${coin.symbol} skip: ${gateReason}.`);
                    notifySkip(`⏭️ ${coin.symbol} tidak terbeli: ${gateReason}.`);
                    return;
                }
            }
            if (softGate) {
                const softReason = antiRugLevelOf(cfg) === "hard" || cfg.requireSocial || cfg.requireSwarm
                    ? await softGate
                    : await Promise.race([
                        softGate,
                        new Promise((r) => setTimeout(() => r(""), Math.max(0, latencyMs - (Date.now() - t0)))),
                    ]);
                if (softReason) {
                    dropPending();
                    addLog(`⏭️ TRIAL ${coin.symbol} skip: ${softReason}.`);
                    notifySkip(`⏭️ ${coin.symbol} tidak terbeli: ${softReason}.`);
                    return;
                }
            }
            // Jeda latency transaksi real, lalu preview ulang:
            // hasil buy disesuaikan ke estimasi onchain terbaru.
            const waitMs = Math.max(0, latencyMs - (Date.now() - t0));
            if (waitMs > 0)
                await new Promise((r) => setTimeout(r, waitMs));
            let final;
            try {
                final = await trialPreviewRetry({
                    mint: coin.mint,
                    side: "beli",
                    amountSol: buySolExec,
                });
            }
            catch (e) {
                dropPending();
                addLog(`❌ TRIAL buy ${coin.symbol} gagal preview sesudah jeda ${latencyMs}ms: ${errText(e)} — saldo trial tidak terpotong.`);
                notifySkip(`❌ ${coin.symbol} tidak terbeli: preview onchain gagal (${errText(e)}). Ketuk lagi.`);
                return;
            }
            if (auto && cfg.filtersOn && final.mayhem === true && (cfg.skipMayhem || (trialPatterns.length > 0 && !bestPatternMatch(cfg, { ...coin, mayhem: true }, rate)))) {
                dropPending();
                addLog(`⏭️ TRIAL ${coin.symbol} skip: Mayhem Mode (terbaca dari preview bonding curve${cfg.skipMayhem ? ", toggle skip Mayhem ON" : ", tidak ada pola Mayhem aktif yang cocok"}).`);
                notifySkip(`⏭️ ${coin.symbol} tidak terbeli: Mayhem Mode.`);
                return;
            }
            if (final.mayhem != null) coin.mayhem = final.mayhem;
            // Mcap segar dari preview final ikut gate rentang
            // mcap efektif (termasuk kombinasi V3 level).
            if (auto && cfg.filtersOn && final.priceSol > 0 && rate > 0) {
                const mcapNowUsd = final.priceSol * 1_000_000_000 * rate;
                if ((cfg.minMcapUsd > 0 && mcapNowUsd < cfg.minMcapUsd) || (cfg.maxMcapUsd > 0 && mcapNowUsd > cfg.maxMcapUsd)) {
                    dropPending();
                    const reason = mcapNowUsd < cfg.minMcapUsd ? `mcap $${Math.round(mcapNowUsd).toLocaleString("en-US")} di bawah minimum $${cfg.minMcapUsd}` : `mcap $${Math.round(mcapNowUsd).toLocaleString("en-US")} di atas maksimum $${cfg.maxMcapUsd}`;
                    addLog(`⏭️ TRIAL ${coin.symbol} skip: ${reason} (preview final).`);
                    notifySkip(`⏭️ ${coin.symbol} tidak terbeli: ${reason}.`);
                    return;
                }
            }
            const tokensOut = final.tokensOutUi;
            const entryPriceSol = tokensOut > 0 ? buySolExec / tokensOut : final.priceSol;
            const spotBefore = initial && !initial.error && initial.priceSol > 0
                ? initial.priceSol
                : final.priceSol;
            const expectedTokens = spotBefore > 0 ? buySolExec / spotBefore : tokensOut;
            const receivedPct = expectedTokens > 0 ? (tokensOut / expectedTokens) * 100 : 100;
            const cur = trialRef.current;
            if (!cur)
                throw new Error("akun trial hilang");
            if (cur.cashSol < costSol) {
                dropPending();
                addLog(`⏭️ TRIAL ${coin.symbol} skip: saldo trial berubah selama jeda dan kini kurang dari ${costSol.toFixed(4)} SOL.`);
                notifySkip(`⏭️ ${coin.symbol} tidak terbeli: saldo trial kurang.`);
                return;
            }
            // Nilai jual bersih sejak detik terisi: ekuitas tidak
            // pernah menampilkan nilai spot yang menyusut saat
            // close. Reserves sesudah buy dari preview final
            // (virtualSol bertambah net buy, token berkurang).
            const exitSol = netExitSol({
                tokenAmountUi: tokensOut,
                virtualSol: final.virtualSol + buySolExec * 0.99,
                virtualTokenUi: Math.max(0, final.virtualTokenUi - tokensOut),
                realSol: final.realSol + buySolExec * 0.99,
                prioritySol,
            });
            const filled = {
                ...pending,
                patternExit: auto && cfg.filtersOn ? patternExitOfMatch(bestPatternMatch(cfg, coin, rate)) : null,
                filtersUsed: filtersSnapshot(cfg, enrichCoinForSnapshot(coin), auto),
                status: "confirmed",
                tokenAmountUi: tokensOut,
                entryPriceSol,
                entryMcapUsd: mcapUsdFromPrice(entryPriceSol, rate),
                lastPriceSol: final.priceAfterSol,
                ...(exitSol != null ? { exitSol } : {}),
                roiPct: exitSol != null && costSol > 0
                    ? ((exitSol - costSol) / costSol) * 100
                    : entryPriceSol > 0
                        ? (final.priceAfterSol / entryPriceSol - 1) * 100
                        : 0,
                priceMs: final.ms,
                priceSource: final.source,
                priceAt: Date.now(),
                at: Date.now(),
                priceTrail: trailWithSample(pending.priceTrail, Date.now(), final.priceAfterSol, entryPriceSol),
            };
            updateTrial({
                ...cur,
                cashSol: cur.cashSol - costSol,
                positions: cur.positions.map((x) => x.mint === coin.mint ? filled : x),
            });
            trialSpentRef.current += cfg.buyUsd;
            setTrialSpent(trialSpentRef.current);
            lastBuyAtRef.current = Date.now();
            const adjustNote = initial && !initial.error
                ? ` · estimasi awal ${fmtAmount(initial.tokensOutUi)} token → sesudah jeda ${fmtAmount(tokensOut)} token (${receivedPct.toFixed(0)}% dari harga deteksi)`
                : ` · preview awal belum terbaca, hasil dari preview sesudah jeda`;
            addLog(`🧪 TRIAL ${coin.symbol} terisi sesudah jeda ${latencyMs}ms${adjustNote} · impact ${final.priceImpactPct.toFixed(1).replace(".", ",")}% · fee curve ${final.feeSol.toFixed(4)} + priority ${prioritySol.toFixed(4)} + tip ${tipSol.toFixed(4)} + rent ATA ${ATA_RENT_SOL.toFixed(4)} SOL · total keluar ${costSol.toFixed(4)} SOL · kas trial ${(trialRef.current?.cashSol ?? 0).toFixed(4)} SOL · preview ${final.ms}ms via ${final.source} · tanpa broadcast.`);
            // Sell langsung trial: aturan sama seperti asli
            // (top holder tinggi + terima ±setengah), eksekusi
            // preview + jeda latency sell.
            if (auto && cfg.instantSellTopHolder && receivedPct <= cfg.instantSellMaxReceivedPct) {
                void (async () => {
                    const mark = (selling) => {
                        const c2 = trialRef.current;
                        if (!c2)
                            return;
                        updateTrial({
                            ...c2,
                            positions: c2.positions.map((x) => x.mint === coin.mint ? { ...x, selling } : x),
                        }, false);
                    };
                    mark(true);
                    try {
                        let sig = rugSignalsRef.current.get(coin.mint);
                        for (let i = 0; (!sig || Date.now() - sig.at > 15_000) && i < 3; i++) {
                            const r2 = await api.checkRugSignals({
                                mint: coin.mint,
                                ...(coin.dev ? { dev: coin.dev } : {}),
                                rpcUrl: stateRef.current.rpc,
                            });
                            if (!r2.error && r2.topHolderPct >= 0) {
                                sig = {
                                    topHolderPct: r2.topHolderPct,
                                    top10Pct: r2.top10Pct,
                                    liquiditySol: r2.liquiditySol,
                                    devTokenPct: r2.devTokenPct,
                                    at: Date.now(),
                                };
                                rugSignalsRef.current.set(coin.mint, sig);
                                break;
                            }
                            await new Promise((res) => setTimeout(res, 700));
                        }
                        const topLimit = cfg.maxTopHolderPct > 0 ? cfg.maxTopHolderPct : 25;
                        const top10Limit = cfg.maxTop10Pct > 0 ? cfg.maxTop10Pct : 40;
                        const holderHigh = !!sig && (sig.topHolderPct > topLimit || sig.top10Pct > top10Limit);
                        if (!holderHigh) {
                            mark(false);
                            addLog(`ℹ️ TRIAL ${coin.symbol} diterima ${receivedPct.toFixed(0)}% dari seharusnya, tapi top holder ${sig ? `${sig.topHolderPct.toFixed(0)}%` : "tidak terbaca"} tidak tinggi — tidak sell langsung, TP/SL trial tetap jalan.`);
                            return;
                        }
                        mark(false);
                        addLog(`🚨 TRIAL sell langsung ${coin.symbol}: top holder ${sig?.topHolderPct.toFixed(0)}% / top 10 ${sig?.top10Pct.toFixed(0)}% tinggi dan token diterima hanya ${receivedPct.toFixed(0)}% dari seharusnya.`);
                        const pos = trialRef.current?.positions.find((x) => x.mint === coin.mint);
                        if (pos)
                            await trialSell(pos, "sell langsung top holder tinggi");
                    }
                    catch (e) {
                        mark(false);
                        addLog(`❌ TRIAL sell langsung ${coin.symbol} gagal: ${errText(e)} — posisi trial tetap terbuka.`);
                    }
                })();
            }
        }
        catch (e) {
            addLog(`❌ TRIAL buy ${coin.symbol} gagal: ${errText(e)}`);
            notifySkip(`❌ ${coin.symbol} tidak terbeli: ${errText(e)}`);
        }
        finally {
            buyingRef.current = false;
        }
    }, [
        addLog,
        notifySkip,
        devRugVerdict,
        ensureDevRug,
        ensureSolUsd,
        ensureTrialAccount,
        rugSignalSkip,
        scoreOfCoin,
        scoreBreakdownOfCoin,
        enrichCoinForSnapshot,
        antiRugHardSkip,
        socialGateSkip,
        ensureRugSignals,
        ensureSocials,
        trialLatencyMsFor,
        trialPreviewRetry,
        trialSell,
        updateTrial,
    ]);
    const buyCoin = useCallback(async (rawCoin, auto) => {
        const coin = enrichCoinForSnapshot(rawCoin);
        // Mode trial: buy hanya preview onchain + jeda latency,
        // tidak pernah broadcast / menyentuh wallet asli.
        if (stateRef.current.trialMode) {
            await trialBuyCoin(coin, auto);
            return;
        }
        if (buyingRef.current) {
            if (!auto) {
                notifySkip(`⏳ ${coin.symbol} belum terbeli: buy lain masih jalan, ketuk lagi sebentar lagi.`);
            }
            return;
        }
        buyingRef.current = true;
        snipedRef.current.add(coin.mint);
        void persistLocal(SNIPED_KEY, JSON.stringify([...snipedRef.current].slice(-300)));
        try {
            const cfg = effectiveFilterCfg(stateRef.current.config);
            const rate = stateRef.current.solUsd > 0 ? stateRef.current.solUsd : await ensureSolUsd();
            if (!(rate > 0))
                throw new Error("Kurs SOL/USD belum terbaca, buy dibatalkan supaya nominal USD tidak salah konversi.");
            const buySolExec = cfg.buyUsd / rate;
            const devVerdict = auto && cfg.filtersOn ? devRugVerdict(coin, cfg) : null;
            const buyLogLine = `🎯 ${auto ? "Auto snipe" : "Buy"} ${coin.symbol} · Score ${coin.score ?? scoreOfCoin(coin)} (min ${minScoreOf(cfg)}) · $${cfg.buyUsd} (≈ ${buySolExec.toFixed(4)} SOL @ $${rate.toFixed(2)}) · umur ${coin.ageSec.toFixed(1).replace(".", ",")} dtk${coin.source ? ` · ${coin.source}` : ""}${coin.devBuySol ? ` · dev beli ${coin.devBuySol.toFixed(2)} SOL` : ""}${devVerdict?.winnerNote ? ` · 🏆 ${devVerdict.winnerNote}` : ""}${auto && !cfg.filtersOn ? " · filter OFF" : ""}…`;
            // Soft gate dev rug: cek riwayat yang sedang jalan
            // dibalapkan buat transaksi; hanya membatalkan bila
            // verdict rug (tanpa pengecualian winner) sudah siap
            // sebelum broadcast. Tidak pernah menambah jeda.
            // Soft gate gabungan: verdict dev rug + sinyal rug
            // (top holder/likuiditas/dev sell) yang sudah siap
            // sebelum broadcast membatalkan; yang masih dicek
            // background tidak menahan buy sama sekali.
            const softGate = auto && cfg.filtersOn
                ? (async () => {
                    const rugSkip = rugSignalSkip(coin, cfg);
                    if (rugSkip)
                        return rugSkip;
                    let stats = coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : null) ?? null;
                    if (coin.dev && devVerdict && !devVerdict.known) {
                        stats = await ensureDevRug(coin.dev, coin.mint);
                        if (stats && cfg.skipDevRug) {
                            const reason = devRugVerdict({ ...coin, devRug: stats }, cfg).skipReason;
                            if (reason)
                                return reason;
                        }
                    }
                    if (antiRugLevelOf(cfg) === "hard" || v2Active(cfg) || v3Active(cfg) || (v1Active(cfg) && (cfg.requireSocial || cfg.requireSwarm))) {
                        await Promise.all([
                            antiRugLevelOf(cfg) === "hard" || v2Active(cfg) || v3Active(cfg) ? ensureRugSignals(coin) : Promise.resolve(null),
                            (v1Active(cfg) && cfg.requireSocial) || v3Active(cfg) ? ensureSocials(coin) : Promise.resolve(null),
                            ((v1Active(cfg) || v3Active(cfg)) && cfg.requireSwarm) || v2Active(cfg) || v3Active(cfg) ? ensureSwarm(coin) : Promise.resolve(null),
                        ]);
                        coin.socials = socialsRef.current.get(coin.mint) ?? coin.socials ?? null;
                        coin.swarm = swarmRef.current.get(coin.mint)?.swarm ?? coin.swarm ?? null;
                        if (stats)
                            coin.devRug = stats;
                        const hardSkip = antiRugHardSkip(coin, v2Active(cfg) ? { ...cfg, antiRugLevel: "hard" } : cfg);
                        if (hardSkip)
                            return hardSkip;
                        if (v1Active(cfg) || v3Active(cfg)) {
                            const socialSkip = socialGateSkip(coin, cfg);
                            if (socialSkip)
                                return socialSkip;
                            const swarmSkip = swarmGateSkip(coin, cfg, { swarm: coin.swarm });
                            if (swarmSkip)
                                return swarmSkip;
                        }
                        const vetoSkip = researchVetoSkip(coin, cfg, {
                            devStats: stats,
                            rugSignals: rugSignalsRef.current.get(coin.mint) ?? null,
                            swarm: coin.swarm,
                        });
                        if (vetoSkip)
                            return vetoSkip;
                        const v3Skip = v3GateSkip(coin, cfg, {
                            swarm: coin.swarm,
                            rugSignals: rugSignalsRef.current.get(coin.mint) ?? null,
                        });
                        if (v3Skip)
                            return v3Skip;
                    }
                    const freshScore = scoreOfCoin(coin, stats, undefined, "simple");
                    const freshScore2 = scoreOfCoin(coin, stats, undefined, "riset");
                    coin.v1Score = freshScore;
                    coin.v2Score = freshScore2;
                    coin.v3Score = v3Active(cfg) ? Math.round(freshScore * 0.45 + freshScore2 * 0.55) : null;
                    coin.score = v3Active(cfg) ? coin.v3Score : v2Active(cfg) && !v1Active(cfg) ? freshScore2 : freshScore;
                    coin.scoreBreakdown = scoreBreakdownOfCoin(coin, stats, undefined, v3Active(cfg) ? undefined : v2Active(cfg) && !v1Active(cfg) ? "riset" : "simple");
                    if ((v1Active(cfg) || v3Active(cfg)) && minScoreOf(cfg) > 0 && freshScore < minScoreOf(cfg))
                        return `Filter ${v3Active(cfg) ? `V3 Level ${v3LevelOf(cfg)}% · ` : ""}V1 score ${freshScore} < ${minScoreOf(cfg)}`;
                    if ((v2Active(cfg) || v3Active(cfg)) && freshScore2 < researchMinScoreOf(cfg))
                        return `Filter ${v3Active(cfg) ? `V3 Level ${v3LevelOf(cfg)}% · ` : ""}V2 score riset ${freshScore2} < ${researchMinScoreOf(cfg)}`;
                    return antiRugLevelOf(cfg) === "normal" ? rugSignalSkip(coin, cfg) : "";
                })()
                : undefined;
            // Toggle skip Mayhem ON + status koin belum terbaca
            // dari feed (mis. PumpPortal duluan): cek byte
            // is_mayhem_mode bonding curve PARALEL dengan buat
            // transaksi, diputuskan sebelum broadcast. Mayhem
            // atau tidak terbaca = batal (fail-closed), supaya
            // Mayhem tidak ikut terbeli lagi. Koin yang statusnya
            // sudah terbaca dari server tidak kena jeda ini.
            const realPatterns = patternFiltersOf(cfg);
            const gate = auto && cfg.filtersOn && coin.mayhem == null && (cfg.skipMayhem || realPatterns.length > 0)
                ? (async () => {
                    try {
                        const r = await Promise.race([
                            api.checkMayhem({ mint: coin.mint, rpcUrl: stateRef.current.rpc }),
                            new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3_000)),
                        ]);
                        if (r.mayhem != null) {
                            setCoins((prev) => prev.map((c) => (c.mint === coin.mint ? { ...c, mayhem: r.mayhem } : c)));
                        }
                        if (r.mayhem == null)
                            return `status Mayhem tidak terbaca (${r.error || "bonding curve kosong"}), buy dibatalkan supaya Mayhem tidak ikut terbeli`;
                        coin.mayhem = r.mayhem;
                        if (r.mayhem === true && cfg.skipMayhem)
                            return `Mayhem Mode (cek bonding curve ${r.ms}ms, toggle skip Mayhem ON)`;
                        if (realPatterns.length && !bestPatternMatch(cfg, coin, rate))
                            return `Filter Pola: tidak ada pola aktif yang cocok sesudah status Mayhem terbaca (${r.mayhem ? "Mayhem" : "Biasa"})`;
                        return "";
                    }
                    catch {
                        return "cek Mayhem gagal/timeout, buy dibatalkan supaya Mayhem tidak ikut terbeli";
                    }
                })()
                : undefined;
            // Eksekusi mulai DULU, log/render menyusul: render di HP
            // tidak boleh menghalangi buat-transaksi di detik lahir.
            const execPromise = execute({
                mint: coin.mint,
                symbol: coin.symbol,
                side: "beli",
                amount: buySolExec,
                denominatedInSol: true,
                detectedAt: coin.detectedAt ?? Date.now(),
                mcapSol: coin.mcapSol,
                mayhem: coin.mayhem ?? null,
                gate,
                softGate,
            });
            addLog(buyLogLine);
            const r = await execPromise;
            const entryPriceSol = coin.priceSol > 0 ? coin.priceSol : coin.mcapSol > 0 ? coin.mcapSol / 1_000_000_000 : 0;
            lastBuyAtRef.current = Date.now();
            // Posisi PENDING: belum dihitung terbuka, harga TP tidak
            // dicek, nominal belum masuk terpakai sesi. Baru jadi
            // posisi terbuka setelah tx terkonfirmasi DAN token
            // terbukti masuk dompet; gagal/timeout dibuang, tidak
            // jadi posisi hantu yang membakar kuota cek harga.
            setHoldings((prev) => [
                ...prev.filter((h) => h.mint !== coin.mint),
                {
                    mint: coin.mint,
                    symbol: coin.symbol,
                    status: "pending",
                    signature: r.signature,
                    entryPriceSol,
                    entryMcapUsd: coin.mcapSol > 0 ? coin.mcapSol * rate : mcapUsdFromPrice(entryPriceSol, rate),
                    amountSol: buySolExec,
                    amountUsd: cfg.buyUsd,
                    metaUri: coin.uri,
                    at: Date.now(),
                    patternExit: auto && cfg.filtersOn ? patternExitOfMatch(bestPatternMatch(cfg, coin, rate)) : null,
                    filtersUsed: filtersSnapshot(cfg, enrichCoinForSnapshot(coin), auto),
                    priceTrail: [],
                },
            ]);
            addLog(`✅ ${coin.symbol} terkirim, menunggu konfirmasi · ${r.timing} · ${short(r.signature)}`);
            void (async () => {
                const result = await r.confirmation;
                let received = 0;
                if (result !== "failed") {
                    received = await tokenAmount(coin.mint);
                    // Token biasanya langsung terbaca sesudah confirmed;
                    // bila belum, coba lagi cepat 800ms (dulu 2 detik)
                    // maksimal 2x supaya posisi/cek TP tidak telat buka.
                    for (let i = 0; !(received > 0) && result === "confirmed" && i < 2; i++) {
                        await new Promise((res) => setTimeout(res, 800));
                        received = await tokenAmount(coin.mint);
                    }
                }
                if (result === "failed" || !(received > 0)) {
                    setHoldings((prev) => prev.filter((h) => h.mint !== coin.mint));
                    addLog(result === "failed"
                        ? `🗑️ Buy ${coin.symbol} gagal di chain — posisi pending dibuang, tidak ada cek harga TP, nominal tidak masuk terpakai sesi.`
                        : `🗑️ Buy ${coin.symbol} tidak terkonfirmasi/token tidak masuk dompet — posisi pending dibuang, tidak ada cek harga TP. Cek Solscan ${short(r.signature)} bila perlu.`);
                    void refreshWalletInfo();
                    return;
                }
                spentRef.current += cfg.buyUsd;
                setSpent(spentRef.current);
                lastBuyAtRef.current = Date.now();
                setHoldings((prev) => prev.map((h) => h.mint === coin.mint
                    ? { ...h, status: "confirmed", tokenAmountUi: received, at: Date.now() }
                    : h));
                addLog(`💼 ${coin.symbol} terkonfirmasi + ${fmtAmount(received)} token masuk dompet — posisi terbuka, cek harga TP mulai.`);
                // Token langsung tampil di panel Dompet detik ini
                // juga (jumlahnya sudah terverifikasi masuk dompet),
                // tidak menunggu refresh berkala 20 detik. Refresh
                // paksa menyusul untuk detail akun tokennya.
                setWalletTokens((prev) => {
                    const existing = prev.find((t) => t.mint === coin.mint);
                    const entry = {
                        mint: coin.mint,
                        symbol: coin.symbol,
                        amountUi: received,
                        amountRaw: existing?.amountRaw ?? "",
                        decimals: existing?.decimals ?? 6,
                        tokenAccount: existing?.tokenAccount ?? "",
                        programId: existing?.programId ?? TOKEN_PROGRAM,
                        priceSol: entryPriceSol,
                        priceUsd: entryPriceSol > 0 ? entryPriceSol * stateRef.current.solUsd : 0,
                        syncing: !existing?.tokenAccount,
                    };
                    return [entry, ...prev.filter((t) => t.mint !== coin.mint)];
                });
                void refreshWalletInfo(true);
                // Sell langsung (pilihan pengaturan bot): top holder
                // tinggi + token diterima hanya sekitar setengah dari
                // seharusnya = kalah bundle, sell 100% di detik itu
                // juga. Semua cek jalan sesudah buy terkonfirmasi,
                // buy tidak pernah menunggu. Posisi ditandai selling
                // selama cek supaya TP/SL tidak dobel sell.
                if (auto && cfg.instantSellTopHolder) {
                    const expectedPriceSol = entryPriceSol > 0 ? entryPriceSol : 30 / 1_000_000_000;
                    const expectedTokens = buySolExec / expectedPriceSol;
                    const receivedPct = expectedTokens > 0 ? (received / expectedTokens) * 100 : 100;
                    if (receivedPct <= cfg.instantSellMaxReceivedPct) {
                        void (async () => {
                            setHoldings((prev) => prev.map((h) => (h.mint === coin.mint ? { ...h, selling: true } : h)));
                            try {
                                let sig = rugSignalsRef.current.get(coin.mint);
                                for (let i = 0; (!sig || Date.now() - sig.at > 15_000) && i < 3; i++) {
                                    const r2 = await api.checkRugSignals({
                                        mint: coin.mint,
                                        ...(coin.dev ? { dev: coin.dev } : {}),
                                        rpcUrl: stateRef.current.rpc,
                                    });
                                    if (!r2.error && r2.topHolderPct >= 0) {
                                        sig = {
                                            topHolderPct: r2.topHolderPct,
                                            top10Pct: r2.top10Pct,
                                            liquiditySol: r2.liquiditySol,
                                            devTokenPct: r2.devTokenPct,
                                            at: Date.now(),
                                        };
                                        rugSignalsRef.current.set(coin.mint, sig);
                                        break;
                                    }
                                    await new Promise((res) => setTimeout(res, 700));
                                }
                                const topLimit = cfg.maxTopHolderPct > 0 ? cfg.maxTopHolderPct : 25;
                                const top10Limit = cfg.maxTop10Pct > 0 ? cfg.maxTop10Pct : 40;
                                const holderHigh = !!sig && (sig.topHolderPct > topLimit || sig.top10Pct > top10Limit);
                                if (!holderHigh) {
                                    setHoldings((prev) => prev.map((h) => (h.mint === coin.mint ? { ...h, selling: false } : h)));
                                    addLog(`ℹ️ ${coin.symbol} diterima ${receivedPct.toFixed(0)}% dari seharusnya, tapi top holder ${sig ? `${sig.topHolderPct.toFixed(0)}%` : "tidak terbaca"} tidak tinggi — tidak sell langsung, TP/SL tetap jalan.`);
                                    return;
                                }
                                addLog(`🚨 Sell langsung ${coin.symbol} 100%: top holder ${sig?.topHolderPct.toFixed(0)}% / top 10 ${sig?.top10Pct.toFixed(0)}% tinggi dan token diterima hanya ${receivedPct.toFixed(0)}% dari seharusnya (${fmtAmount(received)} dari ±${fmtAmount(expectedTokens)}).`);
                                const sell = await execute({
                                    mint: coin.mint,
                                    symbol: coin.symbol,
                                    side: "jual",
                                    amount: received,
                                    denominatedInSol: false,
                                });
                                setHoldings((prev) => prev.filter((x) => x.mint !== coin.mint));
                                recordRealHistory(stateRef.current.holdings.find((x) => x.mint === coin.mint) ?? { mint: coin.mint, symbol: coin.symbol, entryPriceSol, amountSol: buySolExec, amountUsd: cfg.buyUsd, at: Date.now() }, "sell langsung top holder");
                                addLog(`✅ Sell langsung ${coin.symbol} terkirim · ${sell.timing} · ${short(sell.signature)}`);
                                void refreshBalance();
                                void refreshWalletInfo(true);
                            }
                            catch (e) {
                                setHoldings((prev) => prev.map((h) => (h.mint === coin.mint ? { ...h, selling: false } : h)));
                                addLog(`❌ Sell langsung ${coin.symbol} gagal: ${errText(e)} — posisi tetap terbuka, TP/SL + Sell manual tetap bisa.`);
                            }
                        })();
                    }
                }
                if (!(entryPriceSol > 0)) {
                    void api
                        .tokenPrice({ mint: coin.mint })
                        .then((pr) => {
                        if (pr.priceSol > 0) {
                            setHoldings((prev) => prev.map((h) => h.mint === coin.mint && !(h.entryPriceSol > 0)
                                ? { ...h, entryPriceSol: pr.priceSol }
                                : h));
                        }
                    })
                        .catch(() => { });
                }
            })();
            void refreshBalance();
        }
        catch (e) {
            const message = errText(e);
            if (message.startsWith("SKIP_GATE:")) {
                addLog(`⏭️ ${coin.symbol} skip: ${message.slice("SKIP_GATE:".length)}.`);
                notifySkip(`⏭️ ${coin.symbol} tidak terbeli: ${message.slice("SKIP_GATE:".length)}.`);
            }
            else {
                addLog(`❌ Buy ${coin.symbol} gagal: ${message}`);
                notifySkip(`❌ ${coin.symbol} tidak terbeli: ${message}`);
            }
        }
        finally {
            buyingRef.current = false;
        }
    }, [addLog, notifySkip, execute, refreshBalance, refreshWalletInfo, ensureSolUsd, persistLocal, tokenAmount, devRugVerdict, ensureDevRug, rugSignalSkip, scoreOfCoin, scoreBreakdownOfCoin, enrichCoinForSnapshot, antiRugHardSkip, socialGateSkip, ensureRugSignals, ensureSocials, ensureSwarm, trialBuyCoin]);
    const passesFilter = useCallback((coin, trial = false) => {
        const cfg = effectiveFilterCfg(trial ? trialConfigRef.current : realConfigRef.current);
        if (!(cfg.buyUsd > 0))
            return "jumlah beli $0";
        if (trial) {
            // Pengaman inti trial: daftar snipe trial, maks open
            // posisi trial, cap sesi trial, saldo kas trial cukup.
            const account = trialRef.current;
            if (account?.sniped.includes(coin.mint))
                return "sudah pernah di-snipe trial";
            if ((account?.positions.length ?? 0) >= cfg.maxOpen) {
                return `maks open trial ${cfg.maxOpen}`;
            }
            const trialPendingUsd = (account?.positions ?? [])
                .filter((h) => h.status === "pending")
                .reduce((sum, h) => sum + h.amountUsd, 0);
            // Cap sesi 0 = off, sama seperti cap lain (mcap maks,
            // cap slippage, cap fee+tip). Dulu cap 0 memblokir
            // SEMUA koin ("cap sesi trial $0") padahal pengguna
            // mengisi 0 maksudnya mematikan cap — trial jadi tidak
            // ada yang terjaring sama sekali (2026-12-28).
            if (cfg.capUsd > 0 && trialSpentRef.current + trialPendingUsd + cfg.buyUsd > cfg.capUsd) {
                return `cap sesi trial $${cfg.capUsd}`;
            }
            const rateNow = stateRef.current.solUsd;
            if (account && rateNow > 0) {
                const costUsd = cfg.buyUsd +
                    cfg.priorityFeeUsd +
                    (cfg.useJito ? cfg.tipUsd : 0) +
                    (ATA_RENT_SOL + BASE_FEE_SOL) * rateNow;
                if (account.cashSol * rateNow < costUsd)
                    return "saldo trial kurang";
            }
        }
        else {
            if (snipedRef.current.has(coin.mint))
                return "sudah pernah di-snipe";
            if (stateRef.current.holdings.length >= cfg.maxOpen)
                return `maks open ${cfg.maxOpen}`;
            const pendingUsd = stateRef.current.holdings
                .filter((h) => h.status === "pending")
                .reduce((sum, h) => sum + h.amountUsd, 0);
            // Real: cap $0 tetap memblokir semua buy (pengaman
            // uang asli) — banner menawarkan perbaikan eksplisit,
            // tidak diam-diam jadi tanpa batas. 0=off hanya trial.
            if (spentRef.current + pendingUsd + cfg.buyUsd > cfg.capUsd)
                return `cap sesi $${cfg.capUsd}`;
        }
        if (cfg.maxSlippagePct > 0 && cfg.slippage > cfg.maxSlippagePct) {
            return `slippage ${cfg.slippage}% > cap ${cfg.maxSlippagePct}%`;
        }
        if (cfg.maxTipUsd > 0 && cfg.priorityFeeUsd + cfg.tipUsd > cfg.maxTipUsd) {
            return `fee+tip $${(cfg.priorityFeeUsd + cfg.tipUsd).toFixed(2)} > cap $${cfg.maxTipUsd}`;
        }
        // Filter OFF = mode cepat: berhenti di pengaman inti di
        // atas, semua filter di bawah dilewati.
        if (!cfg.filtersOn)
            return "";
        // Filter by Pola ganda: lolos bila mirip >=70% ke
        // SALAH SATU pola aktif. Pola paling mirip yang cocok
        // menentukan TP/SL/hold posisi + keterangan order.
        const activePatterns = patternFiltersOf(cfg);
        if (activePatterns.length) {
            const matches = matchPatternFilters(cfg, coin, stateRef.current.solUsd);
            const best = matches.find((m) => m.matched) ?? null;
            coin.patternMatches = matches;
            coin.patternMatch = best;
            if (!best) {
                const top = matches[0];
                return `Filter Pola (${activePatterns.length} pola aktif${activePatterns.some((entry) => entry.trust) ? ", Trust inti ≥90% toleransi 10%" : ""}) kemiripan tertinggi ${top ? `${top.name} ${top.similarity}%${top.trust && !top.coreKnown ? " (inti belum terbaca)" : ""}` : "0%"} belum lolos`;
            }
        }
        if (v1Active(cfg) || v3Active(cfg)) {
            const score = scoreOfCoin(coin, undefined, undefined, "simple");
            if (minScoreOf(cfg) > 0 && score < minScoreOf(cfg))
                return `Filter ${v3Active(cfg) ? `V3 Level ${v3LevelOf(cfg)}% · ` : ""}V1 score ${score} < ${minScoreOf(cfg)}`;
        }
        if (v2Active(cfg) || v3Active(cfg)) {
            const score2 = scoreOfCoin(coin, undefined, undefined, "riset");
            if (score2 < researchMinScoreOf(cfg))
                return `Filter ${v3Active(cfg) ? `V3 Level ${v3LevelOf(cfg)}% · ` : ""}V2 score riset ${score2} < ${researchMinScoreOf(cfg)}`;
        }
        const rate = stateRef.current.solUsd;
        if (cfg.skipMayhem && coin.mayhem === true)
            return "Mayhem Mode";
        if (cfg.blacklist.trim()) {
            const blocked = new Set(cfg.blacklist.split(/[\s,]+/).filter(Boolean));
            if (blocked.has(coin.mint))
                return "mint di blacklist";
            if (coin.dev && blocked.has(coin.dev))
                return "dev di blacklist";
        }
        const antiRugLevel = v2Active(cfg) ? "hard" : antiRugLevelOf(cfg);
        if (antiRugLevel === "hard") {
            const hardSkip = antiRugHardSkip(coin, v2Active(cfg) ? { ...cfg, antiRugLevel: "hard" } : cfg);
            if (hardSkip)
                return hardSkip;
        }
        else if (antiRugLevel === "normal") {
            const rugSkip = rugSignalSkip(coin, cfg);
            if (rugSkip)
                return rugSkip;
            const devSkip = devRugVerdict(coin, cfg).skipReason;
            if (devSkip)
                return devSkip;
        }
        if (v1Active(cfg) || v3Active(cfg)) {
            const socialSkip = socialGateSkip(coin, cfg);
            if (socialSkip)
                return socialSkip;
            const swarmSkip = swarmGateSkip(coin, cfg, { swarm: coin.swarm ?? swarmRef.current.get(coin.mint) ?? null });
            if (swarmSkip)
                return swarmSkip;
        }
        const vetoSkip = researchVetoSkip(coin, cfg, {
            devStats: coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : null) ?? null,
            rugSignals: rugSignalsRef.current.get(coin.mint) ?? null,
            swarm: coin.swarm ?? swarmRef.current.get(coin.mint) ?? null,
        });
        if (vetoSkip)
            return vetoSkip;
        const v3Skip = v3GateSkip(coin, cfg, {
            swarm: coin.swarm ?? swarmRef.current.get(coin.mint) ?? null,
            rugSignals: rugSignalsRef.current.get(coin.mint) ?? null,
        });
        if (v3Skip)
            return v3Skip;
        // Umur maks 0 = off. Nilai di bawah ±1 dtk praktis
        // mustahil lolos (koin terdeteksi umur 0,0–0,9 dtk) —
        // banner peringatan di panel auto menawarkan perbaikan
        // sekali ketuk, angkanya tidak diubah diam-diam.
        if (cfg.maxAgeSec > 0 && coin.ageSec > cfg.maxAgeSec)
            return `umur > ${cfg.maxAgeSec} dtk`;
        if (cfg.maxDevBuyUsd > 0 && rate > 0 && (coin.devBuySol ?? 0) * rate > cfg.maxDevBuyUsd) {
            return `dev beli awal > $${cfg.maxDevBuyUsd}`;
        }
        if (cfg.minMcapUsd > 0 && rate > 0 && coin.mcapSol > 0 && coin.mcapSol * rate < cfg.minMcapUsd)
            return "mcap di bawah minimum";
        if (cfg.maxMcapUsd > 0 && rate > 0 && coin.mcapSol * rate > cfg.maxMcapUsd)
            return "mcap di atas maksimum";
        const winner = isDevWinner(coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats : null));
        if (!winner && Date.now() - lastBuyAtRef.current < cfg.cooldownSec * 1000)
            return "cooldown";
        return "";
    }, [devRugVerdict, isDevWinner, rugSignalSkip, scoreOfCoin, antiRugHardSkip, socialGateSkip]);
    const handleDetected = useCallback((rawCoin) => {
        // Verdict dev dari cache ditempel seketika (sinkron);
        // cek riwayat background jalan untuk yang belum tercek,
        // tanpa menahan deteksi/buy sama sekali.
        const baseCoin = !rawCoin.devRug && rawCoin.dev
            ? { ...rawCoin, devRug: devRugCacheRef.current.get(rawCoin.dev)?.stats ?? null }
            : rawCoin;
        const symKey = String(baseCoin.symbol || "").toUpperCase();
        const prevMintForSymbol = symKey ? symbolSeenRef.current.get(symKey) : null;
        const copycatSuspect = Boolean(prevMintForSymbol && prevMintForSymbol !== baseCoin.mint);
        if (symKey && !prevMintForSymbol) symbolSeenRef.current.set(symKey, baseCoin.mint);
        if (symbolSeenRef.current.size > 300) symbolSeenRef.current = new Map([...symbolSeenRef.current].slice(-200));
        const coin = { ...baseCoin, copycatSuspect, swarm: swarmRef.current.get(baseCoin.mint)?.swarm ?? null, score: 0 };
        coin.score = scoreOfCoin(coin);
        if (seenRef.current.has(coin.mint)) {
            // Koin sudah tampil dari jalur lain, tapi deteksi ini
            // membawa status Mayhem/dev/verdict yang belum ada:
            // labeli feed-nya.
            if (coin.mayhem != null || coin.dev || coin.devRug || coin.uri || coin.devBuySol != null || coin.mcapSol > 0) {
                setCoins((prev) => prev.map((c) => c.mint === coin.mint
                    ? {
                        ...c,
                        mayhem: c.mayhem ?? coin.mayhem,
                        dev: c.dev ?? coin.dev,
                        devRug: c.devRug ?? coin.devRug,
                        uri: c.uri ?? coin.uri,
                        devBuySol: c.devBuySol ?? coin.devBuySol ?? null,
                        mcapSol: c.mcapSol > 0 ? c.mcapSol : coin.mcapSol || 0,
                        socials: c.socials ?? socialsRef.current.get(c.mint) ?? null,
                    }
                    : c));
                prefetchSocials(coin);
                const existing0 = stateRef.current.coins.find((c) => c.mint === coin.mint);
                if (existing0 && existing0.devBuySol == null && coin.devBuySol != null
                    && stateRef.current.autoSnipe && !buyingRef.current) {
                    const merged = { ...existing0, devBuySol: coin.devBuySol, mcapSol: existing0.mcapSol > 0 ? existing0.mcapSol : coin.mcapSol || 0, mayhem: existing0.mayhem ?? coin.mayhem, devRug: existing0.devRug ?? coin.devRug };
                    merged.score = scoreOfCoin(merged);
                    if (!passesFilter(merged, stateRef.current.trialMode))
                        void buyCoin(merged, true);
                }
            }
            // Jalur deteksi kedua membawa verdict dev winner
            // padahal koin sudah tampil dari jalur pertama:
            // bila tadi ter-skip (cooldown dll) dan umur masih
            // detik-detik pertama, langsung ikut buy sekarang.
            if (isDevWinner(coin.devRug)) {
                const existing = stateRef.current.coins.find((c) => c.mint === coin.mint);
                if (existing) {
                    winnerBuyRef.current?.({
                        ...existing,
                        dev: existing.dev ?? coin.dev,
                        devRug: coin.devRug,
                        mayhem: existing.mayhem ?? coin.mayhem,
                    });
                }
            }
            return;
        }
        seenRef.current.add(coin.mint);
        patternHookRef.current?.onServerCoin(coin);
        if (seenRef.current.size > 500) {
            seenRef.current = new Set([...seenRef.current].slice(-300));
        }
        // Auto buy DULU di detik yang sama token terdeteksi,
        // tanpa jeda render/log: buyCoin mulai jalan sinkron
        // (buat tx dibalapkan browser vs server, tanda tangan
        // lokal, broadcast dibalapkan), UI menyusul sesudahnya.
        let skipReason = "";
        if (stateRef.current.autoSnipe) {
            skipReason = passesFilter(coin, stateRef.current.trialMode);
            if (!skipReason) {
                setLastSkip("");
                void buyCoin(coin, true);
            }
        }
        // Feed + notif dicat sinkron di task yang sama dengan
        // deteksi (flushSync): feed tidak menunggu batch render
        // berikutnya / update state lain, jadi secepat notif.
        // Cek dev/rug background jalan SESUDAH cat pertama.
        flushSync(() => {
            setCoins((prev) => [{ ...coin, detectAgeSec: coin.ageSec }, ...prev.filter((c) => c.mint !== coin.mint)].slice(0, 12));
            if (coin.mayhem !== true) {
                setLastDetect({ mint: coin.mint, symbol: coin.symbol, ageSec: coin.ageSec, score: coin.score });
            }
        });
        prefetchDevRug(coin);
        prefetchRugSignals(coin);
        prefetchSocials(coin);
        prefetchSwarm(coin);
        if (skipReason) {
            setLastSkip(`${coin.symbol} skip: ${skipReason.length > 72 ? `${skipReason.slice(0, 72)}…` : skipReason}`);
            addLog(`⏭️ ${coin.symbol} · Score ${coin.score} terbaca (${coin.source}, umur ${coin.ageSec.toFixed(1).replace(".", ",")} dtk), skip: ${skipReason}.`);
        }
    }, [addLog, buyCoin, passesFilter, prefetchDevRug, prefetchRugSignals, prefetchSocials, prefetchSwarm, isDevWinner, scoreOfCoin]);
    // Buy susulan dev winner: verdict winner ketahuan sesaat
    // sesudah koin launching di feed (cek background selesai /
    // jalur deteksi kedua) padahal koinnya tadi ter-skip —
    // langsung ikut buy selama umur koin masih <= 10 detik
    // (detik-detik pertama launching). Koin yang sudah
    // ter-snipe tidak dibeli dobel; cap/maks open/Mayhem tetap
    // diputuskan passesFilter. Bila buy lain sedang jalan,
    // dicoba lagi 300ms kemudian selama masih muda.
    winnerBuyRef.current = (raw) => {
        if (!stateRef.current.autoSnipe || !stateRef.current.config.filtersOn)
            return;
        const trialModeNow = stateRef.current.trialMode;
        const alreadySniped = trialModeNow
            ? (trialRef.current?.sniped.includes(raw.mint) ?? false)
            : snipedRef.current.has(raw.mint);
        if (alreadySniped || winnerTriedRef.current.has(raw.mint))
            return;
        const ageNow = raw.ageSec + (raw.detectedAt ? (Date.now() - raw.detectedAt) / 1000 : 0);
        if (ageNow > 10)
            return;
        if (buyingRef.current) {
            setTimeout(() => winnerBuyRef.current?.(raw), 300);
            return;
        }
        winnerTriedRef.current.add(raw.mint);
        if (winnerTriedRef.current.size > 300) {
            winnerTriedRef.current = new Set([...winnerTriedRef.current].slice(-200));
        }
        const coin = { ...raw, ageSec: ageNow };
        const skip = passesFilter(coin, trialModeNow);
        if (skip) {
            addLog(`🏆 Dev winner ${coin.symbol} ketahuan umur ${ageNow.toFixed(1).replace(".", ",")} dtk, tapi skip: ${skip}.`);
            return;
        }
        addLog(`🏆 Dev winner ${coin.symbol} ketahuan umur ${ageNow.toFixed(1).replace(".", ",")} dtk — langsung ikut buy di detik pertama launching, bebas cooldown.`);
        void buyCoin(coin, true);
    };
    // HARD/wajib sosial fail-closed saat data belum terbaca:
    // begitu cek creator/bundle/sosial selesai dan koin masih
    // muda, auto buy dicoba lagi sekali. Manual tetap override.
    checksRetryRef.current = (mint, coinOverride) => {
        const cfg = effectiveFilterCfg(stateRef.current.config);
        if (!stateRef.current.autoSnipe || !cfg.filtersOn)
            return;
        if (antiRugLevelOf(cfg) !== "hard" && !v2Active(cfg) && !v3Active(cfg) && !(v1Active(cfg) && (cfg.requireSocial || cfg.requireSwarm)) && !patternFiltersOf(cfg).some((entry) => entry.trust))
            return;
        const coin = coinOverride ?? stateRef.current.coins.find((c) => c.mint === mint);
        if (!coin || checksTriedRef.current.has(mint))
            return;
        const ageNow = coin.ageSec + (coin.detectedAt ? (Date.now() - coin.detectedAt) / 1000 : 0);
        const swarmWin = Math.min(30, Math.max(1, Number(cfg.swarmWindowSec) || 3));
        const maxRetryAge = v3Active(cfg)
            ? Math.max(swarmWin + 8, cfg.maxAgeSec > 0 ? Math.min(60, cfg.maxAgeSec) : 30)
            : (v1Active(cfg) || v3Active(cfg)) && cfg.requireSwarm
                ? swarmWin + 8
                : cfg.maxAgeSec > 0 ? Math.min(30, cfg.maxAgeSec) : 30;
        if (ageNow > maxRetryAge)
            return;
        if (buyingRef.current) {
            setTimeout(() => checksRetryRef.current?.(mint), 300);
            return;
        }
        const fresh = {
            ...coin,
            ageSec: ageNow,
            devRug: coin.devRug ?? (coin.dev ? devRugCacheRef.current.get(coin.dev)?.stats ?? null : null),
            socials: coin.socials ?? socialsRef.current.get(mint) ?? null,
            swarm: coin.swarm ?? swarmRef.current.get(mint)?.swarm ?? null,
        };
        const skip = passesFilter(fresh, stateRef.current.trialMode);
        if (skip)
            return;
        checksTriedRef.current.add(mint);
        if (checksTriedRef.current.size > 300)
            checksTriedRef.current = new Set([...checksTriedRef.current].slice(-200));
        addLog(`🛡️ ${fresh.symbol} lolos ${v3Active(cfg) ? `Filter V3 Level ${v3LevelOf(cfg)}% + ` : ""}Anti Rug ${(v2Active(cfg) ? "hard" : antiRugLevelOf(cfg)).toUpperCase()}${cfg.requireSocial ? " + wajib sosial" : ""}${cfg.requireSwarm && fresh.swarm?.checked ? ` + dikroyok sniper ${fresh.swarm.independentBuyers} pembeli/${Number(fresh.swarm.solIn || 0).toFixed(2)} SOL` : ""} sesudah data terbaca umur ${ageNow.toFixed(1).replace(".", ",")} dtk — auto buy sekarang (nyopet, exit ikut setting bot).`);
        void buyCoin(fresh, true);
    };
    // --- Stream PumpPortal: jalan terus untuk daftar scan ---
    // Feed koin baru hanya PumpPortal + server sendiri (permintaan
    // pengguna), tanpa GeckoTerminal dan tanpa stream Helius
    // browser. Server Muse ikut membalap saat auto snipe ON;
    // RPC Helius tetap dipakai server untuk deteksi + relay.
    useEffect(() => {
        if (!config.scanOn) {
            setStreams((s) => ({ ...s, pumpportal: "off" }));
            return;
        }
        let alive = true;
        const sockets = [];
        const timers = [];
        let loggedFail = false;
        let openCount = 0;
        let failStreak = 0;
        const reconnectDelay = () => Math.min(700 * 2 ** failStreak, 5000);
        // Dua socket PumpPortal dibalapkan (dedupe mint di
        // handleDetected): yang pertama mengantar koin menang,
        // reconnect cepat 700ms supaya celah mati sesingkat mungkin.
        const connectPumpPortal = () => {
            if (!alive)
                return;
            if (openCount === 0)
                setStreams((st) => ({ ...st, pumpportal: "connecting" }));
            let ws;
            try {
                ws = new WebSocket("wss://pumpportal.fun/api/data");
            }
            catch {
                if (openCount === 0)
                    setStreams((st) => ({ ...st, pumpportal: "error" }));
                timers.push(setTimeout(connectPumpPortal, reconnectDelay()));
                return;
            }
            sockets.push(ws);
            ws.onopen = () => {
                if (!alive)
                    return;
                failStreak = 0;
                openCount++;
                setStreams((st) => ({ ...st, pumpportal: "live" }));
                ws.send(JSON.stringify({ method: "subscribeNewToken" }));
                patternHookRef.current?.socketUp(ws);
            };
            ws.onmessage = (ev) => {
                try {
                    const d = JSON.parse(String(ev.data));
                    const mint = typeof d.mint === "string" ? d.mint : "";
                    if (!mint)
                        return;
                    // Event trade jalur cepat Dikroyok Sniper:
                    // dihitung seketika dari event, tanpa RPC.
                    if (d.txType === "buy" || d.txType === "sell") {
                        // Tape pola + meter kuota dulu (ringan,
                        // dedupe signature), lalu jalur swarm.
                        patternHookRef.current?.onTrade(d);
                        const fs = fastSwarmRef.current.get(mint);
                        if (!fs) return;
                        // Hanya buy di dalam jendela swarm yang
                        // dihitung; lewat jendela bukan keroyokan.
                        const winMs = Math.min(30, Math.max(1, Number(effectiveFilterCfg(stateRef.current.config).swarmWindowSec) || 3)) * 1000;
                        if (Date.now() - fs.detectedAt > winMs) return;
                        const sig = typeof d.signature === "string" ? d.signature : "";
                        if (sig) {
                            if (fs.sigs.has(sig)) return;
                            fs.sigs.add(sig);
                        }
                        const trader = typeof d.traderPublicKey === "string" ? d.traderPublicKey : "";
                        if (d.txType === "sell") { fs.sellCount++; fs.solOut = (fs.solOut || 0) + (Number(d.solAmount) || 0); }
                        else if (trader && trader !== fs.creator) {
                            fs.buyCount++;
                            fs.buyers.add(trader);
                            fs.solIn += Number(d.solAmount) || 0;
                        }
                        const cfgNow = effectiveFilterCfg(stateRef.current.config);
                        const swarm = {
                            checked: true, fast: true,
                            buyers: fs.buyers.size,
                            independentBuyers: fs.buyers.size,
                            buyCount: fs.buyCount, sellCount: fs.sellCount,
                            solIn: Math.round(fs.solIn * 1000) / 1000,
                            solOut: Math.round((fs.solOut || 0) * 1000) / 1000,
                            knownSnipers: 0, clusterBuyers: 0, clusterSharePct: 0,
                            windowSec: Math.min(30, Math.max(1, Number(cfgNow.swarmWindowSec) || 3)),
                            launchAt: fs.detectedAt,
                            latencyMs: Math.max(0, Date.now() - fs.detectedAt),
                            error: "", at: Date.now(),
                        };
                        if (!fs.metAt && swarmMet(swarm, cfgNow)) fs.metAt = Date.now();
                        if (fs.metAt) swarm.latencyMs = Math.max(0, fs.metAt - fs.detectedAt);
                        swarmRef.current.set(mint, { swarm, at: Date.now() });
                        setCoins((prev) => prev.map((c) => c.mint === mint ? { ...c, swarm } : c));
                        if (fs.metAt || patternFiltersOf(effectiveFilterCfg(stateRef.current.config)).some((entry) => entry.trust)) checksRetryRef.current?.(mint);
                        return;
                    }
                    const mcapSol = Number(d.marketCapSol) || 0;
                    // Status Mayhem bila event PumpPortal membawanya
                    // (isMayhemMode/is_mayhem_mode/mayhem); bila tidak,
                    // null dan gate bonding curve yang memutuskan.
                    let mayhem = null;
                    for (const [key, value] of Object.entries(d)) {
                        if (/mayhem/i.test(key) && typeof value === "boolean")
                            mayhem = value;
                    }
                    // Subscribe trade TIDAK untuk semua token:
                    // kolektor pola memutuskan tape sampel/
                    // kandidat + swarm bila filter Dikroyok
                    // aktif dan lolos gerbang murah, di bawah
                    // cap kuota. Create semua tetap dicatat.
                    const patternPlan = patternHookRef.current?.onCreate(d, ws, mayhem) ?? { swarm: false };
                    if (patternPlan.swarm && !fastSwarmRef.current.has(mint)) {
                        fastSwarmRef.current.set(mint, {
                            creator: typeof d.traderPublicKey === "string" ? d.traderPublicKey : "",
                            detectedAt: Date.now(), buyers: new Set(), solIn: 0, solOut: 0,
                            buyCount: 0, sellCount: 0, sigs: new Set(), metAt: 0,
                        });
                        if (fastSwarmRef.current.size > 200) {
                            const oldest = fastSwarmRef.current.keys().next().value;
                            if (oldest) fastSwarmRef.current.delete(oldest);
                        }
                    }
                    handleDetected({
                        mint,
                        symbol: typeof d.symbol === "string" && d.symbol ? d.symbol : "?",
                        dev: typeof d.traderPublicKey === "string"
                            ? d.traderPublicKey
                            : typeof d.creator === "string"
                                ? d.creator
                                : undefined,
                        ageSec: 0,
                        mcapSol,
                        buys: 1,
                        sells: 0,
                        priceSol: mcapSol > 0 ? mcapSol / 1_000_000_000 : 0,
                        devBuySol: devBuyFromCreateEvent(d),
                        uri: typeof d.uri === "string" && d.uri ? d.uri : undefined,
                        mayhem,
                        detectedAt: Date.now(),
                        source: "PumpPortal",
                    });
                }
                catch {
                    /* pesan rusak diabaikan */
                }
            };
            ws.onerror = () => {
                if (!loggedFail) {
                    loggedFail = true;
                    addLog("⚠️ Stream PumpPortal error, menyambung ulang. Deteksi server sendiri tetap jalan.");
                }
            };
            ws.onclose = () => {
                patternHookRef.current?.socketDown();
                if (!alive)
                    return;
                failStreak++;
                openCount = Math.max(0, openCount - 1);
                if (openCount === 0)
                    setStreams((st) => ({ ...st, pumpportal: "error" }));
                timers.push(setTimeout(connectPumpPortal, reconnectDelay()));
            };
        };
        connectPumpPortal();
        timers.push(setTimeout(connectPumpPortal, 400));
        return () => {
            alive = false;
            for (const t of timers)
                clearTimeout(t);
            for (const ws of sockets) {
                try {
                    ws.close();
                }
                catch {
                    /* sudah tertutup */
                }
            }
        };
    }, [config.scanOn, addLog, handleDetected]);
    // Log saat auto snipe dinyalakan + beri tahu server mode
    // polling Helius (rapat saat ON, santai saat OFF) seketika,
    // tanpa menunggu long-poll berjalan selesai.
    useEffect(() => {
        if (!config.serverDetect || !config.scanOn)
            return;
        void api
            .watchNewCoins({
            waitMs: 1000,
            rpcUrl: stateRef.current.rpc,
            knownMints: [...seenRef.current, ...snipedRef.current].slice(-100),
            fast: autoSnipe,
            filters: stateRef.current.config.filtersOn,
        })
            .then((r) => {
            for (const c of r.coins) {
                handleDetected({
                    mint: c.mint,
                    symbol: c.symbol,
                    dev: c.dev || undefined,
                    devRug: c.devRug,
                    ageSec: c.ageSec,
                    mcapSol: 0,
                    buys: 1,
                    sells: 0,
                    priceSol: 0,
                    mayhem: c.mayhem,
                    uri: c.uri || undefined,
                    detectedAt: Date.now(),
                    source: c.source,
                });
            }
        })
            .catch(() => { });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoSnipe]);
    useEffect(() => {
        if (!autoSnipe)
            return;
        addLog(`⚡ Auto snipe ON · filter ${config.filtersOn ? `ON · ${filterVersionLabel(config)}${v3Active(config) ? ` Level ${v3LevelOf(config)}%` : ""} · Score V1 ≥ ${effectiveFilterCfg(config).minScore}` : "OFF (mode cepat)"}`);
        // Hanya saat toggle berubah, bukan saat konfigurasi berubah.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoSnipe]);
    // --- Deteksi server sendiri: HTTP long-poll, jalan terus ---
    // Bukan hanya saat auto ON: browser HP pengguna terbukti
    // diblokir koneksi keluar (PumpPortal WSS bisa ikut mati),
    // jadi daftar koin baru harus tetap terisi dari server
    // secepat mungkin. Buy tetap hanya bila auto snipe ON.
    useEffect(() => {
        if (!config.serverDetect || !config.scanOn) {
            setStreams((s) => ({ ...s, server: "off" }));
            return;
        }
        let alive = true;
        setStreams((s) => ({ ...s, server: "connecting" }));
        // Dua long-poll dibalapkan bergeser 1,2 detik: koin segar
        // tidak perlu menunggu siklus poll satunya selesai/dimulai
        // ulang. Dedupe mint di handleDetected.
        const runLoop = async (staggerMs) => {
            if (staggerMs)
                await new Promise((res) => setTimeout(res, staggerMs));
            let failures = 0;
            while (alive && stateRef.current.config.serverDetect) {
                try {
                    const r = await api.watchNewCoins({
                        waitMs: 10000,
                        rpcUrl: stateRef.current.rpc,
                        knownMints: [...seenRef.current, ...snipedRef.current].slice(-100),
                        // Auto ON = polling Helius rapat; OFF = feed santai
                        // 1x/detik supaya tidak kena 429 + hemat kredit Scan.
                        fast: stateRef.current.autoSnipe,
                        filters: stateRef.current.config.filtersOn,
                    });
                    if (!alive)
                        return;
                    if (r.error && r.coins.length === 0) {
                        failures++;
                        setStreams((s) => ({ ...s, server: "error" }));
                        if (failures === 1)
                            addLog(`⚠️ Deteksi server bermasalah: ${r.error}. Stream PumpPortal tetap jalan.`);
                        await new Promise((res) => setTimeout(res, 1000));
                        continue;
                    }
                    failures = 0;
                    setStreams((s) => ({ ...s, server: "live" }));
                    for (const c of r.coins) {
                        handleDetected({
                            mint: c.mint,
                            symbol: c.symbol,
                            dev: c.dev || undefined,
                            devRug: c.devRug,
                            ageSec: c.ageSec,
                            mcapSol: c.mcapSol || 0,
                            devBuySol: c.devBuySol ?? null,
                            buys: 1,
                            sells: 0,
                            priceSol: c.mcapSol > 0 ? c.mcapSol / 1_000_000_000 : 0,
                            mayhem: c.mayhem,
                            uri: c.uri || undefined,
                            detectedAt: Date.now(),
                            source: c.source,
                        });
                    }
                }
                catch (e) {
                    if (!alive)
                        return;
                    failures++;
                    setStreams((s) => ({ ...s, server: "error" }));
                    if (failures === 1)
                        addLog(`⚠️ Long-poll server gagal: ${errText(e)}. Stream PumpPortal tetap jalan.`);
                    await new Promise((res) => setTimeout(res, 1000));
                }
            }
        };
        void runLoop(0);
        void runLoop(600);
        return () => {
            alive = false;
        };
    }, [config.serverDetect, config.scanOn, addLog, handleDetected]);
    // --- Auto sell TP/SL: harga secepat mungkin ---
    // Dua jalur dibalapkan: stream trade PumpPortal dari browser
    // (subscribeTokenTrade, harga dari marketCapSol tiap trade)
    // dan polling bonding curve onchain lewat server sendiri
    // (tokenPriceFast, jeda 100ms antar putaran). Latensi yang
    // ditampilkan latensi asli terukur ujung-ke-ujung di HP ini;
    // target 10ms hanya tercapai bila jaringan benar-benar
    // secepat itu, tidak diklaim.
    const confirmedCount = holdings.filter((h) => h.status === "confirmed").length;
    const applyPriceRef = useRef(null);
    useEffect(() => {
        if (!config.autoSell || confirmedCount === 0 || !keypair)
            return;
        let alive = true;
        const sellingRef = new Set();
        const zeroChecks = new Map();
        const triggerSell = async (h, reason) => {
            if (sellingRef.has(h.mint))
                return;
            sellingRef.add(h.mint);
            setHoldings((prev) => prev.map((x) => (x.mint === h.mint ? { ...x, selling: true } : x)));
            try {
                const amount = await tokenAmount(h.mint);
                if (!(amount > 0)) {
                    const zeros = (zeroChecks.get(h.mint) ?? 0) + 1;
                    zeroChecks.set(h.mint, zeros);
                    if (zeros >= 2) {
                        setHoldings((prev) => prev.filter((x) => x.mint !== h.mint));
                        addLog(`🗑️ ${h.symbol}: token tidak ada di dompet (2x cek) — posisi ditutup, cek harga TP berhenti. Token bila ada tetap bisa dijual dari panel Dompet.`);
                        return;
                    }
                    throw new Error("saldo token belum terbaca di wallet");
                }
                addLog(`💰 Auto sell ${h.symbol} 100% (${reason})…`);
                const r = await execute({
                    mint: h.mint,
                    symbol: h.symbol,
                    side: "jual",
                    amount,
                    denominatedInSol: false,
                });
                setHoldings((prev) => prev.filter((x) => x.mint !== h.mint));
                recordRealHistory(stateRef.current.holdings.find((x) => x.mint === h.mint) ?? h, reason);
                addLog(`✅ Jual ${h.symbol} terkirim · ${r.timing} · ${short(r.signature)}`);
                void refreshBalance();
            }
            catch (e) {
                addLog(`❌ Auto sell ${h.symbol} gagal: ${errText(e)} — dicoba lagi.`);
                sellingRef.delete(h.mint);
                setHoldings((prev) => prev.map((x) => (x.mint === h.mint ? { ...x, selling: false } : x)));
            }
        };
        const lastPriceRenderAt = new Map();
        const applyPrice = (mint, priceSol, ms, source) => {
            if (!alive || !(priceSol > 0))
                return;
            const cfg = stateRef.current.config;
            const h = stateRef.current.holdings.find((x) => x.mint === mint);
            if (!h || h.selling || h.status !== "confirmed")
                return;
            const entry = h.entryPriceSol > 0 ? h.entryPriceSol : priceSol;
            const roi = (priceSol / entry - 1) * 100;
            // Render harga maks 2x/detik per token supaya app tidak
            // makin berat lama jalan; cek TP/SL di bawah tetap jalan
            // pada setiap harga masuk.
            const renderNow = Date.now() - (lastPriceRenderAt.get(mint) ?? 0) >= 500;
            if (renderNow)
                lastPriceRenderAt.set(mint, Date.now());
            if (renderNow)
                setHoldings((prev) => prev.map((x) => x.mint === mint
                    ? {
                        ...x,
                        entryPriceSol: entry,
                        lastPriceSol: priceSol,
                        roiPct: roi,
                        priceMs: ms,
                        priceSource: source,
                        priceAt: Date.now(),
                        priceTrail: trailWithSample(x.priceTrail, x.at, priceSol, entry),
                    }
                    : x));
            const ageSec = (Date.now() - h.at) / 1000;
            const rules = exitRulesOf(cfg, h);
            const reason = roi >= rules.takeProfitPct
                ? `${rules.nyopet ? "nyopet take profit" : "take profit"} ${roi.toFixed(0)}% · harga ${source} ${ms}ms`
                : roi <= -rules.stopLossPct
                    ? `${rules.nyopet ? "nyopet stop loss" : "stop loss"} ${roi.toFixed(0)}% · harga ${source} ${ms}ms`
                    : ageSec >= rules.holdSec
                        ? `${rules.nyopet ? "nyopet batas waktu" : "batas waktu"} ${rules.holdSec} dtk · ${roi >= 0 ? "+" : ""}${roi.toFixed(0)}%`
                        : "";
            if (reason)
                void triggerSell(h, reason);
        };
        applyPriceRef.current = applyPrice;
        // Jalur 1: stream trade PumpPortal browser.
        let ws = null;
        try {
            ws = new WebSocket("wss://pumpportal.fun/api/data");
            ws.onopen = () => {
                ws?.send(JSON.stringify({
                    method: "subscribeTokenTrade",
                    keys: stateRef.current.holdings
                        .filter((h) => h.status === "confirmed")
                        .map((h) => h.mint),
                }));
            };
            ws.onmessage = (ev) => {
                try {
                    const d = JSON.parse(String(ev.data));
                    const mint = typeof d.mint === "string" ? d.mint : "";
                    const mcapSol = Number(d.marketCapSol) || 0;
                    if (mint && mcapSol > 0) {
                        // Latensi stream tidak punya timestamp asal, jadi
                        // yang dicatat waktu terima di HP, bukan klaim ms.
                        applyPrice(mint, mcapSol / 1_000_000_000, 0, "stream PumpPortal");
                    }
                }
                catch {
                    /* pesan rusak diabaikan */
                }
            };
        }
        catch {
            ws = null;
        }
        // Polling harga ada di loop gabungan di bawah (3 koin feed
        // terbaru + posisi terkonfirmasi, target 0,1 detik).
        return () => {
            alive = false;
            applyPriceRef.current = null;
            try {
                ws?.close();
            }
            catch {
                /* sudah tertutup */
            }
        };
    }, [config.autoSell, confirmedCount, keypair, addLog, execute, refreshBalance, tokenAmount]);
    // --- Polling harga gabungan target 0,1 detik ---
    // HANYA 3 koin feed terbaru + koin terbeli terkonfirmasi,
    // satu request batch bonding curve; koin lama/pending tidak
    // di-refresh sama sekali (hemat kuota). Server memakai RPC
    // publik + PublicNode saja, TANPA Helius (kuota/rate limit
    // Helius khusus deteksi). Latensi asli tampil; bila jaringan
    // 300ms, refresh efektif 300ms, tidak diklaim 0,1. Data
    // harga dicek tiap putaran (TP/SL), tapi RENDER feed hanya
    // saat status Mayhem berubah (alarm hijau/merah) atau
    // 1x/detik untuk harga manual buy — feed alarm tidak
    // menampilkan harga, render 6x/detik cuma bikin jank.
    // putaran me-render ulang seluruh halaman sampai 10x/detik
    // dan itu yang terasa sebagai visual delay di HP.
    useEffect(() => {
        let alive = true;
        let lastFeedRenderAt = 0;
        void (async () => {
            while (alive) {
                const started = performance.now();
                if (!document.hidden) {
                    const now = Date.now();
                    const freshCoins = !stateRef.current.config.scanOn
                        ? []
                        : [...stateRef.current.coins]
                            .sort((a, b) => (b.detectedAt ?? 0) - (a.detectedAt ?? 0))
                            .filter((c) => c.mayhem !== true && now - (c.detectedAt ?? now) < 60_000);
                    // 3 koin terbaru + koin dev winner yang masih muda
                    // (dipin di feed sejak detik pertama launching,
                    // harganya ikut di-refresh walau sudah bukan 3
                    // terbaru), maks 2 winner tambahan.
                    const winnerCoins = !stateRef.current.config.filtersOn
                        ? []
                        : freshCoins.filter((c) => isDevWinner(c.devRug ??
                            (c.dev ? devRugCacheRef.current.get(c.dev)?.stats : null)))
                            .slice(0, 2);
                    const top3 = [
                        ...freshCoins.slice(0, 3),
                        ...winnerCoins.filter((w) => !freshCoins.slice(0, 3).some((c) => c.mint === w.mint)),
                    ];
                    const bought = stateRef.current.holdings.filter((h) => h.status === "confirmed" && !h.selling);
                    // Posisi trial ikut polling harga yang sama (batch
                    // bonding curve) selama mode trial ON, untuk ROI +
                    // TP/SL/hold trial.
                    const trialBought = stateRef.current.trialMode
                        ? (trialRef.current?.positions ?? []).filter((h) => h.status === "confirmed" && !h.selling)
                        : [];
                    const mints = [...new Set([...top3.map((c) => c.mint), ...bought.map((h) => h.mint), ...trialBought.map((h) => h.mint)])].slice(0, 10);
                    if (mints.length) {
                        const t0 = performance.now();
                        const p = await api
                            .tokenPricesFast({ mints, rpcUrl: stateRef.current.rpc })
                            .catch(() => null);
                        const ms = Math.round(performance.now() - t0);
                        if (alive && p && p.prices.length) {
                            const byMint = new Map(p.prices.map((x) => [x.mint, x.priceSol]));
                            const reservesByMint = new Map(p.prices.map((x) => [x.mint, x]));
                            const mayhemByMint = new Map(p.prices.map((x) => [x.mint, x.mayhem]));
                            const topMints = new Set(top3.map((c) => c.mint));
                            const mayhemChanged = top3.some((c) => {
                                const m = mayhemByMint.get(c.mint);
                                return m != null && m !== c.mayhem;
                            });
                            if (mayhemChanged || Date.now() - lastFeedRenderAt >= 1000) {
                                lastFeedRenderAt = Date.now();
                                setCoins((prev) => {
                                    let changed = false;
                                    const next = prev.map((c) => {
                                        if (!topMints.has(c.mint))
                                            return c;
                                        const priceSol = byMint.get(c.mint) ?? 0;
                                        const mayhem = mayhemByMint.get(c.mint) ?? c.mayhem;
                                        if (priceSol > 0) {
                                            if (priceSol === c.priceSol &&
                                                mayhem === c.mayhem &&
                                                Math.abs(ms - (c.priceMs ?? 0)) < 100) {
                                                return c;
                                            }
                                            changed = true;
                                            return { ...c, priceSol, mcapSol: priceSol * 1_000_000_000, priceMs: ms, priceSource: p.source, mayhem };
                                        }
                                        if (mayhem !== c.mayhem) {
                                            changed = true;
                                            return { ...c, mayhem };
                                        }
                                        return c;
                                    });
                                    return changed ? next : prev;
                                });
                            }
                            // V3: mcap segar dari polling harga ikut
                            // memutuskan (gate mcap tidak memakai
                            // angka basi saat deteksi).
                            if (v3Active(stateRef.current.config)) {
                                for (const c of top3) {
                                    const priceSol = byMint.get(c.mint) ?? 0;
                                    if (priceSol > 0) {
                                        checksRetryRef.current?.(c.mint, {
                                            ...c,
                                            priceSol,
                                            mcapSol: priceSol * 1_000_000_000,
                                            mayhem: mayhemByMint.get(c.mint) ?? c.mayhem,
                                        });
                                    }
                                }
                            }
                            for (const h of bought) {
                                const priceSol = byMint.get(h.mint) ?? 0;
                                if (priceSol > 0) {
                                    if (applyPriceRef.current) {
                                        applyPriceRef.current(h.mint, priceSol, ms, p.source);
                                    }
                                    else {
                                        const entry = h.entryPriceSol > 0 ? h.entryPriceSol : priceSol;
                                        setHoldings((prev) => prev.map((x) => x.mint === h.mint
                                            ? {
                                                ...x,
                                                entryPriceSol: entry,
                                                lastPriceSol: priceSol,
                                                roiPct: (priceSol / entry - 1) * 100,
                                                priceMs: ms,
                                                priceSource: p.source,
                                                priceAt: Date.now(),
                                            }
                                            : x));
                                    }
                                }
                                else if (h.lastPriceSol && applyPriceRef.current) {
                                    // Harga gagal: batas waktu hold tetap dicek.
                                    applyPriceRef.current(h.mint, h.lastPriceSol, ms, p.source);
                                }
                            }
                            // Harga + TP/SL/hold posisi trial: cek tiap
                            // putaran, render maks 2x/detik per token.
                            for (const h of trialBought) {
                                const priceSol = byMint.get(h.mint) ?? h.lastPriceSol ?? 0;
                                if (!(priceSol > 0))
                                    continue;
                                const cfgNow = trialConfigRef.current;
                                const entry = h.entryPriceSol > 0 ? h.entryPriceSol : priceSol;
                                // Nilai jual bersih dari reserves kurva tick
                                // ini: ekuitas/PnL/TP-SL trial memakai hasil
                                // close sebenarnya, bukan harga spot.
                                const reserves = reservesByMint.get(h.mint);
                                const rateNow = stateRef.current.solUsd;
                                const prioritySol = rateNow > 0
                                    ? cfgNow.priorityFeeUsd / rateNow
                                    : h.amountUsd > 0
                                        ? cfgNow.priorityFeeUsd * (h.amountSol / h.amountUsd)
                                        : 0;
                                const exitSol = reserves && h.tokenAmountUi
                                    ? netExitSol({
                                        tokenAmountUi: h.tokenAmountUi,
                                        virtualSol: reserves.virtualSol,
                                        virtualTokenUi: reserves.virtualTokenUi,
                                        realSol: reserves.realSol,
                                        prioritySol,
                                    })
                                    : null;
                                const costSol = h.costSol ?? h.amountSol;
                                const roi = exitSol != null && costSol > 0
                                    ? ((exitSol - costSol) / costSol) * 100
                                    : (priceSol / entry - 1) * 100;
                                if (Date.now() - (trialPriceRenderAtRef.current.get(h.mint) ?? 0) >=
                                    500) {
                                    trialPriceRenderAtRef.current.set(h.mint, Date.now());
                                    const cur = trialRef.current;
                                    if (cur) {
                                        let sampled = false;
                                        const next = {
                                            ...cur,
                                            positions: cur.positions.map((x) => {
                                                if (x.mint !== h.mint) return x;
                                                const trail = trailWithSample(x.priceTrail, x.at, priceSol, entry);
                                                if (trail !== x.priceTrail) sampled = true;
                                                return {
                                                    ...x,
                                                    lastPriceSol: priceSol,
                                                    ...(exitSol != null ? { exitSol } : {}),
                                                    roiPct: roi,
                                                    priceMs: ms,
                                                    priceSource: p.source,
                                                    priceAt: Date.now(),
                                                    priceTrail: trail,
                                                };
                                            }),
                                        };
                                        trialRef.current = next;
                                        setTrial(next);
                                        // Titik trail baru (tiap >=3 dtk) ikut
                                        // tersimpan awet, pola harga tidak
                                        // hilang bila app ditutup di tengah open.
                                        if (sampled)
                                            void persistLocal(TRIAL_KEY, JSON.stringify({ ...next, positions: next.positions.map((x) => ({ ...x, selling: false })) }));
                                    }
                                }
                                if (!cfgNow.autoSell)
                                    continue;
                                const ageSec = (Date.now() - h.at) / 1000;
                                const rules = exitRulesOf(cfgNow, h);
                                const reason = roi >= rules.takeProfitPct
                                    ? `${rules.nyopet ? "nyopet take profit" : "take profit"} ${roi.toFixed(0)}%`
                                    : roi <= -rules.stopLossPct
                                        ? `${rules.nyopet ? "nyopet stop loss" : "stop loss"} ${roi.toFixed(0)}%`
                                        : ageSec >= rules.holdSec
                                            ? `${rules.nyopet ? "nyopet batas waktu" : "batas waktu"} ${rules.holdSec} dtk · ${roi >= 0 ? "+" : ""}${roi.toFixed(0)}%`
                                            : "";
                                if (reason &&
                                    Date.now() - (trialSellFailAtRef.current.get(h.mint) ?? 0) > 5_000) {
                                    void trialSellRef.current?.(h, reason);
                                }
                            }
                        }
                    }
                }
                const elapsed = performance.now() - started;
                await new Promise((r) => setTimeout(r, Math.max(0, 100 - elapsed)));
            }
        })();
        return () => {
            alive = false;
        };
    }, [isDevWinner]);
    // SNIPER trial ON = executor server ruangan ikut aktif:
    // state + snapshot config trial disimpan awet, heartbeat
    // tiap 10 detik selama ruangan terbuka. Ruangan ditutup ->
    // heartbeat basi -> tick server mengambil alih deteksi,
    // auto buy trial, pola harga 3 detik, TP/SL/hold, history.
    // Mode real tidak punya executor server: tanda tangan
    // private key lokal PIN di HP, ruangan harus tetap terbuka.
    useEffect(() => {
        // State trial selalu disinkronkan walau sedang lihat
        // Real. Heartbeat hanya segar saat lihat Trial (client
        // yang eksekusi); lihat Real = heartbeat basi, executor
        // server mengambil alih trial yang ON.
        const write = () => void persistLocal(TRIAL_EXECUTOR_KEY, JSON.stringify({
            on: trialAuto,
            config: trialConfig,
            heartbeatAt: trialMode ? Date.now() : 0,
        }));
        write();
        if (!trialAuto || !trialMode) return;
        const id = setInterval(write, 10_000);
        return () => clearInterval(id);
    }, [trialAuto, trialMode, trialConfig, persistLocal]);
    useEffect(() => {
        if (keypair) {
            void refreshBalance();
            void refreshWalletInfo();
        }
        else {
            setWalletTokens([]);
            setWalletNote("");
        }
    }, [keypair, refreshBalance, refreshWalletInfo]);
    // Panel dompet segar sendiri tiap 20 detik selama terbuka
    // dan terlihat; tab tersembunyi tidak membakar request.
    // Begitu app kembali terlihat, dompet langsung disegarkan
    // (tidak menunggu sisa interval) supaya token yang masuk
    // saat app di background langsung tampil.
    useEffect(() => {
        if (!keypair || !config.scanOn)
            return;
        const id = setInterval(() => {
            if (!document.hidden)
                void refreshWalletInfo();
        }, 20_000);
        const onVisible = () => {
            if (!document.hidden)
                void refreshWalletInfo(true);
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => {
            clearInterval(id);
            document.removeEventListener("visibilitychange", onVisible);
        };
    }, [keypair, config.scanOn, refreshWalletInfo]);
    // Field konfigurasi mode aktif saja (real/trial terpisah).
    const numField = (label, key, chips) => (<NumField label={label} value={config[key]} chips={chips} onCommit={(n) => saveConfig({ [key]: n })}/>);
    // Field khusus trial selalu konfigurasi trial.
    const trialNumField = (label, key, chips) => (<NumField label={label} value={trialConfig[key]} chips={chips} onCommit={(n) => saveTrialConfig({ [key]: n })}/>);
    // Satu dropdown kelompok konfigurasi: judul + ringkasan
    // nilai sekarang selalu terlihat, field-nya hanya tampil
    // saat kelompok ini dibuka (accordion, satu per satu).
    const configGroup = (id, icon, title, summary, children) => {
        const open = openConfigGroup === id;
        return (<section aria-label={`Kelompok konfigurasi ${title}`} className="rounded-lg border" style={{ borderColor: open ? "var(--accent)" : "var(--border)" }}>
        <button type="button" aria-label={`${open ? "Tutup" : "Buka"} kelompok konfigurasi ${title}`} aria-expanded={open} onClick={() => setOpenConfigGroup(open ? null : id)} className="flex w-full items-center gap-2.5 px-2.5 py-2 text-left">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface2)]" style={{ color: "var(--accent)" }}>
            <Ico n={icon} size={18}/>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold">{title}</span>
            <span className="mono block truncate text-[11px] text-[var(--dim)]">
              {summary}
            </span>
          </span>
          <Ico n={open ? "chevUp" : "chevDown"} size={16}/>
        </button>
        {open && <div className="space-y-2 px-2.5 pb-2.5">{children}</div>}
      </section>);
    };
    // Status koneksi RPC: lampu dari jalur deteksi server yang
    // terbukti menjawab. Label jujur mengikuti RPC yang dipakai:
    // RPC pengguna belum diset = app memakai RPC publik otomatis
    // di semua jalur (dompet, harga, preview trial, konfirmasi,
    // deteksi), jadi labelnya "RPC Publik", bukan "Helius".
    const heliusState = streams.server;
    const userRpc = validRpc(rpc);
    const rpcLabel = userRpc
        ? rpcHost(userRpc).includes("helius")
            ? "Helius"
            : "RPC Kamu"
        : "RPC Publik";
    const heliusBadge = (<span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface2)] px-1 py-1.5 text-[11px] font-bold" role="status" aria-label={`Status koneksi ${rpcLabel}: ${heliusState === "live" ? "nyambung" : heliusState === "connecting" ? "menyambung" : heliusState === "error" ? "error" : "mati"}`}>
      <span aria-hidden className={`${heliusState === "live" ? "live-dot " : ""}h-2.5 w-2.5 rounded-full`} style={{
            background: heliusState === "live"
                ? "var(--accent)"
                : heliusState === "connecting"
                    ? "var(--yellow)"
                    : heliusState === "error"
                        ? "var(--red)"
                        : "var(--dim)",
        }}/>
      {rpcLabel}
    </span>);
    // Feed: koin dev winner yang masih muda (< 60 dtk) dipin
    // di atas sejak detik pertama launching, tidak tenggelam
    // oleh koin baru berikutnya; sisanya urut paling baru.
    // Badge winner/cek tampil dari render pertama koin tampil.
    const feedNow = Date.now();
    // Mayhem tidak ditampilkan di feed (permintaan pengguna);
    // koin non-Mayhem yang tidak lolos filter tampil merah.
    // Notif deteksi Mayhem juga tidak ditampilkan supaya
    // feed dan notif selalu sinkron (tidak terlihat basi).
    const visibleCoins = coins.filter((c) => c.mayhem !== true || patternFilterIsMayhem(config));
    const displayCoins = [...visibleCoins]
        .map((c) => {
        const stats = !config.filtersOn
            ? null
            : c.devRug ?? (c.dev ? devRugCacheRef.current.get(c.dev)?.stats ?? null : null);
        const ageNow = c.ageSec + (c.detectedAt ? (feedNow - c.detectedAt) / 1000 : 0);
        const winnerText = config.filtersOn ? winnerReason(stats) : null;
        const winnerBadge = winnerText !== null;
        return { c, stats, winnerBadge, winnerText, pin: winnerBadge && ageNow < 60 };
    })
        .sort((a, b) => Number(b.pin) - Number(a.pin) || (b.c.detectedAt ?? 0) - (a.c.detectedAt ?? 0))
        .slice(0, 10);
    // Setting mode aktif yang mustahil lolos: auto ON tapi
    // tidak akan ada koin yang terjaring (kejadian trial
    // 2026-12-28: cap sesi $0 + umur maks 0,0001 dtk, alasan
    // skip cuma masuk History tertutup jadi terlihat "tidak
    // ada yang jejaring"). Tampil sebagai baris peringatan di
    // kolom notif panel auto + tombol perbaiki sekali ketuk
    // + tombol ✕ untuk menghilangkan; angka pengguna tidak
    // diubah diam-diam.
    const impossibleSettings = [];
    if (!trialMode && config.capUsd <= 0) {
        impossibleSettings.push({
            text: "Cap sesi $0 — buy real terblokir semua",
            fixLabel: `Cap $${config.buyUsd * 10}`,
            fix: { capUsd: config.buyUsd * 10 },
        });
    }
    else if (config.capUsd > 0 && config.capUsd < config.buyUsd) {
        impossibleSettings.push({
            text: `Cap sesi $${config.capUsd} < beli $${config.buyUsd}/token`,
            fixLabel: `Cap $${config.buyUsd * 10}`,
            fix: { capUsd: config.buyUsd * 10 },
        });
    }
    if (config.maxOpen < 1) {
        impossibleSettings.push({
            text: `Maks open ${config.maxOpen}`,
            fixLabel: "Maks open 3",
            fix: { maxOpen: 3 },
        });
    }
    if (config.filtersOn && config.maxAgeSec > 0 && config.maxAgeSec < 1) {
        impossibleSettings.push({
            text: `Umur maks ${String(config.maxAgeSec).replace(".", ",")} dtk — koin terdeteksi umur 0,0–0,9 dtk`,
            fixLabel: "Umur maks 5 dtk",
            fix: { maxAgeSec: 5 },
        });
    }
    if (config.filtersOn && config.maxMcapUsd > 0 && config.maxMcapUsd < 1000) {
        impossibleSettings.push({
            text: `Mcap maks $${config.maxMcapUsd} — mcap koin baru ±$4.000`,
            fixLabel: "Mcap maks off",
            fix: { maxMcapUsd: 0 },
        });
    }
    if (config.filtersOn && config.maxTop10Pct > 0 && config.maxTop10Pct < 5) {
        impossibleSettings.push({
            text: `Top 10 holder maks ${config.maxTop10Pct}%`,
            fixLabel: "Top 10 maks 40%",
            fix: { maxTop10Pct: 40 },
        });
    }
    // Peringatan yang belum dihilangkan pengguna lewat ✕.
    const visibleWarnings = impossibleSettings.filter((item) => !dismissedWarnings.includes(`${trialMode ? "trial" : "real"}:${item.text}`));
    const showDetectNotif = Boolean(lastDetect) && !hiddenNotifKinds.includes("detect");
    // Skip/gagal buy tampil walau AUTO OFF: ketuk manual tombol
    // hijau yang gagal harus kelihatan alasannya di sini, bukan
    // diam (keluhan tombol hijau tidak terbeli 2026-12-28).
    // lastSkip dibersihkan saat auto dimatikan/ganti mode
    // supaya alasan lama tidak muncul lagi.
    const showSkipNotif = Boolean(lastSkip) && !hiddenNotifKinds.includes("skip");
    const heliusLimitNow = heliusLimitOf(patternData?.stats, patternSettingsOf(patternData));
    const heliusNotifKey = heliusLimitNow ? `helius:${heliusLimitNow.kind}:${heliusLimitNow.at || patternDayKey()}` : "";
    const showHeliusNotif = Boolean(heliusLimitNow) && !hiddenNotifKinds.includes(heliusNotifKey);
    const notifCount = visibleWarnings.length +
        (showDetectNotif ? 1 : 0) +
        (showSkipNotif ? 1 : 0) +
        (showHeliusNotif ? 1 : 0);
    // Ringkasan akun trial: ekuitas = kas + nilai jual bersih
    // posisi (exitSol, hasil close sebenarnya sesudah price
    // impact + fee), bukan nilai spot — supaya ekuitas tampil
    // sama dengan saldo sesudah close seperti dompet asli.
    // Posisi lama tanpa exitSol (sebelum update ini) memakai
    // nilai spot sampai polling harga berikutnya mengisinya.
    const trialPositionsValueSol = (trial?.positions ?? [])
        .filter((h) => h.status === "confirmed")
        .reduce((sum, h) => sum +
        (h.exitSol ??
            (h.tokenAmountUi ?? 0) * (h.lastPriceSol ?? h.entryPriceSol)), 0);
    const trialEquitySol = trial ? trial.cashSol + trialPositionsValueSol : 0;
    // Edit saldo manual bukan profit/rugi: selisihnya
    // (netDepositsSol) dikeluarkan dari PnL.
    const trialPnlSol = trial
        ? trialEquitySol - trial.startSol - (trial.netDepositsSol ?? 0)
        : 0;
    const trialPnlPct = trial && trial.startSol > 0 ? (trialPnlSol / trial.startSol) * 100 : 0;
    // Ganti mode = ganti dompet total: trial menyembunyikan semua
    // yang real (dompet asli, Wallet+RPC/PIN, posisi asli), real
    // menyembunyikan dompet trial + semua yang berhubungan.
    // Toggle lambang trial/real di pojok kanan atas dompet.
    // Asisten AI: ringkasan data tersimpan terbaru dikirim ke
    // server untuk dijawab model; tidak ada private key/PIN/
    // RPC di ringkasan. Gagal AI = jawaban lokal deterministik
    // dari angka yang sama, dilabeli jujur.
    const aiDataSummary = () => {
        const histLine = (label, records) => {
            const list = Array.isArray(records) ? records : [];
            const wins = list.filter((r) => r.pnlPct > 0).length;
            const total = list.reduce((a, r) => a + (r.pnlPct || 0), 0);
            const byTpl = {};
            for (const r of list) {
                const matched = (r.filtersUsed?.patternFiltersUsed ?? []).filter((entry) => entry?.matched);
                const keys = r.filtersUsed?.auto && r.filtersUsed?.filtersOn && matched.length
                    ? matched.map((entry) => `Pola ${entry.name}`)
                    : [r.filtersUsed?.templateName || r.filtersUsed?.scalpTemplate || "manual"];
                for (const k of keys) {
                    byTpl[k] = byTpl[k] ?? { n: 0, total: 0, wins: 0 };
                    byTpl[k].n += 1; byTpl[k].total += r.pnlPct || 0;
                    if (r.pnlPct > 0) byTpl[k].wins += 1;
                }
            }
            const tpl = Object.entries(byTpl).sort((a, b) => b[1].total - a[1].total)
                .map(([k, v]) => `${k}: ${v.n} trade, ${v.wins} win, ROI total ${v.total.toFixed(1)}%`).join("; ");
            return `${label}: ${list.length} trade selesai, ${wins} win, ROI total ${total.toFixed(1)}%. Per template/filter: ${tpl || "belum ada"}.`;
        };
        const pats = pricePatternStats(patternData?.tapes ?? []).sort((a, b) => b.totalRoiPct - a.totalRoiPct).slice(0, 8);
        const patLine = pats.length
            ? pats.map((g) => `${g.name} (${g.label}): ${g.n} tape, win ${Math.round(g.winPct)}%, ROI total ${g.totalRoiPct.toFixed(1)}%, rata-rata ${g.avgRoiPct.toFixed(1)}%, TP ${g.exit.tpPct}% SL ${g.exit.slPct}% hold ${g.exit.holdSec}dtk, status ${g.accepted ? "diterima" : g.layakDilirik ? "layak dilirik" : "belum terbukti"}`).join("\n")
            : "belum ada pola berlabel";
        const ps = patternData?.stats ?? {};
        const cfgLine = (label, c, on) => `${label}: SNIPER ${on ? "ON" : "OFF"}, filter ${c.filtersOn ? filterVersionLabel(c) : "OFF"}${c.activeTemplate ? `, template ${c.activeTemplate}` : ""}${patternFiltersOf(c).length ? `, Filter by Pola ${patternFiltersOf(c).length} pola aktif (${patternFiltersOf(c).map((entry) => entry.name).join(" + ")})` : ""}, buy $${c.buyUsd}, TP ${c.takeProfitPct}% SL ${c.stopLossPct}% hold ${c.holdSec}dtk, slippage ${c.slippage}%, Anti Rug ${c.antiRugLevel}, min Score ${c.minScore}`;
        return [
            histLine("History Trial", trialHistory),
            histLine("History Real", realHistory),
            `Pola tersimpan (dari paling profit):\n${patLine}`,
            `Pola Harga (corong): ${ps.totalCreates ?? 0} create tercatat, ${ps.totalTapes ?? 0} tape direkam, ${(patternData?.tapes ?? []).length} tape tersimpan, ${(patternData?.tapes ?? []).filter((t) => typeof t.roiNetPct === "number").length} berlabel, ${pricePatternStats(patternData?.tapes ?? []).length} pola (${pricePatternStats(patternData?.tapes ?? []).filter((g) => g.trust).length} Trust 100% profit nol minus inti toleransi 10%), ditolak penuh ${ps.droppedFull ?? 0}, ditolak cap ${ps.droppedCap ?? 0}, Mayhem terkumpul ${(patternData?.tapes ?? []).filter((t) => t.mayhem === true).length} tape (disertakan, pola Mayhem berstrip kuning), hari ini ${ps.createsToday ?? 0} create/${ps.tapesToday ?? 0} tape selesai/${ps.labeledToday ?? 0} berlabel, server 24 jam ${patternSettingsOf(patternData).serverOn ? "ON" : "OFF"}, mode ${patternSettingsOf(patternData).mode}, sampel 1/${patternSettingsOf(patternData).sampleEvery}, maks ${patternSettingsOf(patternData).maxTape} tape, durasi tape maks 1 menit, create server hari ini ${ps.serverCreatesToday ?? 0}, kredit Helius scan hari ini ${ps.serverCreditsToday ?? 0}/${patternSettingsOf(patternData).serverCreditCapPerDay}${heliusLimitOf(ps, patternSettingsOf(patternData)) ? `, Helius limit (${heliusLimitOf(ps, patternSettingsOf(patternData)).kind}) jam ${fmtJam(heliusLimitOf(ps, patternSettingsOf(patternData)).at)}` : ""}.`,
            cfgLine("Konfigurasi Trial", trialConfig, trialAuto),
            cfgLine("Konfigurasi Real", realConfig, realAuto),
            (() => {
                const posLine = (label, list) => {
                    const rows = (Array.isArray(list) ? list : []).slice(0, 10).map((h) => {
                        const ageS = h.openedAt || h.at ? Math.max(0, Math.round((Date.now() - (h.openedAt || h.at)) / 1000)) : null;
                        return `${h.symbol || "?"} (${String(h.mint || "").slice(0, 6)}…) modal $${Number(h.amountUsd || 0).toFixed(2)}${h.entryMcapSol ? `, mcap masuk ${Number(h.entryMcapSol).toFixed(1)} SOL` : ""}${ageS != null ? `, umur posisi ${ageS}dtk` : ""}${typeof h.pnlPct === "number" ? `, PnL ${h.pnlPct.toFixed(1)}%` : ""}${h.status ? `, status ${h.status}` : ""}`;
                    });
                    return `Posisi terbuka ${label} (${(list ?? []).length}): ${rows.join("; ") || "tidak ada"}.`;
                };
                return `${posLine("trial", trial?.positions ?? [])} ${posLine("real", holdings)} Mode yang sedang dilihat: ${trialMode ? "Trial" : "Real"}.`;
            })(),
        ].join("\n");
    };
    const askAi = async (rawQuestion) => {
        const question = String(rawQuestion ?? aiDraft).trim();
        if (!question || aiBusy) return;
        setAiDraft("");
        setAiBusy(true);
        const withQ = [...aiChat, { role: "user", text: question }].slice(-40);
        setAiChat(withQ);
        let answer = "";
        try {
            const r = await api.askAssistant({ question, summary: aiDataSummary() });
            if (r.ok && r.answer) answer = r.answer;
            else throw new Error(r.error || "AI tidak menjawab");
        } catch (e) {
            answer = `AI server lagi tidak bisa dihubungi (${errText(e)}). Ini ringkasan data tersimpanmu apa adanya:\n${aiDataSummary()}`;
        }
        const next = [...withQ, { role: "ai", text: answer }].slice(-40);
        setAiChat(next);
        setAiBusy(false);
        void persistLocal(AI_CHAT_KEY, JSON.stringify(next));
    };
    const switchMode = (next) => {
        if (next === trialMode)
            return;
        // Pindah lihat mode tidak mematikan Trial. Real yang
        // ON dimatikan saat pindah ke Trial demi keamanan.
        if (next && realAuto)
            setRealAuto(false);
        setTrialMode(next);
        void persistLocal(MODE_KEY, next ? "trial" : "real");
        setSendSolOpen(false);
        setTokenPanel(null);
        setConfirmDialog(null);
        setBalanceEdit(false);
        setBalanceError("");
        setShowHistory(false);
        setLastSkip("");
        setHiddenNotifKinds([]);
        setUnlockError("");
        setPin("");
        setUnlockPin("");
        setImportText("");
        if (next) {
            void ensureTrialAccount().catch((e) => setError(errText(e)));
            addLog(`🧪 Mode TRIAL — dompet trial, konfigurasi trial ($${trialConfig.buyUsd}/token). SNIPER trial ${trialAuto ? "tetap ON" : "OFF"}.`);
        }
        else {
            addLog(`⚡ Mode REAL — dompet asli, konfigurasi real ($${realConfig.buyUsd}/token). SNIPER real ${realAuto ? "ON" : "OFF"}${trialAuto ? " · Trial tetap ON di server" : ""}.`);
        }
    };
    const modeToggle = (<span className="flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface2)] p-1" role="group" aria-label="Ganti mode trial atau real">
      <button type="button" aria-label="Mode trial" aria-pressed={trialMode} title="Trial" onClick={() => switchMode(true)} className="grid h-9 w-11 place-items-center rounded-full" style={trialMode
            ? { background: "var(--yellow)", color: "#1a1205" }
            : { color: "var(--dim)" }}>
        <Ico n="flask" size={19}/>
      </button>
      <button type="button" aria-label="Mode real" aria-pressed={!trialMode} title="Real" onClick={() => switchMode(false)} className="grid h-9 w-11 place-items-center rounded-full" style={!trialMode
            ? { background: "var(--accent)", color: "var(--on-accent)" }
            : { color: "var(--dim)" }}>
        <Ico n="zap" size={19}/>
      </button>
    </span>);
    // Ikon edit di dekat saldo trial: buka/tutup editor kas
    // sekarang, bisa dicustom semaunya kapan saja tanpa
    // menghapus posisi/history.
    const openBalanceEdit = () => {
        if (balanceEdit) {
            setBalanceEdit(false);
            setBalanceError("");
            return;
        }
        const cashSol = trial?.cashSol ?? 0;
        setBalanceDraft(solUsd > 0 ? String(Math.round(cashSol * solUsd * 100) / 100) : "");
        setBalanceError("");
        setBalanceEdit(true);
    };
    // Filter by Pola ganda: ketuk pola = nyala/mati, bisa
    // beberapa sekaligus. Koin lolos bila mirip >=70% ke
    // salah satu pola aktif; TP/SL/hold posisi ikut pola
    // paling mirip yang cocok (patternExit saat buy).
    // skipMayhem otomatis: ada pola Mayhem aktif = Mayhem
    // tidak di-skip, semua Biasa/kosong = skip default.
    const togglePatternFilter = (g) => {
        const cur = trialModeRef.current ? trialConfigRef.current : realConfigRef.current;
        const existing = patternFiltersOf(cur).map((entry) => ({
            ...entry,
            // Pola lama satu-pola belum menyimpan exit: exitnya
            // adalah TP/SL/hold bot sekarang (diset dari pola itu).
            exit: entry.exit ?? { tpPct: cur.takeProfitPct, slPct: cur.stopLossPct, holdSec: cur.holdSec },
        }));
        const already = existing.some((entry) => entry.key === g.key);
        if (!already && existing.length >= PATTERN_FILTER_MAX) {
            addLog(`🧬 Filter by Pola sudah ${PATTERN_FILTER_MAX} pola aktif (maks) — matikan satu dulu sebelum menambah ${g.name}.`);
            return;
        }
        const next = already
            ? existing.filter((entry) => entry.key !== g.key)
            : [...existing, { key: g.key, name: g.name, mayhem: g.mayhem === true, trust: g.trust === true, trustScore: g.trustScore ?? null, features: g.features, exit: { tpPct: g.exit.tpPct, slPct: g.exit.slPct, holdSec: g.exit.holdSec, profitDurationAvgSec: g.exit.profitDurationAvgSec ?? null, profitDurationN: g.exit.profitDurationN ?? 0 } }];
        const first = next[0] ?? null;
        saveConfig({
            filtersOn: true,
            activeTemplate: "",
            autoSell: true,
            patternFilters: next.length ? JSON.stringify(next) : "",
            patternFilterKey: first?.key ?? "",
            patternFilterName: first?.name ?? "",
            patternFilterFeatures: first ? JSON.stringify(first.features) : "",
            skipMayhem: !next.some((entry) => entry.mayhem),
            ...(already || !next.length ? {} : { takeProfitPct: g.exit.tpPct, stopLossPct: g.exit.slPct, holdSec: g.exit.holdSec }),
            templateName: next.length ? `Pola ${next.map((entry) => entry.name).join(" + ")}` : "",
        });
        if (already) {
            addLog(next.length
                ? `🧬 Pola ${g.name} dimatikan — ${next.length} pola tetap aktif: ${next.map((entry) => entry.name).join(" + ")}.`
                : `🧬 Pola ${g.name} dimatikan — Filter by Pola kosong (Mayhem kembali skip default), TP/SL/hold tetap seperti terakhir.`);
        } else {
            addLog(`🧬 Pola ${g.name}${g.trust ? ` 🛡️ TRUST ${g.trustScore ?? ""} (inti toleransi 10%: kemiripan karakter inti ≥90%, hal sepele tidak dihitung)` : ""}${g.mayhem ? " (MAYHEM — Mayhem otomatis tidak di-skip)" : ""} ditambah — sekarang ${next.length} pola aktif sekaligus: ${next.map((entry) => entry.name).join(" + ")}. ${g.trust ? "Koin lolos Trust bila inti mirip ≥90% dan inti terbaca" : "Koin lolos bila mirip ≥70% ke salah satunya"}; TP/SL/hold ikut pola paling mirip (pola ini TP ${g.exit.tpPct}% SL ${g.exit.slPct}% hold ${g.exit.holdSec}dtk${g.exit.profitDurationAvgSec != null ? ` = rata-rata durasi profit ${String(g.exit.profitDurationAvgSec).replace(".", ",")}dtk dari ${g.exit.profitDurationN} token, dinamis ikut data baru` : ""} dari ${g.n} tape, ROI total ${fmtPctSigned(g.totalRoiPct)}).`);
        }
    };
    // --- Lab Riset: eksperimen nyata atas tape tersimpan ---
    const openLab = () => {
        setShowLab(true);
        void api.labList({}).then((r) => {
            if (!r?.ok) return;
            try {
                const list = JSON.parse(r.listJson || "[]");
                if (Array.isArray(list)) setLabExperiments(list);
            } catch { /* daftar rusak: biarkan */ }
        }).catch(() => { /* bukan pemilik/server sibuk */ });
        fetchPatternSummary();
    };
    const runLabSpec = async (spec) => {
        if (labBusy) return;
        setLabBusy(true);
        try {
            const r = await api.labStart({ specJson: JSON.stringify(spec) });
            if (!r?.ok) throw new Error(r?.error || "eksperimen gagal");
            const exp = JSON.parse(r.experimentJson);
            setLabExperiments((prev) => [exp, ...prev.filter((x) => x.id !== exp.id)].slice(0, 50));
            labTickRef.current = 0;
            kickCollectorTick();
            addLog(`🧪 Lab Riset "${exp.spec.name}" mulai scan token BARU sampai ${exp.spec.sampleSize} token (entry dtk ${exp.spec.entryDelaySec}, close ${exp.spec.holdSec}dtk) — progres live di halaman Lab, jalan di server walau app ditutup (server 24 jam harus ON).`);
        } catch (e) {
            addLog(`🧪 Lab Riset gagal: ${errText(e)}`);
        } finally {
            setLabBusy(false);
        }
    };
    const aiLabRun = async (rawPrompt) => {
        const prompt = String(rawPrompt ?? labPrompt).trim();
        if (!prompt || labBusy) return;
        setLabBusy(true);
        try {
            const stored = patternSummary?.storedTapes ?? patternData?.tapes?.length ?? 0;
            const r = await api.labAiSpec({
                prompt,
                context: `Tape tersimpan ${stored}, berlabel ${patternSummary?.labeledTapes ?? 0}, Mayhem ${patternSummary?.mayhemTapes ?? 0}. Durasi tape maks 60 detik. Mode dilihat ${trialMode ? "Trial" : "Real"}.`,
            });
            if (!r?.ok) throw new Error(r?.error || "AI tidak menyusun eksperimen");
            const spec = JSON.parse(r.specJson);
            setLabPrompt("");
            setLabBusy(false);
            await runLabSpec(spec);
        } catch (e) {
            addLog(`🧪 AI Lab Riset gagal: ${errText(e)} — pakai form manual di bawah.`);
            setLabBusy(false);
        }
    };
    const labTickRef = useRef(0);
    const kickCollectorTick = () => {
        if (Date.now() - labTickRef.current < 55000) return;
        labTickRef.current = Date.now();
        void api.patternCollectorTick({}).catch(() => { /* cron tetap jalan */ });
    };
    useEffect(() => {
        if (!showLab) return undefined;
        const id = setInterval(() => {
            if (labExperiments.some((x) => x.status === "running")) kickCollectorTick();
            void api.labList({}).then((r) => {
                if (!r?.ok) return;
                try {
                    const list = JSON.parse(r.listJson || "[]");
                    if (Array.isArray(list)) setLabExperiments(list);
                } catch { /* abaikan */ }
            }).catch(() => { /* abaikan */ });
        }, 8000);
        return () => clearInterval(id);
    }, [showLab, labExperiments]);
    // WSS Helius dari browser HP: server ruangan gagal TLS ke
    // Helius, jadi saat Lab terbuka HP yang subscribe bonding
    // curve token eksperimen dan mendorong harga ke server.
    useEffect(() => {
        // Vercel: WSS browser tidak diblokir, harga Lab realtime
        // dari HP didorong ke relay (labPricePush).
        if (!showLab) return undefined;
        const httpsUrl = validRpc(rpc);
        if (!httpsUrl || !rpcHost(httpsUrl).toLowerCase().includes("helius")) {
            setLabWsTest({ ok: false, detail: "WSS HP tidak aktif: RPC Helius belum tersimpan di app", ms: 0 });
            return undefined;
        }
        let ws = null;
        let closed = false;
        let reqId = 1;
        const subToToken = new Map();
        const reqToToken = new Map();
        const subscribed = new Set();
        let buffer = [];
        const flush = () => {
            if (!buffer.length) return;
            const points = buffer;
            buffer = [];
            void api.labPricePush({ pointsJson: JSON.stringify(points) }).catch(() => { /* polling server tetap jalan */ });
        };
        const flushId = setInterval(flush, 700);
        const subscribeToken = async (tok) => {
            if (subscribed.has(tok.mint) || !ws || ws.readyState !== 1) return;
            subscribed.add(tok.mint);
            try {
                const curve = await derivePda([new TextEncoder().encode("bonding-curve"), base58Decode(tok.mint)], PUMP_PROGRAM_ID);
                if (closed || !ws || ws.readyState !== 1) return;
                const id = reqId++;
                reqToToken.set(id, tok);
                ws.send(JSON.stringify({ jsonrpc: "2.0", id, method: "accountSubscribe", params: [curve, { encoding: "base64", commitment: "processed" }] }));
            } catch { subscribed.delete(tok.mint); }
        };
        const pollTokens = () => {
            void api.labActiveTokens({}).then((r) => {
                if (!r?.ok || closed) return;
                let toks = [];
                try { toks = JSON.parse(r.tokensJson || "[]"); } catch { toks = []; }
                for (const tok of toks) void subscribeToken(tok);
            }).catch(() => { /* abaikan */ });
        };
        const connect = () => {
        try {
            ws = new WebSocket(rpcWssUrl(httpsUrl));
        } catch { ws = null; }
        if (ws) {
            ws.onclose = () => {
                if (closed) return;
                subscribed.clear();
                subToToken.clear();
                reqToToken.clear();
                setTimeout(() => { if (!closed) connect(); }, 2000);
            };
            ws.onopen = () => pollTokens();
            ws.onmessage = (ev) => {
                try {
                    const msg = JSON.parse(String(ev?.data || ""));
                    if (msg && typeof msg.id === "number" && typeof msg.result === "number") {
                        const tok = reqToToken.get(msg.id);
                        if (tok) subToToken.set(msg.result, tok);
                        return;
                    }
                    const subId = msg?.params?.subscription;
                    const b64 = msg?.params?.result?.value?.data?.[0];
                    const tok = subToToken.get(subId);
                    if (!tok || !b64) return;
                    const raw = atob(b64);
                    const bytes = new Uint8Array(raw.length);
                    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
                    if (bytes.length < 49) return;
                    const view = new DataView(bytes.buffer);
                    const vTok = Number(view.getBigUint64(8, true)) / 1e6;
                    const vSol = Number(view.getBigUint64(16, true)) / 1e9;
                    if (!(vTok > 0) || !(vSol > 0)) return;
                    buffer.push({
                        atMs: Date.now(),
                        subs: subToToken.size,
                        expId: tok.expId,
                        mint: tok.mint,
                        mcapSol: (vSol / vTok) * 1e9,
                        mayhem: bytes.length > 81 ? (bytes[81] ?? 0) !== 0 : undefined,
                        graduated: (bytes[48] ?? 0) !== 0,
                    });
                    if (buffer.length >= 120) flush();
                } catch { /* notif rusak diabaikan */ }
            };
        }
        };
        connect();
        const pollId = setInterval(pollTokens, 1000);
        return () => {
            closed = true;
            clearInterval(pollId);
            clearInterval(flushId);
            flush();
            try { ws?.close(); } catch { /* abaikan */ }
        };
    }, [showLab, rpc]);
    const stopLab = async (id) => {
        setLabExperiments((prev) => prev.map((x) => x.id === id ? { ...x, status: "stopped" } : x));
        try { await api.labStop({ id }); } catch { /* status lokal sudah berhenti */ }
    };
    const deleteLab = async (id) => {
        setLabExperiments((prev) => prev.filter((x) => x.id !== id));
        try { await api.labDelete({ id }); } catch { /* sudah hilang dari tampilan */ }
    };
    // Transfer hasil profit Lab jadi pola Filter by Pola:
    // profil karakter dominan tape profit + exit eksperimen.
    const transferLab = (exp) => {
        if (!exp?.profile?.features?.fields) return;
        togglePatternFilter({
            key: exp.id,
            name: `🧪 ${exp.spec.name}`.slice(0, 60),
            mayhem: exp.profile.mayhem === true,
            trust: exp.result.winPct >= 100 && exp.result.n >= 3,
            trustScore: exp.result.winPct >= 100 && exp.result.n >= 3 ? Math.round(exp.result.winPct * 0.45 + Math.min(50, Math.max(0, exp.result.avgRoiPct)) / 50 * 45 + Math.min(30, exp.result.n) / 30 * 10) : null,
            features: exp.profile.features,
            exit: { ...exp.profile.exit, profitDurationAvgSec: null, profitDurationN: 0 },
            n: exp.result.n,
            totalRoiPct: exp.result.totalRoiPct,
        });
        setShowLab(false);
    };
    const clearPatternFilters = () => {
        saveConfig({ patternFilters: "", patternFilterKey: "", patternFilterName: "", patternFilterFeatures: "", skipMayhem: true, templateName: "" });
        addLog("🧬 Semua Filter by Pola dimatikan (Mayhem kembali skip default) — TP/SL/hold tetap seperti terakhir diset pola.");
    };
    const trialStartButton = (<button type="button" aria-label="Edit saldo kas trial" aria-expanded={balanceEdit} title="Edit saldo kas trial" onClick={openBalanceEdit} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border" style={balanceEdit
            ? { background: "var(--yellow)", color: "#1a1205", borderColor: "var(--yellow)" }
            : { borderColor: "var(--yellow)", color: "var(--yellow)", background: "var(--surface2)" }}>
      <Ico n="pencil" size={17}/>
    </button>);
    const trialStartPanel = balanceEdit && (<div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-2.5 text-left">
      {trial && (<>
          <label htmlFor="balance-edit-trial" className="text-xs font-bold text-[var(--dim)]">
            Saldo kas trial sekarang ($)
          </label>
          <div className="flex gap-2">
            <input id="balance-edit-trial" aria-label="Nominal saldo kas trial baru dalam dolar" inputMode="decimal" value={balanceDraft} onChange={(e) => setBalanceDraft(e.target.value)} placeholder="250" className="mono min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base font-bold text-[var(--text)]"/>
            <button type="button" aria-label="Simpan saldo kas trial baru" disabled={balanceBusy} onClick={() => void saveTrialCashEdit()} className="shrink-0 rounded-lg px-4 py-2.5 text-sm font-bold disabled:opacity-50" style={{ background: "var(--yellow)", color: "#1a1205" }}>
              {balanceBusy ? "Menyimpan…" : "Simpan"}
            </button>
            <button type="button" aria-label="Batal edit saldo" disabled={balanceBusy} onClick={() => {
                setBalanceEdit(false);
                setBalanceError("");
            }} className="shrink-0 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm font-bold disabled:opacity-50">
              Batal
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[0, 50, 100, 500, 1000].map((n) => (<button key={n} type="button" aria-label={`Isi nominal $${n}`} onClick={() => setBalanceDraft(String(n))} className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-bold">
                ${n}
              </button>))}
          </div>
          <p className="mono text-[11px] leading-relaxed text-[var(--dim)]">
            Posisi, history, dan PnL tidak berubah. Berlaku langsung +
            tersimpan.
          </p>
          {balanceError && (<p className="text-xs font-bold" style={{ color: "var(--red)" }}>
              {balanceError}
            </p>)}
        </>)}
      <div className={trial ? "border-t border-[var(--border)] pt-2" : ""}>
        {trialNumField("Saldo awal untuk reset ($)", "trialStartUsd", [
            10, 50, 100, 500,
        ])}
      </div>
      {trial && (<button type="button" aria-label="Reset akun trial ke saldo awal" onClick={() => setConfirmDialog({
                title: "Reset akun trial?",
                message: `Saldo trial balik ke $${trialConfig.trialStartUsd}. Posisi terbuka dihapus, history + ringkasan detail order tetap tersimpan.`,
                yaLabel: "Ya, reset",
                danger: true,
                onYa: () => void resetTrial(),
            })} className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold" style={{ border: "1px solid var(--yellow)", color: "var(--yellow)" }}>
        <Ico n="reset" size={17}/> Reset trial (${trialConfig.trialStartUsd})
      </button>)}
    </div>);
    // Cari koin dari CA (boleh paste link pump.fun/coin/...):
    // harga/mcap/Mayhem/migrasi dari bonding curve onchain,
    // simbol dari DexScreener. Buy-nya lewat buyCoin yang sama
    // seperti feed, jadi mode trial/real + nominal ikut config.
    const searchCa = async () => {
        const raw = caInput.trim();
        const fromUrl = raw.match(/pump\.fun\/coin\/([1-9A-HJ-NP-Za-km-z]{32,44})/);
        const mint = fromUrl?.[1] ?? raw.replace(/\s+/g, "");
        if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint)) {
            setCaError("CA tidak valid — paste alamat mint pump.fun (32–44 karakter) atau link pump.fun/coin/…");
            setCaResult(null);
            return;
        }
        setCaBusy(true);
        setCaError("");
        try {
            const [curve, meta] = await Promise.all([
                api.tokenPricesFast({ mints: [mint], rpcUrl: "" }),
                api.tokenPrice({ mint }).catch(() => ({ priceSol: 0, priceUsd: 0, symbol: "" })),
            ]);
            const row = curve.prices[0];
            const priceSol = row?.priceSol ?? 0;
            if (!(priceSol > 0) && !meta.symbol) {
                setCaResult(null);
                setCaError(curve.error
                    ? `Tidak terbaca: ${curve.error}`
                    : "CA tidak ditemukan — bukan koin pump.fun, atau bonding curve-nya sudah tidak ada.");
                return;
            }
            const caCoin = {
                mint,
                symbol: meta.symbol || short(mint),
                ageSec: 0,
                mcapSol: priceSol > 0 ? priceSol * 1_000_000_000 : 0,
                buys: 0,
                sells: 0,
                priceSol,
                mayhem: row?.mayhem ?? null,
                detectedAt: Date.now(),
                source: "search CA",
                complete: row?.complete ?? false,
            };
            setCaResult(caCoin);
            void ensureSocials(caCoin).then((socials) => {
                setCaResult((prev) => prev?.mint === mint ? { ...prev, socials } : prev);
            });
        }
        catch (e) {
            setCaResult(null);
            setCaError(`Gagal cari CA: ${errText(e)}`);
        }
        finally {
            setCaBusy(false);
        }
    };
    return (<div className="min-h-dvh-safe bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)"/>
      <main className="mx-auto w-full max-w-2xl min-w-0 space-y-1.5 overflow-x-hidden px-3 pb-40 pt-2">
        {/* Dompet real: hanya tampil mode real, toggle mode di pojok kanan atas */}
        {!trialMode && (<section className={`${CARD} relative space-y-3 overflow-hidden`} aria-label="Dompet real">
          <div className="relative z-20 flex items-center gap-2.5">
            <span className={ICON_SQUARE} style={{ color: "var(--accent)" }}>
              <Ico n="wallet" size={22}/>
            </span>
            <h2 className="min-w-0 flex-1 truncate text-base font-bold">Dompet Real</h2>
            {modeToggle}
          </div>
          {!encrypted ? (<div className="space-y-2 py-2 text-center">
              <p className="flex justify-center text-[var(--dim)]">
                <Ico n="wallet" size={36}/>
              </p>
              <p className="text-sm text-[var(--dim)]">Belum ada wallet.</p>
              <button type="button" aria-label="Impor wallet lewat tombol gerigi konfigurasi" onClick={() => {
                    setShowConfig(true);
                    setOpenConfigGroup("wallet");
                    requestAnimationFrame(() => document
                        .getElementById("gerigi-konfigurasi")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" }));
                }} className="mx-auto flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                <Ico n="gear" size={17}/> Impor wallet
              </button>
            </div>) : (<>
              {/* Saldo besar di tengah */}
              <div className="space-y-0.5 text-center">
                <p className="mono text-3xl font-bold tracking-tight">
                  {balance !== null ? balance.toFixed(4) : "—"}{" "}
                  <span className="text-base text-[var(--dim)]">SOL</span>
                </p>
                <p className="mono text-sm font-bold" style={{ color: "var(--accent)" }}>
                  {balance !== null && usdOfSol(balance) ? usdOfSol(balance) : " "}
                </p>
                {holdings.some((h) => h.status === "confirmed") && (() => {
                    const openPnlUsd = holdings.filter((h) => h.status === "confirmed").reduce((sum, h) => sum + (positionPnl(h, solUsd)?.usd ?? 0), 0);
                    return (<p className="mono text-sm font-bold" style={{ color: openPnlUsd >= 0 ? "var(--accent)" : "var(--red)" }}>
                      PnL terbuka {fmtSignedUsd(openPnlUsd)}
                    </p>);
                })()}
                <p className="mono truncate text-xs text-[var(--dim)]" title={encrypted.publicKey}>
                  {short(encrypted.publicKey)}
                  {solUsd > 0
                    ? ` · 1 SOL ≈ $${solUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : ""}
                </p>
              </div>

              {/* Status: 3 chip sama besar */}
              <div className="grid grid-cols-3 gap-2">
                <span className={CHIP} style={{ color: keypair ? "var(--accent)" : "var(--dim)" }}>
                  <Ico n={keypair ? "unlock" : "lock"} size={15}/>
                  <span className="truncate">
                    {restoringSession ? "Memulihkan…" : keypair ? "Terbuka" : "Terkunci"}
                  </span>
                </span>
                <span className={CHIP} style={{ color: sessionSaved ? "var(--accent)" : "var(--dim)" }}>
                  <Ico n="save" size={15}/>
                  <span className="truncate">{sessionSaved ? "Sesi tersimpan" : "Tanpa sesi"}</span>
                </span>
                <span className={CHIP} title={userRpc ? rpcHost(userRpc) : "RPC publik otomatis (RPC pengguna belum diset)"}>
                  <span aria-hidden className={`${heliusState === "live" ? "live-dot " : ""}h-2.5 w-2.5 shrink-0 rounded-full`} style={{
                    background: heliusState === "live"
                        ? "var(--accent)"
                        : heliusState === "connecting"
                            ? "var(--yellow)"
                            : heliusState === "error"
                                ? "var(--red)"
                                : "var(--dim)",
                }}/>
                  <span className="truncate">{rpcLabel}</span>
                </span>
              </div>

              {/* Aksi: 4 ubin ikon sama besar */}
              <div className="grid grid-cols-4 gap-2">
                <button type="button" aria-label="Send SOL ke alamat lain" aria-expanded={sendSolOpen} disabled={!keypair} onClick={() => {
                    setSendSolOpen(!sendSolOpen);
                    setSendSolForm((f) => ({ ...f, confirm: false }));
                }} className={TILE} style={{ background: "var(--accent)", color: "var(--on-accent)", borderColor: "transparent" }}>
                  <Ico n="send" size={22}/>
                  Kirim
                </button>
                <button type="button" aria-label="Salin alamat dompet" onClick={() => void navigator.clipboard
                    ?.writeText(encrypted.publicKey)
                    .then(() => setNotice("Alamat dompet tersalin."))
                    .catch(() => setError("Gagal menyalin alamat, salin manual dari teks di atas."))} className={TILE}>
                  <Ico n="copy" size={22}/>
                  Salin
                </button>
                <a href={`https://solscan.io/account/${encrypted.publicKey}`} target="_blank" rel="noreferrer" aria-label="Buka dompet di Solscan" className={TILE}>
                  <Ico n="external" size={22}/>
                  Solscan
                </a>
                <button type="button" aria-label="Refresh informasi dompet dan token" disabled={!keypair || walletLoading} onClick={() => void refreshWalletInfo(true)} className={TILE}>
                  <Ico n="refresh" size={22}/>
                  {walletLoading ? "Membaca…" : "Refresh"}
                </button>
              </div>
              {sendSolOpen && keypair && (<div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] p-2.5">
                  <label className="block text-xs font-bold text-[var(--dim)]">
                    Alamat tujuan
                    <input value={sendSolForm.to} onChange={(e) => setSendSolForm({ ...sendSolForm, to: e.target.value, confirm: false })} aria-label="Alamat tujuan send SOL" autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="Alamat Solana tujuan…" className={`${INPUT} mono mt-1 text-xs`}/>
                  </label>
                  <label className="block text-xs font-bold text-[var(--dim)]">
                    Jumlah (SOL)
                    {usdOfSol(parseAmountText(sendSolForm.amount)) &&
                        ` · ${usdOfSol(parseAmountText(sendSolForm.amount))}`}
                    <span className="mt-1 flex gap-2">
                      <input value={sendSolForm.amount} onChange={(e) => setSendSolForm({ ...sendSolForm, amount: e.target.value, confirm: false })} aria-label="Jumlah SOL yang dikirim" inputMode="decimal" placeholder="0,01" className={`${INPUT} mono min-w-0 flex-1`}/>
                      <button type="button" aria-label="Isi jumlah SOL maksimum" disabled={balance === null} onClick={() => setSendSolForm({
                        ...sendSolForm,
                        amount: balance !== null ? Math.max(0, balance - 0.001).toFixed(6) : "",
                        confirm: false,
                    })} className="shrink-0 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-bold disabled:opacity-50">
                        Max
                      </button>
                    </span>
                  </label>
                  <button type="button" aria-label="Kirim SOL, buka dialog konfirmasi" disabled={!sendSolForm.to.trim() || !sendSolForm.amount.trim() || busy === "send-sol"} onClick={() => setConfirmDialog({
                        title: "Kirim SOL?",
                        message: `Kirim ${sendSolForm.amount} SOL${usdOfSol(parseAmountText(sendSolForm.amount))
                            ? ` (${usdOfSol(parseAmountText(sendSolForm.amount))})`
                            : ""} ke ${sendSolForm.to.trim()}? Tidak bisa dibatalkan.`,
                        yaLabel: "Ya, kirim",
                        danger: true,
                        onYa: () => void sendSol(),
                    })} className="w-full rounded-lg px-3 py-2.5 font-bold disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                    {busy === "send-sol" ? "Mengirim…" : "Kirim SOL"}
                  </button>
                </div>)}
              {keypair && (<>
                  {(walletNote.startsWith("Gagal") || walletNote.startsWith("token belum")) && (<p className="mono text-center text-[11px]" style={{ color: "var(--yellow)" }}>
                      {walletNote}
                    </p>)}
                  {walletTokens.length === 0 && !walletLoading ? (<div className="space-y-1.5 py-1 text-center">
                      <p className="flex justify-center text-[var(--dim)]">
                        <Ico n="coins" size={28}/>
                      </p>
                      <p className="text-xs text-[var(--dim)]">Belum ada token</p>
                    </div>) : walletLoading && walletTokens.length === 0 ? (<p className="py-1 text-center text-xs text-[var(--dim)]">Membaca token…</p>) : (<div className="list-scroll max-h-[15rem] space-y-1.5 overflow-y-auto overscroll-contain pr-1" aria-label="Token di dompet real">
                      {walletTokens.map((t) => {
                            const label = t.symbol || short(t.mint);
                            const panelOpen = tokenPanel?.mint === t.mint;
                            const holding = holdings.find((h) => h.mint === t.mint);
                            const pnl = holding ? positionPnl(holding, solUsd) : null;
                            return (<div key={t.mint} className="rounded-lg border border-[var(--border)] bg-[var(--surface2)] p-2.5">
                            <div className="flex items-center gap-2.5">
                              <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold" style={{ background: "var(--border)", color: "var(--accent)" }}>
                                {label.slice(0, 1).toUpperCase()}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-bold">{label}</p>
                                <p className="mono truncate text-xs text-[var(--dim)]">
                                  {fmtAmount(t.amountUi)} {label}
                                  {t.syncing ? " · menyinkronkan…" : ""}
                                </p>
                                {pnl && (<p className="mono truncate text-xs">
                                    <PnlUsdPct pnl={pnl}/>
                                  </p>)}
                              </div>
                              <div className="shrink-0 text-right">
                                <p className="mono text-sm font-bold" style={{ color: "var(--accent)" }}>
                                  {t.priceUsd > 0
                                    ? fmtUsd(t.amountUi * t.priceUsd)
                                    : t.priceSol > 0
                                        ? usdOfSol(t.amountUi * t.priceSol)
                                        : "—"}
                                </p>
                                <p className="mono text-[11px] text-[var(--dim)]">
                                  {t.priceSol > 0 ? `≈ ${(t.amountUi * t.priceSol).toFixed(4)} SOL` : short(t.mint)}
                                </p>
                              </div>
                            </div>
                            <div className={`mt-2 grid gap-2 ${t.mint.endsWith("pump") ? "grid-cols-3" : "grid-cols-2"}`}>
                              {t.mint.endsWith("pump") && (<a href={`https://pump.fun/coin/${t.mint}`} target="_blank" rel="noreferrer" aria-label={`Buka ${label} di pump.fun`} className={TILE}>
                                  <Ico n="external" size={20}/>
                                  pump.fun
                                </a>)}
                              <button type="button" aria-label={`Send token ${label}`} aria-expanded={panelOpen && tokenPanel?.mode === "send"} disabled={!!t.syncing} onClick={() => {
                                    setTokenPanel(panelOpen && tokenPanel?.mode === "send"
                                        ? null
                                        : { mint: t.mint, mode: "send" });
                                    setTokenSendForm({ to: "", amount: "", confirm: false });
                                }} className={TILE}>
                                <Ico n="send" size={20}/>
                                Send
                              </button>
                              <button type="button" aria-label={`Sell token ${label}`} aria-expanded={panelOpen && tokenPanel?.mode === "sell"} disabled={busy === `sell-${t.mint}`} onClick={() => setTokenPanel(panelOpen && tokenPanel?.mode === "sell"
                                    ? null
                                    : { mint: t.mint, mode: "sell" })} className={TILE} style={{ background: "var(--yellow)", color: "#1a1205", borderColor: "transparent" }}>
                                <Ico n="dollar" size={20}/>
                                {busy === `sell-${t.mint}` ? "Menjual…" : "Sell"}
                              </button>
                            </div>
                            {panelOpen && tokenPanel?.mode === "sell" && (<div className="mt-2 flex gap-2" aria-label={`Pilih persen sell ${label}`}>
                                {/* nilai USD tiap persen di tombol di bawah */}
                                {[25, 50, 100].map((pct) => (<button key={pct} type="button" aria-label={`Sell ${label} ${pct} persen`} disabled={busy === `sell-${t.mint}`} onClick={() => void sellWalletToken(t, pct)} className="min-w-0 flex-1 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-50" style={pct === 100
                                            ? { background: "var(--red)", color: "#1a0505" }
                                            : { border: "1px solid var(--border)" }}>
                                    Sell {pct}%
                                    {t.priceUsd > 0 && (<span className="block text-[11px] font-normal opacity-80">
                                        {fmtUsd((t.amountUi * pct * t.priceUsd) / 100)}
                                      </span>)}
                                  </button>))}
                              </div>)}
                            {panelOpen && tokenPanel?.mode === "send" && (<div className="mt-2 space-y-2">
                                <label className="block text-xs font-bold text-[var(--dim)]">
                                  Alamat tujuan
                                  <input value={tokenSendForm.to} onChange={(e) => setTokenSendForm({ ...tokenSendForm, to: e.target.value, confirm: false })} aria-label={`Alamat tujuan send token ${label}`} autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="Alamat Solana tujuan…" className={`${INPUT} mono mt-1 text-xs`}/>
                                </label>
                                <label className="block text-xs font-bold text-[var(--dim)]">
                                  Jumlah ({label})
                                  {t.priceUsd > 0 &&
                                        parseAmountText(tokenSendForm.amount) > 0 &&
                                        ` · ${fmtUsd(parseAmountText(tokenSendForm.amount) * t.priceUsd)}`}
                                  <span className="mt-1 flex gap-2">
                                    <input value={tokenSendForm.amount} onChange={(e) => setTokenSendForm({
                                        ...tokenSendForm,
                                        amount: e.target.value,
                                        confirm: false,
                                    })} aria-label={`Jumlah token ${label} yang dikirim`} inputMode="decimal" placeholder={fmtAmount(t.amountUi)} className={`${INPUT} mono min-w-0 flex-1`}/>
                                    <button type="button" aria-label={`Isi jumlah token ${label} maksimum`} onClick={() => setTokenSendForm({
                                        ...tokenSendForm,
                                        amount: String(t.amountUi),
                                        confirm: false,
                                    })} className="shrink-0 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-bold">
                                      Max
                                    </button>
                                  </span>
                                </label>
                                <button type="button" aria-label={`Kirim token ${label}, buka dialog konfirmasi`} disabled={!tokenSendForm.to.trim() || !tokenSendForm.amount.trim() || busy === `send-${t.mint}`} onClick={() => setConfirmDialog({
                                        title: `Kirim ${label}?`,
                                        message: `Kirim ${tokenSendForm.amount} ${label}${t.priceUsd > 0 && parseAmountText(tokenSendForm.amount) > 0
                                            ? ` (${fmtUsd(parseAmountText(tokenSendForm.amount) * t.priceUsd)})`
                                            : ""} ke ${tokenSendForm.to.trim()}? Tidak bisa dibatalkan.`,
                                        yaLabel: "Ya, kirim",
                                        danger: true,
                                        onYa: () => void sendToken(t),
                                    })} className="w-full rounded-lg px-3 py-2.5 font-bold disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                                  {busy === `send-${t.mint}` ? "Mengirim…" : `Kirim ${label}`}
                                </button>
                              </div>)}
                          </div>);
                        })}
                    </div>)}
                </>)}
            </>)}
          {/* Password/PIN: overlay di atas dompet saja, bukan di
                setingan. Header + toggle mode tetap di atas overlay
                (z-20) supaya bisa pindah trial walau terkunci. */}
          {encrypted && (!keypair || restoringSession) && (<div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70 px-4 pb-4 pt-16 backdrop-blur-sm" role="dialog" aria-label="Buka kunci dompet real">
              <form className="w-full max-w-xs space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center" onSubmit={(e) => {
                    e.preventDefault();
                    if (restoringSession || busy === "buka" || !unlockPin)
                        return;
                    void (async () => {
                        setBusy("buka");
                        setError("");
                        setUnlockError("");
                        try {
                            const kp = await decryptWallet(encrypted, unlockPin);
                            setKeypair(kp);
                            setUnlockPin("");
                            addLog("🔓 Wallet terbuka. Auto snipe siap di-ON-kan.");
                            // Simpan sesi di latar: tombol tidak boleh
                            // macet "Membuka…" menunggu IndexedDB/server.
                            if (rememberSession)
                                void persistSession(kp);
                        }
                        catch (err) {
                            setUnlockError(errText(err));
                        }
                        finally {
                            setBusy("");
                        }
                    })();
                }}>
                <p className="flex justify-center" style={{ color: "var(--accent)" }}>
                  <Ico n="lock" size={30}/>
                </p>
                <p className="mono truncate text-xs text-[var(--dim)]">
                  {short(encrypted.publicKey)}
                </p>
                {restoringSession ? (<p className="text-sm font-bold">Memulihkan sesi…</p>) : (<>
                    <input type="password" value={unlockPin} onChange={(e) => setUnlockPin(e.target.value)} aria-label="PIN buka kunci wallet Sniper Faster" placeholder="Password / PIN" autoComplete="current-password" className={`${INPUT} text-center`}/>
                    {unlockError && (<p role="alert" className="text-xs font-semibold break-words" style={{ color: "var(--red)" }}>
                        {unlockError}
                      </p>)}
                    <button type="submit" aria-label="Buka kunci wallet Sniper Faster" disabled={busy === "buka" || !unlockPin} className="flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-bold disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                      <Ico n="unlock" size={17}/> {busy === "buka" ? "Membuka…" : "Buka"}
                    </button>
                    <label className="flex items-center justify-center gap-2 text-xs font-bold text-[var(--dim)]">
                      <input type="checkbox" checked={rememberSession} aria-label="Simpan sesi login wallet di HP ini tanpa PIN saat dibuka lagi" onChange={(e) => toggleRememberSession(e.target.checked)} className="h-4 w-4 shrink-0 accent-[var(--accent)]"/>
                      Simpan sesi (tanpa PIN)
                    </label>
                  </>)}
              </form>
            </div>)}
        </section>)}

        {/* Dompet trial: hanya tampil mode trial, toggle mode di pojok kanan atas */}
        {trialMode && (<section className={`${CARD} space-y-3`} aria-label="Dompet trial">
            <div className="flex items-center gap-2.5">
              <span className={ICON_SQUARE} style={{ color: "var(--yellow)" }}>
                <Ico n="flask" size={22}/>
              </span>
              <h2 className="min-w-0 flex-1 truncate text-base font-bold">Dompet Trial</h2>
              {modeToggle}
            </div>
            {trial ? (<>
                <div className="space-y-0.5 text-center">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center">
                    <span aria-hidden/>
                    <p className="mono text-3xl font-bold tracking-tight">
                      {trial.cashSol.toFixed(4)}{" "}
                      <span className="text-base text-[var(--dim)]">SOL</span>
                    </p>
                    <span className="flex justify-start pl-2">{trialStartButton}</span>
                  </div>
                  {trialStartPanel}
                  <p className="mono text-sm font-bold" style={{ color: "var(--accent)" }}>
                    {usdOfSol(trial.cashSol) || " "}
                  </p>
                  <p className="text-[11px] font-bold text-[var(--dim)]">
                    KAS · AWAL ${trial.startUsd}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-[var(--surface2)] px-1 py-2">
                    <p className="mono truncate text-sm font-bold">
                      {usdOfSol(trialEquitySol) || `${trialEquitySol.toFixed(4)} SOL`}
                    </p>
                    <p className="text-[10px] font-bold text-[var(--dim)]">EKUITAS BERSIH</p>
                  </div>
                  <div className="rounded-lg bg-[var(--surface2)] px-1 py-2">
                    <p className="mono truncate text-sm font-bold" style={{ color: trialPnlSol >= 0 ? "var(--accent)" : "var(--red)" }}>
                      {trialPnlPct >= 0 ? "+" : ""}
                      {trialPnlPct.toFixed(1).replace(".", ",")}%
                    </p>
                    <p className="mono truncate text-[10px] font-bold" style={{ color: trialPnlSol >= 0 ? "var(--accent)" : "var(--red)" }}>
                      PnL {solUsd > 0 ? fmtSignedUsd(trialPnlSol * solUsd) : "-"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[var(--surface2)] px-1 py-2">
                    <p className="mono truncate text-sm font-bold">
                      {trial.trades > 0 ? `${trial.wins}/${trial.trades}` : "0"}
                    </p>
                    <p className="text-[10px] font-bold text-[var(--dim)]">WIN / TRADE</p>
                  </div>
                </div>
                {trial.positions.length > 0 && (<div className="min-w-0 space-y-1.5">
                    <button type="button" aria-label={`${showTrialPositions ? "Tutup" : "Buka"} dropdown token terbeli trial`} aria-expanded={showTrialPositions} onClick={() => setShowTrialPositions(!showTrialPositions)} className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-left text-xs font-bold text-[var(--dim)]">
                      <span className="min-w-0 break-words">Token terbeli ({trial.positions.length})</span>
                      <span className="whitespace-nowrap">{trial.positions.length > 2 ? "geser ↕" : ""}</span>
                      <span aria-hidden className="text-center">{showTrialPositions ? "▴" : "▾"}</span>
                    </button>
                    {/* Listview area scroll sendiri: daftar
                        panjang tidak menggeser tombol SNIPER
                        di bawahnya keluar layar. */}
                    {showTrialPositions && (<div className="list-scroll max-h-[15rem] space-y-1.5 overflow-y-auto overscroll-contain pr-1" aria-label="Posisi trial terbuka">
                    {trial.positions.map((h) => {
                        const pnl = positionPnl(h, solUsd);
                        return (<div key={h.mint} className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-3">
                        <div className="flex items-center gap-2.5">
                          <TokenAvatar symbol={h.symbol} imageUrl={h.imageUrl}/>
                          <p className="min-w-0 flex-1 text-base font-bold break-words">
                            {h.symbol}
                          </p>
                          <a href={`https://pump.fun/coin/${h.mint}`} target="_blank" rel="noreferrer" aria-label={`Buka ${h.symbol} di pump.fun`} title="pump.fun" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold">
                            ↗
                          </a>
                          <button type="button" aria-label={`Jual trial semua ${h.symbol} sekarang`} disabled={h.selling || h.status === "pending"} onClick={() => void trialSell(h, "manual")} className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-bold disabled:opacity-50" style={{ background: "var(--yellow)", color: "#1a1205" }}>
                            <Ico n="dollar" size={16}/>
                            {h.status === "pending" ? "…" : h.selling ? "Menjual…" : "Jual"}
                          </button>
                        </div>
                        <p className="mono text-xs leading-relaxed break-words text-[var(--dim)]">
                          ${h.amountUsd} · <AgeText baseSec={0} sinceMs={h.at} decimals={0}/> dtk
                          {h.status === "pending"
                                ? " · jeda landing…"
                                : h.tokenAmountUi
                                    ? ` · ${fmtAmount(h.tokenAmountUi)} token`
                                    : ""}
                        </p>
                        <OpenMcapLine h={h} solUsd={solUsd}/>
                        {pnl && (<p className="mono text-sm break-words">
                            <PnlUsdPct pnl={pnl}/>
                            {h.exitSol != null && solUsd > 0 && (<span className="text-xs font-bold text-[var(--dim)]">
                                {" "}· jual bersih {fmtUsd(h.exitSol * solUsd).replace("≈ ", "")}
                              </span>)}
                          </p>)}
                      </div>);
                    })}
                    </div>)}
                  </div>)}
              </>) : (<>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Buat akun trial" onClick={() => void ensureTrialAccount().catch((e) => setError(errText(e)))} className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold" style={{ background: "var(--yellow)", color: "#1a1205" }}>
                    <Ico n="flask" size={18}/> Buat akun trial
                  </button>
                  {trialStartButton}
                </div>
                {trialStartPanel}
              </>)}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-label="Buka dropdown history order trial" aria-expanded={showHistory} onClick={() => setShowHistory(!showHistory)} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_1rem] items-center gap-1.5 rounded-xl px-2.5 py-3 text-sm font-bold" style={showHistory
                ? { background: "var(--yellow)", color: "#1a1205" }
                : { border: "1px solid var(--border)", color: "var(--text)", background: "var(--surface2)" }}>
                <Ico n="history" size={18}/>
                <span className="min-w-0 text-center break-words">History ({trialHistory.length})</span>
                <span aria-hidden className="text-center">{showHistory ? "▴" : "▾"}</span>
              </button>
              <button type="button" aria-label={`Buka pilihan filter by pola, ${patternFiltersOf(config).length} pola aktif`} aria-expanded={showPatternQuick} onClick={() => { setShowPatternQuick(true); fetchPatternSummary(); }} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_1rem] items-center gap-1.5 rounded-xl px-2.5 py-3 text-sm font-bold" style={patternFiltersOf(config).length
                ? { background: "var(--accent)", color: "var(--on-accent)" }
                : { border: "1px solid var(--border)", color: "var(--text)", background: "var(--surface2)" }}>
                <span aria-hidden className="text-base">🧬</span>
                <span className="min-w-0 truncate text-center">Pola ({patternFiltersOf(config).length} aktif)</span>
                <span aria-hidden className="text-center">▾</span>
              </button>
            </div>
            {showHistory && (<HistoryOrderPanel records={trialHistory} modeLabel="trial" onClear={() => { trialHistoryRef.current = []; setTrialHistory([]); void persistLocal(TRIAL_HISTORY_KEY, ""); if (trialRef.current) updateTrial({ ...trialRef.current, history: [] }); }}/>)}
          </section>)}

        {error && (<div role="alert" className={`${CARD} flex items-start gap-2`}>
            <p className="min-w-0 flex-1 text-sm font-semibold break-words" style={{ color: "var(--red)" }}>
              {error}
            </p>
            <button type="button" aria-label="Hilangkan pesan error" onClick={() => setError("")} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]">
              <Ico n="x" size={14}/>
            </button>
          </div>)}
        {notice && (<div role="status" className={`${CARD} flex items-start gap-2`}>
            <p className="min-w-0 flex-1 text-sm font-semibold break-words" style={{ color: "var(--yellow)" }}>
              {notice}
            </p>
            <button type="button" aria-label="Hilangkan notif ini" onClick={() => setNotice("")} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]">
              <Ico n="x" size={14}/>
            </button>
          </div>)}

        {/* Posisi terbuka: hanya mode real */}
        {!trialMode && holdings.length > 0 && (<section className={`${CARD} min-w-0 space-y-1.5 overflow-hidden`} aria-label="Posisi snipe terbuka">
            <button type="button" aria-label={`${showRealPositions ? "Tutup" : "Buka"} dropdown token terbeli real`} aria-expanded={showRealPositions} onClick={() => setShowRealPositions(!showRealPositions)} className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-left font-bold">
              <span className="min-w-0 break-words">
                💼 Token terbeli ({holdings.filter((h) => h.status === "confirmed").length})
                {holdings.some((h) => h.status === "pending")
                ? ` · ⏳ ${holdings.filter((h) => h.status === "pending").length} pending`
                : ""}
              </span>
              <span className="text-xs whitespace-nowrap text-[var(--dim)]">{holdings.length > 2 ? "geser ↕" : ""}</span>
              <span aria-hidden className="text-center">{showRealPositions ? "▴" : "▾"}</span>
            </button>
            {/* Listview area scroll sendiri, tombol SNIPER
                di bawah tidak kegeser daftar token. */}
            {showRealPositions && (<div className="list-scroll max-h-[15rem] space-y-1.5 overflow-y-auto overscroll-contain pr-1">
            {holdings.map((h) => {
                const pnl = positionPnl(h, solUsd);
                return (<div key={h.mint} className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-3">
                <div className="flex items-center gap-2.5">
                  <TokenAvatar symbol={h.symbol} imageUrl={h.imageUrl}/>
                  <p className="min-w-0 flex-1 text-base font-bold break-words">
                    {h.symbol}
                  </p>
                  <a href={`https://pump.fun/coin/${h.mint}`} target="_blank" rel="noreferrer" aria-label={`Buka ${h.symbol} di pump.fun`} title="pump.fun" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold">
                    ↗
                  </a>
                <button type="button" aria-label={`Jual semua ${h.symbol} sekarang`} disabled={h.selling || h.status === "pending"} onClick={() => void (async () => {
                        setHoldings((prev) => prev.map((x) => (x.mint === h.mint ? { ...x, selling: true } : x)));
                        try {
                            const amount = await tokenAmount(h.mint);
                            if (!(amount > 0))
                                throw new Error("saldo token belum terbaca di wallet");
                            const r = await execute({
                                mint: h.mint,
                                symbol: h.symbol,
                                side: "jual",
                                amount,
                                denominatedInSol: false,
                            });
                            setHoldings((prev) => prev.filter((x) => x.mint !== h.mint));
                            recordRealHistory(h, "jual manual");
                            addLog(`✅ Jual ${h.symbol} terkirim · ${r.timing} · ${short(r.signature)}`);
                            void refreshBalance();
                        }
                        catch (e) {
                            addLog(`❌ Jual ${h.symbol} gagal: ${errText(e)}`);
                            setHoldings((prev) => prev.map((x) => (x.mint === h.mint ? { ...x, selling: false } : x)));
                        }
                    })()} className="shrink-0 rounded-lg px-2.5 py-1.5 font-bold disabled:opacity-50" style={{ background: "var(--yellow)", color: "#1a1205" }}>
                  {h.status === "pending" ? "Menunggu…" : h.selling ? "Menjual…" : "Jual 100%"}
                </button>
                </div>
                <p className="mono text-xs leading-relaxed break-words text-[var(--dim)]">
                  ${h.amountUsd} ({h.amountSol.toFixed(4)} SOL) ·{" "}
                  <AgeText baseSec={0} sinceMs={h.at} decimals={0}/> dtk
                  {h.status === "pending"
                        ? " · ⏳ pending"
                        : h.tokenAmountUi
                            ? ` · ${fmtAmount(h.tokenAmountUi)} token`
                            : ""}
                  {h.status !== "pending" && h.priceSource
                        ? ` · harga ${h.priceMs && h.priceMs > 0 ? `${h.priceMs}ms` : "stream"} via ${h.priceSource}`
                        : ""}
                </p>
                <OpenMcapLine h={h} solUsd={solUsd}/>
                {h.status !== "pending" && (pnl || h.roiPct !== undefined) && (<p className="mono text-sm break-words">
                    {pnl ? <PnlUsdPct pnl={pnl}/> : <RoiPct pct={h.roiPct ?? 0}/>}
                  </p>)}
              </div>);
            })}
            </div>)}
          </section>)}

        {/* History Real + Pola Harga satu baris simetris
            (hemat ruang vertikal, feed tidak terdorong ke bar
            bawah HP). Pola Harga: create semua gratis + tape
            sampel/kandidat/Penuh berlabel ROI bersih, dropdown
            tertutup default, data terpisah wallet. */}
        <section className={`${CARD} min-w-0 space-y-2 overflow-hidden`} aria-label="History real dan pola harga">
          <div className={`grid gap-1.5 ${trialMode ? "grid-cols-1" : "grid-cols-2"}`}>
            {!trialMode && (<button type="button" aria-label="Buka dropdown history dan ringkasan detail order real" aria-expanded={showRealHistory} onClick={() => setShowRealHistory(!showRealHistory)} className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 text-sm font-bold">
              <Ico n="history" size={18}/>
              <span className="min-w-0 text-center break-words">History ({realHistory.length})</span>
              <span aria-hidden className="text-center">{showRealHistory ? "▴" : "▾"}</span>
            </button>)}
            <button type="button" aria-label="Buka dropdown pola harga terkumpul" aria-expanded={showPattern} onClick={() => { const next = !showPattern; setShowPattern(next); syncPatternUi(true); if (next) fetchPatternSummary(); }} className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 text-sm font-bold">
              <Ico n="coins" size={18}/>
              <span className="min-w-0 text-center break-words">Pola · {(patternSummary?.labeledTapes ?? (patternData.tapes ?? []).filter((t) => typeof t.roiNetPct === "number").length).toLocaleString("id-ID")} berlabel</span>
              <span aria-hidden className="text-center">{showPattern ? "▴" : "▾"}</span>
            </button>
          </div>
          {!trialMode && showRealHistory && (<HistoryOrderPanel records={realHistory} modeLabel="real" onClear={() => { realHistoryRef.current = []; setRealHistory([]); void persistLocal(REAL_HISTORY_KEY, ""); }}/>)}
          {showPattern && (<PricePatternPanel data={patternData} summary={patternSummary} live={patternLive} coins={coins} solUsd={solUsd} onSettings={updatePatternSettings} onClear={clearPatternData} onHeliusRefresh={refreshHeliusLimit}/>)}
        </section>

        {/* Konfigurasi dulu, tombol sniper (AUTO) di bawahnya,
            tepat di atas search/feed Koin baru. */}
        <section className={`${CARD} space-y-2`} aria-label="Auto snipe">
          <div className="flex items-stretch gap-1.5">
            {heliusBadge}
            <button type="button" aria-label={config.scanOn ? "Stop scan koin baru untuk irit kuota" : "Mulai scan koin baru lagi"} aria-pressed={!config.scanOn} onClick={() => {
            if (config.scanOn) {
                if (autoSnipe)
                    setAutoSnipe(false);
                saveConfig({ scanOn: false });
                setStreams({ pumpportal: "off", server: "off" });
                addLog("⏸️ Scan berhenti.");
            }
            else {
                saveConfig({ scanOn: true });
                setCoins([]);
                addLog("▶️ Scan jalan.");
            }
        }} className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border px-1 py-1.5 text-[11px] font-bold" style={config.scanOn
            ? { borderColor: "var(--yellow)", color: "var(--yellow)", background: "var(--surface2)" }
            : { borderColor: "var(--accent)", color: "var(--on-accent)", background: "var(--accent)" }}>
              {config.scanOn ? <><Ico n="pause" size={14}/> Stop Scan</> : <><Ico n="play" size={14}/> Scan</>}
            </button>
            <button type="button" aria-label={config.filtersOn ? "Matikan semua filter, mode cepat" : "Nyalakan filter"} aria-pressed={config.filtersOn} onClick={() => {
            const next = !config.filtersOn;
            saveConfig({ filtersOn: next });
            addLog(next ? "🛡️ Filter ON." : "⚡ Filter OFF — mode cepat.");
        }} className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border px-1 py-1.5 text-[11px] font-bold" style={config.filtersOn
            ? { borderColor: "var(--accent)", color: "var(--accent)", background: "var(--surface2)" }
            : { borderColor: "var(--yellow)", color: "#1a1205", background: "var(--yellow)" }}>
              {config.filtersOn ? <><Ico n="shield" size={14}/> Filter ON</> : <><Ico n="zap" size={14}/> Filter OFF</>}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-[var(--surface2)] px-1 py-2">
              <p className="mono text-sm font-bold">
                {trialMode
            ? (trial?.positions.filter((h) => h.status === "confirmed").length ?? 0)
            : holdings.filter((h) => h.status === "confirmed").length}
                /{config.maxOpen}
                {(trialMode
            ? trial?.positions.some((h) => h.status === "pending")
            : holdings.some((h) => h.status === "pending")) && (<span style={{ color: "var(--yellow)" }}>
                    {" +"}
                    {trialMode
                ? trial?.positions.filter((h) => h.status === "pending").length
                : holdings.filter((h) => h.status === "pending").length}
                  </span>)}
              </p>
              <p className="text-[10px] font-bold text-[var(--dim)]">OPEN</p>
            </div>
            <div className="rounded-lg bg-[var(--surface2)] px-1 py-2">
              <p className="mono text-sm font-bold">
                ${(trialMode ? trialSpent : spent).toFixed(2)}
                <span className="text-[var(--dim)]">/{trialMode && config.capUsd <= 0 ? "∞" : `$${config.capUsd}`}</span>
              </p>
              <p className="text-[10px] font-bold text-[var(--dim)]">TERPAKAI</p>
            </div>
            <div className="rounded-lg bg-[var(--surface2)] px-1 py-2">
              <p className="mono text-sm font-bold">
                {config.autoSell ? `${config.takeProfitPct}% / ${config.stopLossPct}%` : "OFF"}
              </p>
              <p className="text-[10px] font-bold text-[var(--dim)]">TP / SL</p>
            </div>
          </div>
          {/* Kolom notif: notif yang sedang terjadi tampil
            melebar full-width satu baris per notif (teks
            wrap, tidak kepotong), tiap baris bisa
            dihilangkan lewat tombol ✕. */}
          {notifCount > 0 && (<div className="space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-2" aria-label="Kolom notifikasi">
              {showDetectNotif && (<div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 text-[var(--accent)]">
                    <Ico n="zap" size={15}/>
                  </span>
                  <p className="mono min-w-0 flex-1 text-xs break-words text-[var(--dim)]">
                    {(() => {
                        const liveCoin = coins.find((c) => c.mint === lastDetect.mint);
                        const liveScore = liveCoin ? scoreOfCoin(liveCoin) : lastDetect.score;
                        return `${lastDetect.symbol} · Score ${liveScore} · ${lastDetect.ageSec.toFixed(1).replace(".", ",")} dtk`;
                    })()}
                  </p>
                  <button type="button" aria-label="Hilangkan notif deteksi" onClick={() => setHiddenNotifKinds((prev) => [...prev, "detect"])} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]">
                    <Ico n="x" size={14}/>
                  </button>
                </div>)}
              {showSkipNotif && (<div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0" style={{ color: "var(--yellow)" }}>
                    <Ico n="skip" size={15}/>
                  </span>
                  <p className="mono min-w-0 flex-1 text-xs break-words" style={{ color: "var(--yellow)" }}>
                    {lastSkip}
                  </p>
                  <button type="button" aria-label="Hilangkan notif skip" onClick={() => setHiddenNotifKinds((prev) => [...prev, "skip"])} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]">
                    <Ico n="x" size={14}/>
                  </button>
                </div>)}
              {showHeliusNotif && heliusLimitNow && (<div className="flex items-start gap-2" role="alert">
                  <span aria-hidden className="live-dot mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: "var(--red)" }}/>
                  <p className="mono min-w-0 flex-1 text-xs font-bold break-words" style={{ color: "var(--red)" }}>
                    Helius limit{heliusLimitNow.at ? ` jam ${fmtJam(heliusLimitNow.at)}` : ""} ({heliusLimitNow.kind === "429" ? "429" : "cap harian"}) · kredit {heliusLimitNow.credits.toLocaleString("id-ID")}/{heliusLimitNow.cap.toLocaleString("id-ID")} · {heliusLimitNow.kind === "429" ? "dicoba lagi otomatis tiap 10 detik" : "Helius berhenti sampai reset harian"} · jalur publik tetap jalan
                  </p>
                  <button type="button" aria-label="Coba lagi Helius sekarang dari notif limit" onClick={() => void refreshHeliusLimit()} className="shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-bold" style={{ background: "var(--red)", color: "#1a0505" }}>↻ Coba lagi</button>
                  <button type="button" aria-label="Hilangkan notif Helius limit" onClick={() => setHiddenNotifKinds((prev) => [...prev, heliusNotifKey])} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]">
                    <Ico n="x" size={14}/>
                  </button>
                </div>)}
              {visibleWarnings.map((item) => (<div key={item.text} role="alert" className="space-y-1.5">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0" style={{ color: "var(--yellow)" }}>
                      <Ico n="alert" size={15}/>
                    </span>
                    <p className="min-w-0 flex-1 text-xs break-words">
                      Setting {trialMode ? "TRIAL" : "REAL"} bikin tidak ada
                      koin yang lolos: {item.text}
                    </p>
                    <button type="button" aria-label="Hilangkan notif peringatan setting ini" onClick={() => dismissWarning(`${trialMode ? "trial" : "real"}:${item.text}`)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]">
                      <Ico n="x" size={14}/>
                    </button>
                  </div>
                  <button type="button" aria-label={`Perbaiki: ${item.fixLabel}`} onClick={() => {
                    saveConfig(item.fix);
                    addLog(`🔧 ${item.fixLabel} (perbaikan setting mustahil lolos).`);
                }} className="ml-6 rounded-full border px-2.5 py-1 text-[11px] font-bold" style={{ borderColor: "var(--yellow)", color: "var(--yellow)" }}>
                    {item.fixLabel}
                  </button>
                </div>))}
            </div>)}
          <div className="flex items-stretch gap-1.5">
          <button type="button" id="gerigi-konfigurasi" aria-label={trialMode
            ? "Buka konfigurasi bot snipe trial"
            : "Buka konfigurasi bot snipe, setingan wallet dan RPC"} aria-expanded={showConfig} onClick={() => {
            if (showConfig)
                setOpenConfigGroup(null);
            else {
                configBaselineRef.current = {
                    mode: trialMode ? "trial" : "real",
                    config: { ...config },
                };
                setConfigSavedNote("");
            }
            setShowConfig(!showConfig);
        }} className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-sm font-bold">
            <Ico n="gear" size={18}/>
            {trialMode ? "Konfigurasi TRIAL" : "Konfigurasi · Wallet · RPC"}
            <Ico n={showConfig ? "chevUp" : "chevDown"} size={16}/>
          </button>
          <button type="button" aria-label={`Akses langsung pilihan filter by pola tersimpan${patternFiltersOf(config).length ? `, ${patternFiltersOf(config).length} pola aktif` : ""}`} aria-expanded={showPatternQuick} onClick={() => { setShowPatternQuick(true); fetchPatternSummary(); }} className="flex w-12 shrink-0 items-center justify-center rounded-lg border text-lg" style={patternFiltersOf(config).length ? { background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)" } : { borderColor: "var(--border)", background: "var(--surface2)" }}>🧬</button>
          </div>
          {showConfig && (<div className="space-y-2">
              {/* Kelompok fungsi, masing-masing dropdown
                tertutup: ketuk judulnya untuk membuka,
                membuka satu menutup yang lain. */}
              {!trialMode &&
                configGroup("wallet", "key", "Wallet + RPC", encrypted ? short(encrypted.publicKey) : "belum ada wallet", <>
              {/* Setingan wallet + RPC tinggal di gerigi ini
                        (mode real saja); password/PIN buka kunci bukan
                        di sini — overlay di atas dompet. */}
              {!trialMode && (<div className="space-y-2" aria-label="Setingan wallet dan RPC">
                <label className="flex items-center justify-between gap-2 text-sm font-bold">
                  Simpan sesi (tanpa PIN)
                  <input type="checkbox" checked={rememberSession} aria-label="Simpan sesi login wallet di HP ini tanpa PIN saat dibuka lagi" onChange={(e) => toggleRememberSession(e.target.checked)} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
                </label>
                <p className="mono text-xs text-[var(--dim)]">{storeStatus}</p>
                {!encrypted && (<div className="space-y-2">
                    <label className="block text-xs font-bold text-[var(--dim)]">
                      Private key burner
                      <textarea value={importText} onChange={(e) => setImportText(e.target.value)} aria-label="Private key wallet Sniper Faster" autoCapitalize="off" spellCheck={false} rows={2} placeholder="Private key base58 / array JSON…" className={`${INPUT} mono mt-1`}/>
                    </label>
                    <label className="block text-xs font-bold text-[var(--dim)]">
                      PIN enkripsi (min 6 karakter)
                      <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} aria-label="PIN enkripsi wallet Sniper Faster" className={`${INPUT} mt-1`}/>
                    </label>
                    <button type="button" aria-label="Simpan wallet Sniper Faster terenkripsi awet" disabled={busy === "impor" || !importText.trim() || pin.length < 6} onClick={() => void (async () => {
                                setBusy("impor");
                                setError("");
                                try {
                                    const kp = await parsePrivateKey(importText.trim());
                                    const enc = await encryptWallet(kp, pin);
                                    const saved = await persistLocal(WALLET_KEY, JSON.stringify(enc));
                                    setEncrypted(enc);
                                    setKeypair(kp);
                                    setImportText("");
                                    setPin("");
                                    addLog(saved
                                        ? `🔓 Wallet ${short(kp.publicKey)} tersimpan terenkripsi PIN + awet di browser ini, tidak perlu impor ulang.`
                                        : `🔓 Wallet ${short(kp.publicKey)} terbuka, tapi simpan awet ke server gagal — cek status penyimpanan di panel wallet.`);
                                    if (rememberSession)
                                        void persistSession(kp);
                                }
                                catch (e) {
                                    setError(errText(e));
                                }
                                finally {
                                    setBusy("");
                                }
                            })()} className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 font-bold disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                      <Ico n="save" size={18}/> Simpan + buka
                    </button>
                  </div>)}
                {encrypted && (<div className="flex gap-2">
                    {keypair && (<button type="button" aria-label="Kunci wallet Sniper Faster dan hapus sesi login" onClick={() => void (async () => {
                                    setAutoSnipe(false);
                                    setKeypair(null);
                                    setBalance(null);
                                    // Kunci = minta PIN lagi berikutnya: hapus
                                    // sesi + matikan simpan sesi sampai di-ON-kan
                                    // lagi lewat centangnya.
                                    setRememberSession(false);
                                    void persistLocal(REMEMBER_KEY, "0");
                                    void persistLocal(SESSION_KEY, null);
                                    await clearWalletSession();
                                    setSessionSaved(false);
                                    addLog("🔒 Wallet dikunci + sesi login dihapus, auto snipe mati. Buka lagi perlu PIN (centang simpan sesi kalau mau tanpa PIN lagi).");
                                })()} className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-sm font-bold">
                        <Ico n="lock" size={17}/> Kunci
                      </button>)}
                    <button type="button" aria-label="Hapus wallet Sniper Faster dari penyimpanan awet" onClick={() => setConfirmDialog({
                                title: "Hapus wallet?",
                                message: "Wallet dan sesi login dihapus dari penyimpanan awet dan HP ini. Private key tidak bisa dipulihkan dari app.",
                                yaLabel: "Ya, hapus",
                                danger: true,
                                onYa: () => {
                                    void persistLocal(WALLET_KEY, null);
                                    void persistLocal(SESSION_KEY, null);
                                    void clearWalletSession();
                                    setSessionSaved(false);
                                    setEncrypted(null);
                                    setKeypair(null);
                                    setAutoSnipe(false);
                                    addLog("Wallet + sesi login Sniper Faster dihapus dari penyimpanan awet + HP ini.");
                                },
                            })} className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold" style={{ border: "1px solid var(--red)", color: "var(--red)" }}>
                      <Ico n="trash" size={17}/>
                      Hapus
                    </button>
                  </div>)}
                <label className="block text-xs font-bold text-[var(--dim)]">
                  URL RPC Helius (opsional)
                  <span className="mt-1 flex gap-2">
                    <input type={showRpc ? "text" : "password"} value={rpcDraft} onChange={(e) => setRpcDraft(e.target.value)} aria-label="URL RPC Helius" autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="wss://mainnet.helius-rpc.com/?api-key=… atau https://…" className={`${INPUT} mono min-w-0 flex-1 text-xs`}/>
                    <button type="button" aria-label={showRpc ? "Sembunyikan URL RPC dan api-key" : "Lihat URL RPC dan api-key"} aria-pressed={showRpc} onClick={() => setShowRpc(!showRpc)} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)]">
                      <Ico n={showRpc ? "eyeOff" : "eye"} size={20}/>
                    </button>
                  </span>
                </label>
                <p className="text-xs font-semibold text-[var(--dim)]" role="status">
                  {userRpc
                            ? `Aktif: ${rpcHost(userRpc)} · gagal/lambat otomatis jatuh ke RPC publik.`
                            : "Belum diset — app memakai RPC publik otomatis untuk dompet, harga, preview trial, dan konfirmasi."}
                </p>
                <div className="flex gap-2">
                  <button type="button" aria-label="Tes RPC Helius" disabled={busy === "rpc" || !(rpcDraft.trim() || rpc)} onClick={() => void (async () => {
                            setBusy("rpc");
                            setError("");
                            setNotice("");
                            setRpcDebug([]);
                            const url = validRpc(rpcDraft.trim() || rpc);
                            if (!url) {
                                setError("Tes RPC gagal: URL harus https:// atau wss:// yang valid, contoh wss://mainnet.helius-rpc.com/?api-key=…");
                                setBusy("");
                                return;
                            }
                            const host = rpcHost(url);
                            // Debug 5 jalur sekaligus supaya ketahuan
                            // persis yang diblokir: Helius browser
                            // (HTTPS+WSS), pembanding browser lain
                            // (PublicNode HTTPS, PumpPortal WSS), dan
                            // relay server sendiri ke RPC yang sama.
                            const [httpsRes, wssRes, pubRes, ppRes, srvRes] = await Promise.allSettled([
                                rpcDirect([url], "getSlot", [{ commitment: "processed" }], 8000),
                                testRpcWss(url, 8000),
                                rpcDirect([PUBLIC_RPC], "getSlot", [{ commitment: "processed" }], 8000),
                                testPumpPortalWss(6000),
                                api.testRpc({ rpcUrl: url }),
                            ]);
                            const srvOk = srvRes.status === "fulfilled" && srvRes.value.ok;
                            const rows = [
                                {
                                    label: `Helius HTTPS browser`,
                                    ok: httpsRes.status === "fulfilled",
                                    detail: httpsRes.status === "fulfilled"
                                        ? `slot ${Number(httpsRes.value.result).toLocaleString("id-ID")} · ${httpsRes.value.ms}ms`
                                        : errText(httpsRes.reason),
                                },
                                {
                                    label: `Helius WSS browser`,
                                    ok: wssRes.status === "fulfilled",
                                    detail: wssRes.status === "fulfilled"
                                        ? `subscribe ${wssRes.value.ms}ms`
                                        : errText(wssRes.reason),
                                },
                                {
                                    label: `PublicNode HTTPS browser (pembanding)`,
                                    ok: pubRes.status === "fulfilled",
                                    detail: pubRes.status === "fulfilled"
                                        ? `slot ${Number(pubRes.value.result).toLocaleString("id-ID")} · ${pubRes.value.ms}ms`
                                        : errText(pubRes.reason),
                                },
                                {
                                    label: `PumpPortal WSS browser (pembanding)`,
                                    ok: ppRes.status === "fulfilled",
                                    detail: ppRes.status === "fulfilled"
                                        ? `nyambung ${ppRes.value.ms}ms`
                                        : errText(ppRes.reason),
                                },
                                {
                                    label: `Server Muse → ${host} (relay)`,
                                    ok: srvOk,
                                    detail: srvRes.status === "fulfilled"
                                        ? srvRes.value.ok
                                            ? `slot ${srvRes.value.slot.toLocaleString("id-ID")} · ${srvRes.value.ms}ms`
                                            : srvRes.value.message
                                        : "server sendiri tidak terhubung",
                                },
                            ];
                            setRpcDebug(rows);
                            const heliusBrowserOk = httpsRes.status === "fulfilled" || wssRes.status === "fulfilled";
                            if (heliusBrowserOk || srvOk)
                                saveRpcLocal(url);
                            if (httpsRes.status === "fulfilled" && wssRes.status === "fulfilled") {
                                setNotice(`✓ Helius nyambung, RPC tersimpan.`);
                                addLog(`✓ Tes RPC: Helius HTTPS+WSS browser nyambung, RPC ${host} tersimpan awet.`);
                            }
                            else if (srvOk) {
                                // Kesimpulan debug: api-key/URL benar
                                // (server nyambung), jalur HP ke domain
                                // Helius yang mati. App tetap jalan:
                                // deteksi + broadcast + buat transaksi
                                // dibalapkan relay server sendiri.
                                setNotice(`✓ RPC ${host} tersimpan — jalan lewat relay server.`);
                                addLog(`✓ Tes RPC: relay server→${host} nyambung.`);
                            }
                            else {
                                setError(`Tes RPC gagal semua jalur — cek URL/api-key Helius.`);
                                addLog(`❌ Tes RPC debug: semua jalur gagal termasuk relay server.`);
                            }
                            setBusy("");
                        })()} className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-sm font-bold disabled:opacity-50">
                    {busy === "rpc" ? "Mengetes…" : "Tes RPC"}
                  </button>
                  <button type="button" aria-label="Simpan RPC Helius awet" onClick={() => {
                            const clean = rpcDraft.trim();
                            const normalized = clean ? validRpc(clean) : "";
                            if (clean && !normalized) {
                                setError("URL RPC harus https:// atau wss:// yang valid.");
                                return;
                            }
                            setError("");
                            saveRpcLocal(normalized);
                            addLog(normalized
                                ? `✓ RPC ${rpcHost(normalized)} tersimpan awet untuk deteksi server sendiri + relay.`
                                : "RPC dihapus, feed tetap PumpPortal + server (RPC publik), broadcast PublicNode + Jito.");
                        }} className="min-w-0 flex-1 rounded-lg px-3 py-2 text-sm font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                    Simpan RPC
                  </button>
                </div>
                {rpcDebug.length > 0 && (<ul className="space-y-1" aria-label="Hasil debug jalur RPC">
                    {rpcDebug.map((row) => (<li key={row.label} className="mono text-xs break-words">
                        <span style={{ color: row.ok ? "var(--accent)" : "var(--red)" }}>
                          {row.ok ? "✓" : "✗"} {row.label}
                        </span>{" "}
                        <span className="text-[var(--dim)]">· {row.detail}</span>
                      </li>))}
                  </ul>)}
                </div>)}
                  </>)}
              {trialMode &&
                configGroup("trial", "flask", "Trial", `latency beli ${trialLatencyMsFor("beli")}ms · jual ${trialLatencyMsFor("jual")}ms`, <>
              {/* Jeda latency trial tinggal di gerigi ini, bukan
                        di kartu dompet trial. */}
              {trialMode && (<div className="grid grid-cols-2 gap-2">
                  {trialNumField("Jeda latency (ms, 0=auto)", "trialLatencyMs", [0, 380, 720, 1500])}
                  <div className="flex flex-col gap-2 pt-5">
                    <span className={`${CHIP} flex-1`}>
                      Buy&nbsp;<span className="mono">{trialLatencyMsFor("beli")}ms</span>
                    </span>
                    <span className={`${CHIP} flex-1`}>
                      Sell&nbsp;<span className="mono">{trialLatencyMsFor("jual")}ms</span>
                    </span>
                  </div>
                </div>)}
                  </>)}
              {configGroup("beli", "coins", "Beli & Fee", `$${config.buyUsd}/token · fee+tip $${(config.priorityFeeUsd + (config.useJito ? config.tipUsd : 0)).toFixed(2)}`, <>
              <div className="grid grid-cols-3 gap-1.5" aria-label="Preset priority fee dan tip">
                {[
                    { label: "Hemat $0,06", priorityFeeUsd: 0.03, tipUsd: 0.03 },
                    { label: "Kompetitif $0,12", priorityFeeUsd: 0.06, tipUsd: 0.06 },
                    { label: "Agresif $0,48", priorityFeeUsd: 0.18, tipUsd: 0.3 },
                ].map((preset) => (<button key={preset.label} type="button" aria-label={`Preset fee dan tip ${preset.label}`} onClick={() => saveConfig({ priorityFeeUsd: preset.priorityFeeUsd, tipUsd: preset.tipUsd, useJito: true })} className="min-w-0 truncate rounded-full border border-[var(--border)] bg-[var(--surface2)] px-1 py-1.5 text-center text-[11px] font-bold" style={config.priorityFeeUsd === preset.priorityFeeUsd && config.tipUsd === preset.tipUsd
                        ? { color: "var(--accent)", borderColor: "var(--accent)" }
                        : undefined}>
                    {preset.label}
                  </button>))}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {numField("Beli (USD)", "buyUsd", [0.1, 0.5, 1, 2, 5])}
                {numField("Slippage %", "slippage")}
                {numField("Priority fee (USD)", "priorityFeeUsd")}
                {numField("Tip Jito (USD)", "tipUsd")}
                {numField("Cap slippage % (0=off)", "maxSlippagePct")}
                {numField("Cap fee+tip (USD, 0=off)", "maxTipUsd")}
              </div>
              <p className="mono text-xs text-[var(--dim)]">
                beli ${config.buyUsd} {solOfUsd(config.buyUsd)} · fee+tip $
                {(config.priorityFeeUsd + (config.useJito ? config.tipUsd : 0)).toFixed(2)}
                {solUsd > 0 ? ` · 1 SOL ≈ $${solUsd.toFixed(2)}` : ""}
              </p>
                </>)}
              {configGroup("jalur", "zap", "Jalur Cepat", `${[config.useJito, config.batchBundle, config.templateBuy, config.senderRace, config.serverDetect].filter(Boolean).length}/5 ON`, <>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Jito multi-jalur
                <input type="checkbox" checked={config.useJito} aria-label="Kirim multi jalur ikut Jito block engine" onChange={(e) => saveConfig({ useJito: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Batch bundle Jito
                <input type="checkbox" checked={config.batchBundle} aria-label="Mode batch Jito bundle multi region dibalapkan jalur biasa" onChange={(e) => saveConfig({ batchBundle: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Template lokal (tanpa PumpPortal)
                <input type="checkbox" checked={config.templateBuy} aria-label="Template transaksi buy lokal buy_v3, tanpa menunggu PumpPortal membuat transaksi" onChange={(e) => saveConfig({ templateBuy: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Race Helius Sender
                <input type="checkbox" checked={config.senderRace} aria-label="Broadcast balapan ikut Helius Sender, tip dibagi separuh Jito separuh Sender" onChange={(e) => saveConfig({ senderRace: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Deteksi server
                <input type="checkbox" checked={config.serverDetect} aria-label="Deteksi server sendiri lewat HTTP long poll" onChange={(e) => saveConfig({ serverDetect: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
                </>)}
              {configGroup("scalp", "zap", "Template Scalping <1 Menit", config.activeTemplate ? `aktif: ${config.activeTemplate} · manual OFF` : "22 template · manual", <>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                22 template: 20 dari riset GitHub scalping pump.fun 29 Des 2026 + Copet Cepat/Konfirmasi (momentum 6 detik pertama, puncak median ±30% di detik 5–6) (Chainstack, Diablo, snipe5, Dorado, m3n4ce, Charon) — <b>hipotesis trial, bukan jaminan profit</b>: bukti profit teraudit hampir tidak ada, postmortem live rinci berakhir rugi, fee curve 1,25%/sisi. Filter dip%/curve% diadaptasi ke swarm/mcap yang app punya. Sekali pakai, template yang berlaku penuh dan <b>setting konfigurasi manual OFF</b>; ukuran beli/cap tetap punyamu. ROI tiap template tercatat di Ringkasan Detail Order.
              </p>
              {config.activeTemplate && (
                <button type="button" aria-label="Kembali manual, pulihkan setting konfigurasi sebelumnya" onClick={restoreManualConfig} className="w-full rounded-xl px-3 py-3 text-sm font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                  ↩️ Kembali manual (pulihkan setting sebelumnya)
                </button>
              )}
              <div className="grid grid-cols-2 gap-1.5">
                {SCALP_TEMPLATES.map((tpl) => (
                  <button key={tpl.name} type="button" aria-label={`Pakai template scalping ${tpl.name}`} aria-pressed={config.activeTemplate === tpl.name} onClick={() => applyScalpTemplate(tpl)} className="min-w-0 rounded-xl border px-2.5 py-2.5 text-left" style={config.activeTemplate === tpl.name
                    ? { background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)" }
                    : { borderColor: "var(--border)", background: "var(--surface2)" }}>
                    <span className="block text-xs font-bold break-words">{tpl.name}</span>
                    <span className="block text-[11px] leading-snug break-words opacity-80">{tpl.desc}</span>
                    <span className="mono block text-[11px] font-bold">TP {tpl.cfg.takeProfitPct}% · SL {tpl.cfg.stopLossPct}% · {tpl.cfg.holdSec}dtk</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                Sumber: <a className="underline" target="_blank" rel="noreferrer" href="https://github.com/chainstacklabs/pumpfun-bonkfun-bot/blob/HEAD/bots/bot-sniper-2-logs.yaml">Chainstack</a> · <a className="underline" target="_blank" rel="noreferrer" href="https://github.com/cryptodiablo/diabloarb/blob/main/SCALPER.md">Diablo Scalper</a> · <a className="underline" target="_blank" rel="noreferrer" href="https://github.com/DoradoDevs/solana-pumpfun-sniper-bot/blob/main/config/default.yaml">DoradoDevs</a> · <a className="underline" target="_blank" rel="noreferrer" href="https://github.com/m3n4ce-dev/meme_traderv1/blob/main/docs/STRATEGY.md">m3n4ce</a> · <a className="underline" target="_blank" rel="noreferrer" href="https://pump.fun/docs/fees">fee pump.fun</a>. Uji di Trial dulu, bandingkan ROI net antar template di Ringkasan Detail Order.
              </p>
                  </>)}
              {configGroup("filter", "shield", "Filter Koin", config.filtersOn ? `ON · ${filterVersionLabel(config)}${v3Active(config) ? ` · Level ${v3LevelOf(config)}%` : ""}${patternFiltersOf(config).length ? ` · 🧬 ${patternFiltersOf(config).length} pola` : ""}` : "OFF", config.filtersOn ? (<>
              <div className="grid grid-cols-3 gap-1.5" aria-label="Pilihan versi filter V1 V2 V3, bisa dikombinasi">
                {[
                    ["v1", "V1"],
                    ["v2", "V2"],
                    ["v3", "V3"],
                ].map(([ver, label]) => {
                    const active = filterVersionOf(config).includes(ver);
                    return (<button key={ver} type="button" aria-label={`Filter ${label} ${active ? "aktif, ketuk untuk matikan" : "mati, ketuk untuk nyalakan"}`} aria-pressed={active} onClick={() => {
                    const next = toggleFilterVersion(config, ver);
                    if (next === filterVersionOf(config)) {
                        addLog(`🧩 Filter ${label} satu-satunya yang aktif — nyalakan versi lain dulu sebelum mematikannya.`);
                        return;
                    }
                    saveConfig({ filterVersion: next, scoreMode: next === "v2" ? "riset" : "simple", templateName: next.includes("v3") ? `Filter V3 Level ${v3LevelOf(config)}%` : next.includes("v2") ? "Riset Creator" : "" });
                    addLog(`🧩 Filter ${filterVersionLabel(next)} aktif${next.length > 2 ? " (AND: semua yang aktif wajib lolos)" : ""}${next.includes("v3") ? ` · V3 Level ${v3LevelOf(config)}%` : ""}.`);
                }} className="min-w-0 rounded-xl px-2 py-2.5 text-sm font-bold break-words" style={active
                    ? { background: "var(--accent)", color: "var(--on-accent)" }
                    : { border: "1px solid var(--border)", color: "var(--dim)", background: "var(--surface2)" }}>
                    {active ? "✓ " : ""}{label}
                  </button>);
                })}
              </div>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                Ketuk untuk nyala/mati — bisa salah satu atau kombinasi (AND, semua wajib lolos). <b>V1</b> = filter custom sekarang. <b>V2</b> = Riset Creator (Score ≥{researchMinScoreOf(config)} + HARD veto). <b>V3</b> = satu seekbar Level, kombinasinya otomatis.
              </p>
              <div className="min-w-0 space-y-1.5" aria-label="Filter by pola tersimpan">
                <p className="text-sm font-bold break-words">🧬 Filter by Pola{patternFiltersOf(config).length ? ` · ${patternFiltersOf(config).length} pola aktif: ${patternFiltersOf(config).map((entry) => entry.name).join(" + ")}` : ""}</p>
                <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">Ranking per golongan <b>Mayhem · Biasa · 🛡️ Trust</b>. Ketuk pola nyala/mati — <b>bisa beberapa sekaligus</b>. Biasa/Mayhem lolos mirip ≥70%; <b>Trust</b> (100% profit dari data, nol minus) fleksibel <b>toleransi 10% di karakter inti/unik</b>: kemiripan inti ≥90% (tidak harus sama 100%), hal sepele tidak dihitung, minimal 2 inti terbaca atau tidak lolos. Hold dinamis rata-rata durasi profit semua token pola. TP/SL/hold ikut pola paling mirip. Anti Rug HARD tetap memblokir Mayhem.</p>
                {(() => {
                  const allList = Array.isArray(patternSummary?.groups) ? patternSummary.groups : pricePatternStats(patternData?.tapes ?? []);
                  const list = allList.filter((g) => patternGroupMode === "mayhem" ? g.mayhem : patternGroupMode === "trust" ? g.trust : !g.mayhem).sort((a, b) => patternGroupMode === "trust" ? (b.trustScore ?? 0) - (a.trustScore ?? 0) || b.totalRoiPct - a.totalRoiPct : b.totalRoiPct - a.totalRoiPct).slice(0, 10);
                  const selectedKeys = new Set(patternFiltersOf(config).map((entry) => entry.key));
                  return (<div className="space-y-1.5">
                    <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Golongan pola filter: Mayhem, Biasa, atau Trust">
                      {[["mayhem", `⚠️ Mayhem (${allList.filter((g) => g.mayhem).length})`], ["biasa", `Biasa (${allList.filter((g) => !g.mayhem).length})`], ["trust", `🛡️ Trust (${allList.filter((g) => g.trust).length})`]].map(([value, label]) => (<button key={value} type="button" aria-label={`Tampilkan pola filter golongan ${label}`} aria-pressed={patternGroupMode === value} onClick={() => setPatternGroupMode(value)} className="min-w-0 rounded-lg border px-1 py-2 text-xs font-bold break-words" style={patternGroupMode === value ? { background: value === "mayhem" ? "var(--yellow)" : "var(--accent)", color: value === "mayhem" ? "#1a1205" : "var(--on-accent)", borderColor: value === "mayhem" ? "var(--yellow)" : "var(--accent)" } : { borderColor: "var(--border)", background: "var(--surface2)", color: "var(--dim)" }}>{label}</button>))}
                    </div>
                    {!list.length && (<p className="rounded-lg bg-[var(--surface2)] px-3 py-2.5 text-center text-xs text-[var(--dim)]">Belum ada pola{patternGroupMode === "trust" ? " Trust yang lolos syarat 100% profit (≥3 tape, semua win, nol minus)" : patternGroupMode === "mayhem" ? " tersimpan golongan Mayhem" : " tersimpan golongan Biasa"} — biarkan Pola Harga mengumpulkan dulu.</p>)}
                    <div className="list-scroll max-h-72 space-y-1.5 overflow-y-auto pr-0.5" aria-label="Listview pola tersimpan, geser untuk lihat semua">
                    {list.map((g, rankIdx) => (<button key={g.key} type="button" aria-label={`${selectedKeys.has(g.key) ? "Matikan" : "Nyalakan"} pola ${g.name}${g.mayhem ? " Mayhem" : ""} sebagai filter, ROI total ${Math.round(g.totalRoiPct)} persen, TP ${g.exit.tpPct} persen SL ${g.exit.slPct} persen hold ${g.exit.holdSec} detik`} aria-pressed={selectedKeys.has(g.key)} onClick={() => {
                      const applyPattern = () => togglePatternFilter(g);
                      // Pola Mayhem: peringatan dulu sebelum dinyalakan.
                      if (g.mayhem && !selectedKeys.has(g.key)) setPendingMayhemPattern({ ...g, applyPattern });
                      else applyPattern();
                    }} className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border px-3 py-2.5 text-left" style={selectedKeys.has(g.key) ? { background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)", ...(g.mayhem ? { borderLeft: "6px solid var(--yellow)" } : {}) } : { borderColor: "var(--border)", background: "var(--surface2)", ...(g.mayhem ? { borderLeft: "6px solid var(--yellow)" } : {}) }}>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold break-words">{selectedKeys.has(g.key) ? "✓ " : ""}#{rankIdx + 1} {g.name} · {g.n} tape · win {Math.round(g.winPct)}%{g.trust && (<span className="ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>🛡️ TRUST {g.trustScore ?? ""}</span>)}{g.mayhem && (<span className="ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-bold" style={{ background: "var(--yellow)", color: "#1a1205" }}>⚠️ MAYHEM</span>)}</span>
                        <span className="mono block text-[11px] font-semibold break-words opacity-80">TP {g.exit.tpPct}% · SL {g.exit.slPct}% · hold {g.exit.holdSec}dtk{g.exit.profitDurationAvgSec != null ? ` · durasi profit rata-rata ${String(g.exit.profitDurationAvgSec).replace(".", ",")}dtk/${g.exit.profitDurationN} token` : ""}</span>
                      </span>
                      <span className="mono text-right text-xs font-bold whitespace-nowrap" style={{ color: selectedKeys.has(g.key) ? "inherit" : g.totalRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>ROI {fmtPctSigned(g.totalRoiPct)}</span>
                    </button>))}
                    </div>
                  </div>);
                })()}
                {pendingMayhemPattern && (<div className="sticky bottom-2 z-10 space-y-2 rounded-xl border px-3 py-2.5 shadow-lg" style={{ borderColor: "var(--yellow)", borderLeft: "6px solid var(--yellow)", background: "var(--surface2)" }} role="alert">
                  <p className="text-xs leading-relaxed font-bold break-words" style={{ color: "var(--yellow)" }}>⚠️ Pola ini MAYHEM: {pendingMayhemPattern.name} · {pendingMayhemPattern.n} tape.<span className="block font-semibold" style={{ color: "var(--text)" }}>Profit: {pendingMayhemPattern.wins} win · rata-rata {fmtPctSigned(pendingMayhemPattern.avgWinPct)} · total {fmtPctSigned(pendingMayhemPattern.winTotalPct)}<br/>Minus: {pendingMayhemPattern.losses} tape · rata-rata {fmtPctSigned(pendingMayhemPattern.avgLossPct)} · total {fmtPctSigned(pendingMayhemPattern.lossTotalPct)}<br/>ROI bersih total {fmtPctSigned(pendingMayhemPattern.totalRoiPct)} · rata-rata per tape {fmtPctSigned(pendingMayhemPattern.avgRoiPct)}</span>Mayhem bisa rug lebih cepat — tetap import/pakai pola ini jadi filter?</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button type="button" aria-label="Tetap pakai pola Mayhem ini jadi filter" onClick={() => { pendingMayhemPattern.applyPattern(); setPendingMayhemPattern(null); }} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={{ background: "var(--yellow)", color: "#1a1205" }}>Tetap pakai Mayhem</button>
                    <button type="button" aria-label="Batal pakai pola Mayhem" onClick={() => setPendingMayhemPattern(null)} className="min-w-0 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-bold break-words text-[var(--dim)]">Batal</button>
                  </div>
                </div>)}
                {patternFiltersOf(config).length > 0 && (<button type="button" aria-label="Matikan semua filter by pola" onClick={clearPatternFilters} className="w-full rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-bold text-[var(--dim)]">Matikan semua Filter by Pola ({patternFiltersOf(config).length})</button>)}
              </div>
              {v3Active(config) && (() => {
                const level = v3Draft ?? v3LevelOf(config);
                const eff = effectiveFilterCfg({ ...config, v3Level: level });
                const levelLabel = level < 30 ? "Longgar" : level < 55 ? "Seimbang" : level < 80 ? "Ketat" : "Sangat ketat";
                const commitV3 = () => {
                    if (v3Draft != null && v3Draft !== v3LevelOf(config)) {
                        saveConfig({ v3Level: v3Draft, templateName: `Filter V3 Level ${v3Draft}%` });
                        addLog(`🎚️ Filter V3 Level ${v3Draft}% aktif — kombinasi filter menyesuaikan otomatis, TP/SL/hold tetap ikut setting bot.`);
                    }
                    setV3Draft(null);
                };
                const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
                return (<div className="min-w-0 space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-3" aria-label="Filter V3 Level Akurasi">
                  <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <p className="min-w-0 text-sm font-bold break-words">🎚️ Filter V3 · Level Akurasi</p>
                    <p className="mono text-right text-lg font-bold whitespace-nowrap" style={{ color: "var(--accent)" }}>{level}%</p>
                  </div>
                  <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                    <b>{levelLabel}</b> — level rendah longgar, level tinggi makin ketat di semua filter sekaligus. Dirancang paling akurat menurut riset, <b>belum terbukti profit</b> sebelum data trial cukup; akurasi/ROI per level tercatat di Ringkasan Detail Order. TP/SL/hold ikut setting bot ({config.takeProfitPct}%/{config.stopLossPct}%/{config.holdSec}dtk), V3 tidak mengubahnya.
                  </p>
                  <input type="range" min={0} max={100} step={1} value={level} aria-label="Level Filter V3 persen, 0 longgar sampai 100 paling ketat" onChange={(e) => setV3Draft(Number(e.target.value))} onPointerUp={commitV3} onTouchEnd={commitV3} onKeyUp={commitV3} onBlur={commitV3} className="w-full accent-[var(--accent)]"/>
                  <div className="mono grid grid-cols-3 text-[11px] font-bold text-[var(--dim)]" aria-hidden>
                    <span>0% longgar</span>
                    <span className="text-center">50%</span>
                    <span className="text-right">100% ketat</span>
                  </div>
                  <button type="button" aria-label="Buka ringkasan kombinasi Filter V3 level terpilih" aria-expanded={showV3Info} onClick={() => setShowV3Info(!showV3Info)} className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_1rem] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-left text-sm font-bold">
                    <Ico n="shield" size={18}/>
                    <span className="min-w-0 text-center break-words">Kombinasi Level {level}% itu apa saja?</span>
                    <span aria-hidden className="text-center">{showV3Info ? "▴" : "▾"}</span>
                  </button>
                  {showV3Info && (<ul className="mono min-w-0 space-y-1 text-[11px] leading-relaxed break-words text-[var(--dim)] [overflow-wrap:anywhere]" aria-label={`Ringkasan kombinasi Filter V3 Level ${level} persen`}>
                    <li>Score V1 ≥ {eff.minScore} <b>dan</b> Score V2 Riset ≥ {eff.researchMinScore} (gabungan V3 = 45% V1 + 55% V2)</li>
                    <li>Anti Rug Creator: {String(eff.antiRugLevel).toUpperCase()}{eff.antiRugLevel === "hard" ? " fail-closed + veto riset (creator rug/dead-rate, bundle, dev sell, copycat)" : " (HARD + veto mulai Level 30%)"}</li>
                    <li>Dikroyok Sniper: {eff.requireSwarm ? `wajib ≥${eff.swarmMinBuyers} pembeli independen + ≥${eff.swarmMinSol} SOL dalam ${eff.swarmWindowSec} dtk` : "tidak wajib (wajib mulai Level 35%)"} · cluster bundle ≤{eff.v3MaxClusterPct}% · sell awal ≤{Math.round(eff.v3MaxSellRatio * 100)}% dari buy</li>
                    <li>Sosial media: {eff.requireSocial ? `wajib ≥${eff.socialMinCount}` : "opsional (wajib mulai Level 55%)"}</li>
                    <li>Supply: top holder ≤{eff.maxTopHolderPct}% · top 10 ≤{eff.maxTop10Pct}% · dev pegang ≤{eff.v3MaxDevSharePct}%</li>
                    <li>Dev buy maks {money(eff.maxDevBuyUsd)} · mcap {money(eff.minMcapUsd)}–{money(eff.maxMcapUsd)} · likuiditas min {money(eff.minLiquidityUsd)} · umur maks {eff.maxAgeSec} dtk</li>
                    <li>Skip Mayhem, dev rug, dan dev sell cepat selalu ON di V3</li>
                    <li>TP {config.takeProfitPct}% · SL {config.stopLossPct}% · hold {config.holdSec} dtk — ikut setting bot, tidak diubah V3</li>
                    {(v1Active(config) || v2Active(config)) && (<li>Dikombinasi {filterVersionLabel(config)}: setting manual hanya bisa <b>memperketat</b> kombinasi ini, tidak melonggarkan.</li>)}
                  </ul>)}
                </div>);
              })()}
              {v3Active(config) && !v1Active(config) && !v2Active(config) && (<p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">V3 saja: setting filter manual di grup lain tidak dipakai — yang berlaku kombinasi Level di atas. Cooldown tetap setting bot.</p>)}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Score min (0=off)", "minScore", [0, 15, 25, 40, 60])}
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Umur maks (dtk, 0=off)", "maxAgeSec")}
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Dev beli maks (USD, 0=off)", "maxDevBuyUsd")}
                {config.filtersOn && numField("Cooldown (dtk)", "cooldownSec")}
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Mcap min (USD, 0=off)", "minMcapUsd")}
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Mcap maks (USD, 0=off)", "maxMcapUsd")}
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Top holder maks % (0=off)", "maxTopHolderPct")}
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Top 10 holder maks % (0=off)", "maxTop10Pct")}
                {config.filtersOn && (!v3Active(config) || v1Active(config) || v2Active(config)) && numField("Likuiditas min (USD, 0=off)", "minLiquidityUsd")}
              </div>
              <button type="button" aria-label="Buka rincian komponen Score" aria-expanded={showScoreInfo} onClick={() => setShowScoreInfo(!showScoreInfo)} className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_1rem] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-left text-sm font-bold">
                <Ico n="shield" size={18}/>
                <span className="min-w-0 text-center break-words">Score {v3Active(config) ? `V3 Level ${v3LevelOf(config)}%` : minScoreOf(config)} itu dinilai dari apa?</span>
                <span aria-hidden className="text-center">{showScoreInfo ? "▴" : "▾"}</span>
              </button>
              {showScoreInfo && (<div className="min-w-0 space-y-1.5 rounded-lg bg-[var(--surface2)] p-3 text-xs leading-relaxed break-words text-[var(--dim)]" aria-label="Rincian bobot Score">
                <p className="font-bold text-[var(--text)]">Score 0–100. Versi aktif: {filterVersionLabel(config)}{filterVersionOf(config).length > 2 ? " (AND, semua wajib lolos)" : ""}{v3Active(config) ? ` · V3 Level ${v3LevelOf(config)}%: Score V1 ≥${effectiveFilterCfg(config).minScore} dan Score V2 ≥${effectiveFilterCfg(config).researchMinScore}` : ""}. Koin auto buy harus mencapai ambang ini bila Filter ON.</p>
                {(v2Active(config) || v3Active(config)) && (<>
                <p>👤 <b>Riwayat creator maks 25</b> — dead-rate, migrasi matang, launch/24 jam.</p>
                <p>🧩 <b>Funder/cluster maks 20</b> — cluster buy slot sama; funder belum terverifikasi = nilai tengah jujur.</p>
                <p>🐋 <b>Struktur supply maks 20</b> — bundle/top10/dev share; dev-funded belum terverifikasi.</p>
                <p>🔥 <b>Demand organik maks 15</b> — pembeli independen + SOL masuk + sniper dikenal (Dikroyok Sniper).</p>
                <p>💎 <b>Dev buy + retensi maks 10</b> · 🏆 <b>Kualitas token lampau maks 5</b> · 🌐 <b>Sosial/copycat maks 3</b> · ⏱️ <b>Timing maks 2</b>.</p>
                <p>Veto HARD template: creator ≥20 token & migrasi matang ≤1, &gt;5 launch/24 jam, dead-rate ≥80% (n≥5), dev share &gt;10%, top10 &gt;35%, bundle+cluster, creator+cluster ≥25%, dev sell/transfer ≥25%, instant graduation, copycat jelas, data belum terverifikasi + supply belum bersih = fail-closed. Veto funder serial, dev-funded ≥10%, dan dev-sell ≤10 detik berulang <b>belum aktif</b> — belum bisa diverifikasi langsung, jadi jangan anggap veto V2 lengkap.</p>
                </>)}
                <p>🛡️ <b>Mayhem maks 15</b> — bukan Mayhem 15, belum terbaca 7, Mayhem 0.</p>
                <p>👤 <b>Dev/creator buy awal maks 15</b> — 0,1–1 SOL 15, 1–3 SOL 12, &lt;0,1 SOL 6, 3–10 SOL 6, 0/belum terbaca 5, &gt;10 SOL 0.</p>
                <p>📈 <b>Mcap awal maks 15</b> — $10–30rb 15, $4–10rb 12, $30–100rb 10, $2–4rb 5, belum terbaca 5, &gt;$100rb 5, &lt;$2rb 0.</p>
                <p>⏱️ <b>Umur terdeteksi maks 10</b> — ≤2 dtk 10, ≤10 dtk 8, ≤30 dtk 5, ≤180 dtk 2, lebih tua 0.</p>
                <p>🏆 <b>Riwayat creator/dev maks 25</b> — dev winner 25, pernah buat koin tanpa rug 15, creator baru 10, belum terbaca 7, pernah rug tapi rata-rata mcap ≥$5rb 6, pernah rug lain 0.</p>
                <p>🐋 <b>Top holder/bundle maks 10</b> — ≤10% supply 10, ≤25% 7, ≤40% 3, &gt;40% 0, belum terbaca 5.</p>
                <p>🐋 <b>Top 10 holder/bundle maks 10</b> — ≤25% supply 10, ≤40% 7, ≤60% 3, &gt;60% 0, belum terbaca 5.</p>
                <p>Sosial media tidak masuk Score; sosial jadi filter terpisah di grup Sosial Media. Ketuk Score di feed untuk rincian poin koin itu.</p>
              </div>)}
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Skip Mayhem
                <input type="checkbox" checked={config.skipMayhem} aria-label="Skip token Mayhem Mode, auto snipe tidak beli Mayhem" onChange={(e) => saveConfig({ skipMayhem: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Skip dev sell cepat
                <input type="checkbox" checked={config.skipDevSellFast} aria-label="Skip koin yang dev-nya sudah sell cepat, saldo token dev habis" onChange={(e) => saveConfig({ skipDevSellFast: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <label className="block text-sm font-bold">
                Blacklist mint/dev
                <textarea value={config.blacklist} aria-label="Blacklist alamat mint atau dev, pisahkan spasi atau koma" placeholder="alamat mint/dev, pisah spasi/koma" rows={2} onChange={(e) => saveConfig({ blacklist: e.target.value })} className="mono mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-2 text-xs font-normal"/>
              </label>
                  </>) : (<p className="text-xs text-[var(--dim)]">Filter OFF — nyalakan tombol Filter di atas untuk mengubah kelompok ini.</p>))}
              {configGroup("dev", "alert", "Anti Rug Creator", config.filtersOn
                ? `level ${(v2Active(config) ? "hard" : antiRugLevelOf(effectiveFilterCfg(config))).toUpperCase()}${v3Active(config) ? ` · V3 Level ${v3LevelOf(config)}%` : ""}${(v2Active(config) || antiRugLevelOf(effectiveFilterCfg(config)) === "hard") ? " · fail-closed" : antiRugLevelOf(effectiveFilterCfg(config)) === "normal" ? " · winner tetap beli" : ""}`
                : "OFF", config.filtersOn ? (<>
              {v3Active(config) && (<p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">V3 Level {v3LevelOf(config)}% menentukan Anti Rug <b>{String(effectiveFilterCfg(config).antiRugLevel).toUpperCase()}</b>{v1Active(config) ? " — pilihan manual di bawah hanya bisa memperketat." : v2Active(config) ? " — V2 selalu HARD." : " — pilihan manual di bawah tidak dipakai selama V3 saja."}</p>)}
              <div className="grid grid-cols-3 gap-1.5" aria-label="Level Anti Rug Creator">
                {[
                    ["off", "OFF"],
                    ["normal", "Normal"],
                    ["hard", "HARD"],
                ].map(([level, label]) => (<button key={level} type="button" aria-label={`Anti Rug Creator level ${label}`} aria-pressed={antiRugLevelOf(config) === level} onClick={() => saveConfig({ antiRugLevel: level })} className="min-w-0 rounded-xl px-2 py-2.5 text-sm font-bold break-words" style={antiRugLevelOf(config) === level
                        ? level === "hard"
                            ? { background: "var(--red)", color: "#1a0505" }
                            : { background: "var(--accent)", color: "var(--on-accent)" }
                        : { border: "1px solid var(--border)", color: "var(--dim)", background: "var(--surface2)" }}>
                    {label}
                  </button>))}
              </div>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                {antiRugLevelOf(config) === "hard"
                    ? "HARD fail-closed: Mayhem, riwayat creator, dev buy/sell cepat, bundle/top holder, likuiditas, dan mcap awal harus terbaca + bersih. Data tidak terbaca = skip auto buy dengan alasan. Creator pernah rug = skip tanpa pengecualian winner. Buy manual tetap bisa override."
                    : antiRugLevelOf(config) === "normal"
                        ? "Normal: cek riwayat creator, bundle/top holder, likuiditas, dan dev sell cepat yang sudah terbaca; dev winner tetap bisa beli. Data yang belum terbaca tidak menahan auto buy."
                        : "OFF: Anti Rug Creator tidak menggerbang auto buy. Filter Score/Mayhem/sosial tetap sesuai setting masing-masing."}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {config.filtersOn && numField("Winner rata-rata mcap ≥ (USD)", "devWinnerAvgMcapUsd", [5_000, 10_000, 25_000, 50_000])}
                {config.filtersOn && numField("Winner koin ≤1 hari > (USD)", "devWinnerRecentMcapUsd", [5_000, 10_000, 25_000, 50_000])}
              </div>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Skip dev rug (winner tetap beli)
                <input type="checkbox" checked={config.skipDevRug} aria-label="Skip dev pernah rug, pengecualian dev winner rata-rata mcap besar atau koin maksimal 1 hari di atas 10 ribu dolar tetap dibeli" onChange={(e) => saveConfig({ skipDevRug: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
                  </>) : (<p className="text-xs text-[var(--dim)]">Filter OFF — nyalakan tombol Filter di atas untuk mengubah kelompok ini.</p>))}
              {configGroup("sosial", "bell", "Sosial Media", config.filtersOn
                ? effectiveFilterCfg(config).requireSocial && (v1Active(config) || v3Active(config))
                    ? `wajib ≥${effectiveFilterCfg(config).socialMinCount || 1} sosial${v3Active(config) ? ` · V3 Level ${v3LevelOf(config)}%` : ""}`
                    : "opsional · tampil di feed"
                : "OFF", config.filtersOn ? (<>
              {v3Active(config) && (<p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">V3 Level {v3LevelOf(config)}%: sosial {effectiveFilterCfg(config).requireSocial ? <b>wajib ≥{effectiveFilterCfg(config).socialMinCount}</b> : "opsional (wajib mulai Level 55%)"}{v1Active(config) ? " — manual hanya bisa memperketat." : " — manual di bawah tidak dipakai selama V3 saja."}</p>)}
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Wajib ada sosial media
                <input type="checkbox" checked={Boolean(config.requireSocial)} aria-label="Wajib ada sosial media X Telegram atau Website untuk auto buy" onChange={(e) => saveConfig({ requireSocial: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <div className="grid grid-cols-3 gap-1.5" aria-label="Minimal jumlah sosial media">
                {[1, 2, 3].map((n) => (<button key={n} type="button" aria-label={`Minimal ${n} sosial media`} aria-pressed={(config.socialMinCount || 1) === n} onClick={() => saveConfig({ socialMinCount: n, requireSocial: true })} className="min-w-0 rounded-xl px-2 py-2.5 text-sm font-bold break-words" style={(config.socialMinCount || 1) === n && config.requireSocial
                        ? { background: "var(--accent)", color: "var(--on-accent)" }
                        : { border: "1px solid var(--border)", color: "var(--dim)", background: "var(--surface2)" }}>
                    ≥{n} sosial
                  </button>))}
              </div>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                X/Twitter, Telegram, dan Website dibaca dari metadata token. Tidak ada sosial bukan otomatis rug; hanya skip auto buy bila wajib sosial ON. Buy manual tetap bisa override, dan sosial tercatat di history/ringkasan detail order.
              </p>
                  </>) : (<p className="text-xs text-[var(--dim)]">Filter OFF — nyalakan tombol Filter di atas untuk mengubah kelompok ini.</p>))}
              {configGroup("template", "shield", "Filter V2 · Riset Creator", v2Active(config) || v3Active(config)
                ? `${filterVersionLabel(config)} aktif · Score Riset ≥ ${effectiveFilterCfg(config).researchMinScore}${v3Active(config) ? ` · V3 Level ${v3LevelOf(config)}%` : ""}`
                : "V2 belum aktif", config.filtersOn ? (<>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                Filter V2 dari hasil riset creator — <b>hipotesis trial, bukan jaminan profit</b>. V1 tidak diubah isinya; Score Riset juga dipakai Filter V3 (ambang mengikuti Level). Isi V2: Score Riset (creator 25 · funder/cluster 20 · supply 20 · demand organik 15 · dev buy+retensi 10 · kualitas lampau 5 · sosial/copycat 3 · timing 2), ambang <b>65</b>, Anti Rug <b>HARD</b> + veto riset. Versi aktif + hasil V1/V2 tercatat di snapshot History/Ringkasan Detail Order. Catatan jujur: funder serial, dev-funded, dan dev-sell berulang belum bisa diverifikasi langsung dari data yang tersedia — diberi nilai tengah di Score dan supply tidak bersih tetap fail-closed, jadi veto bagian itu belum lengkap.
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {numField("Score V2 min", "researchMinScore", [50, 65, 75])}
              </div>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">Pilihan V1/V2/V3 ada di grup Filter Koin di atas (satu tempat saja).{v3Active(config) && !v2Active(config) ? " Selama V3 saja, ambang Score V2 mengikuti Level — field manual ini tidak dipakai." : v3Active(config) ? " Dikombinasi V3, field manual ini hanya bisa memperketat ambang Level." : ""}</p>
                  </>) : (<p className="text-xs text-[var(--dim)]">Filter OFF — nyalakan tombol Filter di atas untuk mengubah kelompok ini.</p>))}
              {configGroup("swarm", "zap", "Dikroyok Sniper", config.filtersOn
                ? effectiveFilterCfg(config).requireSwarm && (v1Active(config) || v3Active(config))
                    ? `wajib ≥${effectiveFilterCfg(config).swarmMinBuyers || 5} pembeli · ≥${effectiveFilterCfg(config).swarmMinSol ?? 3} SOL · ${effectiveFilterCfg(config).swarmWindowSec || 3} dtk${v3Active(config) ? ` · V3 Level ${v3LevelOf(config)}%` : ""}`
                    : "OFF · badge demand saja"
                : "OFF", config.filtersOn ? (<>
              {v3Active(config) && (<p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">V3 Level {v3LevelOf(config)}%: Dikroyok Sniper {effectiveFilterCfg(config).requireSwarm ? <b>wajib ≥{effectiveFilterCfg(config).swarmMinBuyers} pembeli · ≥{effectiveFilterCfg(config).swarmMinSol} SOL/{effectiveFilterCfg(config).swarmWindowSec}dtk</b> : "tidak wajib (wajib mulai Level 35%)"}{v1Active(config) ? " — manual hanya bisa memperketat." : " — manual di bawah tidak dipakai selama V3 saja."} Exit ikut TP/SL/hold bot.</p>)}
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Wajib dikroyok sniper
                <input type="checkbox" checked={Boolean(config.requireSwarm)} aria-label="Wajib dikroyok sniper untuk auto buy, serangan buy awal launch" onChange={(e) => saveConfig({ requireSwarm: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {numField("Min pembeli independen", "swarmMinBuyers", [3, 5, 8, 12])}
                {numField("Min SOL masuk", "swarmMinSol", [1, 3, 5, 10])}
                {numField("Jendela serangan (dtk)", "swarmWindowSec", [2, 3, 5, 10])}
              </div>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                Jalur cepat: event trade PumpPortal dihitung seketika saat diterima (target &lt;0,3 detik dari event launch diterima app, latency ⚡ms tampil apa adanya di badge; dari lahir token tetap ada delay slot/jaringan). Verifikasi onchain server jalan background. Deteksi <b>pas/sesudah launch</b>: pembeli unik non-creator, SOL masuk, kecepatan buy, wallet sniper dikenal bila pernah terlihat. Pembeli cluster slot yang sama (bundle) hanya dihitung 1 pembeli independen. Begitu threshold tercapai auto buy masuk (nyopet), exit tetap ikut TP/SL/hold settingan bot yang aktif — tidak ada TP/SL khusus. Tetap AND dengan Score/Anti Rug HARD/sosial; buy manual tetap override.
              </p>
                  </>) : (<p className="text-xs text-[var(--dim)]">Filter OFF — nyalakan tombol Filter di atas untuk mengubah kelompok ini.</p>))}
              {configGroup("batas", "lock", "Batas Sesi", `${config.maxOpen} open · cap ${config.capUsd > 0 ? `$${config.capUsd}` : "∞"}`, <>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {numField("Maks open", "maxOpen")}
                {numField(trialMode ? "Cap sesi (USD, 0=off)" : "Cap sesi (USD)", "capUsd")}
              </div>
                </>)}
              {configGroup("autosell", "dollar", "Auto Sell TP/SL", config.autoSell
                ? `TP ${config.takeProfitPct}% · SL ${config.stopLossPct}% · hold ${config.holdSec} dtk`
                : "OFF", <>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Auto sell TP/SL
                <input type="checkbox" checked={config.autoSell} aria-label="Auto sell take profit stop loss batas waktu" onChange={(e) => saveConfig({ autoSell: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {numField("Take profit %", "takeProfitPct")}
                {numField("Stop loss %", "stopLossPct")}
                {numField("Hold maks (dtk)", "holdSec")}
              </div>
              <label className="flex items-center justify-between gap-2 text-sm font-bold">
                Sell langsung: top holder tinggi + terima ±setengah
                <input type="checkbox" checked={config.instantSellTopHolder} aria-label="Sell langsung di detik yang sama bila top holder tinggi dan token diterima hanya sekitar setengah dari seharusnya" onChange={(e) => saveConfig({ instantSellTopHolder: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--accent)]"/>
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {config.instantSellTopHolder && numField("Sell langsung terima ≤ % seharusnya", "instantSellMaxReceivedPct")}
              </div>
                </>)}
              {configGroup("cache", "save", "Import / Export Cache", `${trialHistory.length + realHistory.length} history · ${patternData.tapes.length} tape pola · tanpa wallet`, <>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" aria-label="Import data cache dari file JSON" onClick={() => importCacheInputRef.current?.click()} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-3 text-sm font-bold">
                    <Ico n="upload" size={18}/>
                    <span className="min-w-0 text-center break-words">Import</span>
                  </button>
                  <button type="button" aria-label="Export data cache ke file JSON" onClick={exportCache} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                    <Ico n="download" size={18}/>
                    <span className="min-w-0 text-center break-words">Export</span>
                  </button>
                </div>
                <input ref={importCacheInputRef} type="file" accept="application/json,.json" aria-label="Pilih file JSON export cache Sniper Faster Simple" className="sr-only" onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void readImportCacheFile(file);
                }}/>
                <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">
                  Isi file: history, ringkasan detail order/pola, konfigurasi bot + filter/score Trial &amp; Real, dan akun trial.
                  Wallet real, private key, PIN, sesi login, dan RPC/API key tidak ikut export.
                </p>
                {cacheNote && (<p role="status" className="text-[11px] font-bold break-words" style={{ color: "var(--accent)" }}>{cacheNote}</p>)}
              </>)}
              <div className="space-y-1.5 pt-1">
                <button type="button" aria-label={`Simpan konfigurasi bot ${trialMode ? "trial" : "real"}`} onClick={requestConfigSave} className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold" style={trialMode ? { background: "var(--yellow)", color: "#1a1205" } : { background: "var(--accent)", color: "var(--on-accent)" }}>
                  <Ico n="save" size={18}/>
                  <span className="min-w-0 text-center break-words">Simpan konfigurasi {trialMode ? "Trial" : "Real"}</span>
                  <span aria-hidden className="w-[18px]"/>
                </button>
                {configSavedNote && (<p role="status" className="text-center text-[11px] font-bold break-words text-[var(--dim)]">{configSavedNote}</p>)}
              </div>
            </div>)}
          <button type="button" aria-label={autoSnipe ? "Matikan auto snipe" : "Nyalakan auto snipe"} aria-pressed={autoSnipe} disabled={!keypair && !trialMode} onClick={() => {
            if (!autoSnipe && !(config.buyUsd > 0)) {
                setError("Jumlah beli masih $0. Isi dulu di Konfigurasi bot snipe, contoh $0,5 atau $2.");
                setShowConfig(true);
                setOpenConfigGroup("beli");
                return;
            }
            if (!autoSnipe) {
                setError("");
                if (trialMode) {
                    trialSpentRef.current = 0;
                    setTrialSpent(0);
                }
                else {
                    spentRef.current = 0;
                    setSpent(0);
                }
                if (trialMode) {
                    void ensureTrialAccount().catch((e) => setError(errText(e)));
                    addLog(`🧪 TRIAL auto ON · $${config.buyUsd}/token · preview onchain + jeda latency ${trialLatencyMsFor("beli")}ms, tanpa broadcast.`);
                }
                if (!config.scanOn) {
                    saveConfig({ scanOn: true });
                    setCoins([]);
                    addLog("▶️ Scan dinyalakan lagi (auto snipe ON butuh scan jalan).");
                }
                const draftRpc = validRpc(rpcDraft);
                if (draftRpc && draftRpc !== rpc) {
                    saveRpcLocal(draftRpc);
                    addLog(`✓ RPC ${rpcHost(draftRpc)} dari kolom tersimpan awet untuk deteksi server sendiri + relay.`);
                }
                else if (!draftRpc && !validRpc(rpc)) {
                    addLog("🌐 RPC pengguna belum diset — memakai RPC publik otomatis (dompet, harga, preview, konfirmasi).");
                }
            }
            else {
                addLog("🛑 Auto snipe OFF.");
                setLastSkip("");
            }
            setHiddenNotifKinds([]);
            setAutoSnipe(!autoSnipe);
        }} className={`sniper-btn w-full rounded-xl px-3 py-3 text-base font-bold disabled:opacity-50 ${autoSnipe ? (trialMode ? "sniper-glow-yellow" : "sniper-glow-red") : ""}`} style={trialMode
            ? { background: "var(--yellow)", color: "#1a1205" }
            : autoSnipe
                ? { background: "var(--red)", color: "#1a0505" }
                : { background: "var(--accent)", color: "var(--on-accent)" }}>
            <span key={autoSnipe ? "on" : "off"} className="sniper-label inline-block">
              {trialMode || keypair
            ? autoSnipe
                ? "SNIPER ON"
                : "SNIPER OFF"
            : restoringSession
                ? "⏳ Memulihkan sesi…"
                : "🔒 Buka wallet dulu"}
            </span>
          </button>
          {autoSnipe && (<p className="text-center text-[11px] font-bold" style={{ color: trialMode ? "var(--yellow)" : "var(--red)" }}>
            {trialMode
              ? "⚡ Trial tetap jalan di server saat ruangan ditutup"
              : "⚠️ Real: ruangan harus tetap terbuka — tanda tangan lokal PIN di HP ini"}
          </p>)}
        </section>

        {/* History order / log: tidak ditampilkan semua,
            tersimpan saja — dibuka lewat tombol History. */}
        {log.length > 0 && (<section className={`${CARD} min-w-0 space-y-1.5 overflow-hidden`} aria-label="History order dan log Sniper Faster">
            <button type="button" aria-label="Buka dropdown history order dan log" aria-expanded={showLog} onClick={() => setShowLog(!showLog)} className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_1rem] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-sm font-bold">
              <Ico n="history" size={18}/>
              <span className="min-w-0 text-center break-words">History Log ({log.length})</span>
              <span aria-hidden className="text-center">{showLog ? "▴" : "▾"}</span>
            </button>
            {showLog && (<div className="list-scroll max-h-[16rem] min-w-0 space-y-1 overflow-y-auto overscroll-contain pr-1" aria-label="Isi history log">
                {log.map((line, i) => (<p key={`${i}-${line.slice(0, 24)}`} className="mono min-w-0 break-words text-xs leading-relaxed text-[var(--dim)] [overflow-wrap:anywhere]">
                  {line}
                </p>))}
              </div>)}
          </section>)}

        {/* Koin baru */}
        <section className="space-y-2" aria-label="Koin baru pump.fun">
          <div className="flex items-center gap-2 px-0.5 pr-14">
            <p className="mono min-w-0 flex-1 truncate text-xs text-[var(--dim)]">
              <span className="live-dot mr-1 inline-block h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden/>
              Feed ({displayCoins.length}/10) · 🟢/🟡
            </p>
            <span className="mono shrink-0 text-xs font-bold" style={{ color: autoSnipe ? "var(--accent)" : "var(--yellow)" }}>
              {autoSnipe ? "SNIPER ON" : (!trialMode && trialAuto ? "SNIPER OFF · TRIAL ON" : "SNIPER OFF")}
            </span>
            <button type="button" aria-label="Search buy lewat input CA" aria-expanded={showCaSearch} title="Buy via CA" onClick={() => setShowCaSearch(!showCaSearch)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border" style={showCaSearch
            ? { background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)" }
            : { borderColor: "var(--border)", color: "var(--accent)", background: "var(--surface2)" }}>
              <Ico n="search" size={18}/>
            </button>
          </div>
          {showCaSearch && (<div className={`${CARD} space-y-2`}>
              <form className="flex items-stretch gap-2" onSubmit={(e) => {
                e.preventDefault();
                void searchCa();
            }}>
                <input value={caInput} onChange={(e) => setCaInput(e.target.value)} aria-label="Contract address (CA) koin pump.fun" placeholder="Paste CA / link pump.fun…" autoCapitalize="off" autoCorrect="off" spellCheck={false} className={`${INPUT} mono min-w-0 flex-1`}/>
                <button type="submit" aria-label="Cari koin dari CA" disabled={caBusy || !caInput.trim()} className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                  <Ico n="search" size={16}/>
                  {caBusy ? "Mencari…" : "Cari"}
                </button>
              </form>
              {caError && (<p role="alert" className="text-xs font-semibold break-words" style={{ color: "var(--red)" }}>
                  {caError}
                </p>)}
              {caResult && (<div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold break-words">
                      {caResult.symbol}{" "}
                      {caResult.complete ? (<span className="rounded px-1.5 py-0.5 align-middle text-[11px] font-bold" style={{ background: "var(--surface2)", color: "var(--yellow)" }}>
                          SUDAH MIGRASI
                        </span>) : caResult.mayhem ? (<span className="rounded px-1.5 py-0.5 align-middle text-[11px] font-bold" style={{ background: "var(--red)", color: "#1a0505" }}>
                          ⚠️ MAYHEM
                        </span>) : null}{" "}
                      <span className="mono text-xs font-normal text-[var(--dim)]">{short(caResult.mint)}</span>
                    </p>
                    <p className="mono text-xs text-[var(--dim)]">
                      Score {scoreOfCoin(caResult)} (min {minScoreOf(config)}) · {caResult.mcapSol > 0
                    ? `mcap ${usdOfSol(caResult.mcapSol) || `${caResult.mcapSol.toFixed(1)} SOL`}`
                    : "mcap belum terbaca"}
                      {caResult.complete ? " · buy pump tidak bisa" : ""}
                    </p>
                    <div className="mt-1"><SocialLinks socials={caResult.socials ?? socialsRef.current.get(caResult.mint)} symbol={caResult.symbol}/></div>
                  </div>
                  <a href={`https://pump.fun/coin/${caResult.mint}`} target="_blank" rel="noreferrer" aria-label={`Buka ${caResult.symbol} di pump.fun`} className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-2 text-xs font-bold">
                    ↗
                  </a>
                  <button type="button" aria-label={trialMode
                    ? `Buy trial ${caResult.symbol} $${config.buyUsd} dari CA sekarang`
                    : `Buy ${caResult.symbol} $${config.buyUsd} dari CA sekarang`} disabled={caResult.complete || (!keypair && !trialMode)} onClick={() => void buyCoin({ ...caResult, detectedAt: Date.now() }, false)} className="shrink-0 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-50" style={trialMode
                    ? { background: "var(--yellow)", color: "#1a1205" }
                    : { background: "var(--accent)", color: "var(--on-accent)" }}>
                    {trialMode ? "🧪 Trial" : "⚡ Buy"} ${config.buyUsd}
                    {solOfUsd(config.buyUsd) && (<span className="block text-[11px] font-normal opacity-80">
                        {solOfUsd(config.buyUsd)}
                      </span>)}
                  </button>
                </div>)}
            </div>)}
          {/* Feed alarm sederhana (permintaan 2026-12-28):
            hijau = lolos filter (auto beli bila AUTO ON;
            AUTO OFF hijau tidak terbeli sendiri, ketuk
            tombolnya untuk beli manual), kuning = tidak
            masuk filter tapi ketuk tetap bisa beli manual
            (override filter). Tanpa rincian
            (umur/mcap/badge/CA) supaya render ringan dan
            secepat notif; alasan skip tetap tercatat di
            History/log + kolom notif bila buy gagal. */}
          {displayCoins.map(({ c }) => {
            const score = scoreOfCoin(c);
            const skipReason = passesFilter(c, trialMode);
            const passes = skipReason === "";
            const alreadyBought = skipReason.startsWith("sudah pernah di-snipe") ||
                (trialMode
                    ? (trial?.positions.some((h) => h.mint === c.mint) ?? false)
                    : holdings.some((h) => h.mint === c.mint));
            const walletLocked = !trialMode && !keypair;
            const canTap = !alreadyBought && !walletLocked;
            const socials = c.socials ?? socialsRef.current.get(c.mint) ?? null;
            const scoreOpen = openScoreMint === c.mint;
            return (<article key={c.mint} className={`${CARD} min-w-0 space-y-2 overflow-hidden !py-2.5`} aria-label={`${c.symbol}, score ${score}: ${alreadyBought
                    ? "sudah terbeli"
                    : passes
                        ? "lolos filter, bisa beli"
                        : `tidak lolos filter (${skipReason}), ketuk tetap bisa beli manual`}`}>
              <div className="flex min-w-0 items-center gap-3">
                <span aria-hidden className={`${passes && !alreadyBought ? "live-dot " : ""}h-4 w-4 shrink-0 rounded-full`} style={{
                    background: alreadyBought
                        ? "var(--dim)"
                        : passes
                            ? "var(--accent)"
                            : "var(--yellow)",
                    boxShadow: alreadyBought
                        ? "none"
                        : passes
                            ? "0 0 10px var(--accent)"
                            : "0 0 10px var(--yellow)",
                }}/>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold">{c.symbol}</p>
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <button type="button" aria-label={`${scoreOpen ? "Tutup" : "Buka"} rincian Score ${c.symbol}`} aria-expanded={scoreOpen} onClick={() => setOpenScoreMint(scoreOpen ? "" : c.mint)} className="mono rounded-full border border-[var(--border)] bg-[var(--surface2)] px-2 py-1 text-[11px] font-bold" style={{ color: !config.filtersOn || passes ? "var(--accent)" : "var(--yellow)" }}>
                      {v3Active(config)
                        ? `🎚️ V3 ${score} · L${v3LevelOf(config)}% · V1 ${scoreOfCoin(c, undefined, undefined, "simple")} · V2 ${scoreOfCoin(c, undefined, undefined, "riset")}`
                        : filterVersionOf(config) === "v1v2"
                            ? `V1 ${scoreOfCoin(c, undefined, undefined, "simple")} · V2 ${scoreOfCoin(c, undefined, undefined, "riset")}`
                            : filterVersionOf(config) === "v2"
                                ? `V2 Score ${scoreOfCoin(c, undefined, undefined, "riset")} / min ${researchMinScoreOf(config)}`
                                : `V1 Score ${score}${config.filtersOn && minScoreOf(config) > 0 ? ` / min ${minScoreOf(config)}` : ""}`} {scoreOpen ? "▴" : "▾"}
                    </button>
                    {patternFiltersOf(config).length > 0 && (() => {
                        const matches = matchPatternFilters(effectiveFilterCfg(config), { ...c, swarm: c.swarm ?? swarmRef.current.get(c.mint)?.swarm ?? null }, solUsd);
                        const matched = matches.filter((m) => m.matched);
                        const top = matches[0];
                        return (<span className="mono rounded-full border px-2 py-1 text-[11px] font-bold" style={matched.length ? { background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)" } : { borderColor: "var(--border)", background: "var(--surface2)", color: "var(--yellow)" }}>
                          {matched.length && matched[0].trust ? "🛡️" : "🧬"} {matched.length ? `${matched[0].name} ${matched[0].trust ? "inti mirip" : "mirip"} ${matched[0].similarity}%${matched.length > 1 ? ` +${matched.length - 1} pola` : ""}` : `pola tertinggi ${top ? `${top.name} ${top.similarity}%${top.trust ? (top.coreKnown ? " (Trust ≥90%)" : " (inti belum terbaca)") : ""}` : "0%"}`}
                        </span>);
                    })()}
                    <SocialLinks socials={socials} symbol={c.symbol}/>
                    {(((v1Active(config) || v3Active(config)) && effectiveFilterCfg(config).requireSwarm) || v2Active(config) || v3Active(config)) && (() => {
                        const swarm = c.swarm ?? swarmRef.current.get(c.mint)?.swarm ?? null;
                        const met = swarm?.checked && swarmMet(swarm, effectiveFilterCfg(config));
                        return (<span className="mono rounded-full border px-2 py-1 text-[11px] font-bold" style={met
                            ? { background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)" }
                            : { borderColor: "var(--border)", background: "var(--surface2)", color: "var(--yellow)" }}>
                          {swarm?.checked
                            ? `🔥 Dikroyok Sniper ${swarm.independentBuyers} pembeli · ${Number(swarm.solIn || 0).toFixed(1)} SOL${swarm.knownSnipers ? ` · ${swarm.knownSnipers} dikenal` : ""}${swarm.latencyMs != null ? ` · ⚡${swarm.latencyMs}ms` : ""}`
                            : "🔥 Dikroyok Sniper: membaca…"}
                        </span>);
                    })()}
                  </div>
                </div>
                <a href={`https://pump.fun/coin/${c.mint}`} target="_blank" rel="noreferrer" aria-label={`Buka ${c.symbol} di pump.fun`} title="pump.fun" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface2)] text-sm font-bold" style={{ color: "var(--accent)" }}>
                  ↗
                </a>
                <button type="button" aria-label={alreadyBought
                    ? `${c.symbol} sudah terbeli`
                    : walletLocked
                        ? `Buka wallet dulu untuk beli ${c.symbol}`
                        : passes
                            ? trialMode
                                ? `Beli trial ${c.symbol} $${config.buyUsd} sekarang`
                                : `Beli ${c.symbol} $${config.buyUsd} sekarang`
                            : `${c.symbol} tidak lolos filter (${skipReason}), ketuk tetap beli manual $${config.buyUsd}`} disabled={!canTap} onClick={() => void buyCoin({ ...c, detectedAt: Date.now() }, false)} className="shrink-0 rounded-lg px-4 py-2 text-sm font-bold disabled:opacity-90" style={alreadyBought || walletLocked
                    ? {
                        background: "var(--surface2)",
                        color: "var(--dim)",
                    }
                    : passes
                        ? {
                            background: "var(--accent)",
                            color: "var(--on-accent)",
                        }
                        : { background: "var(--yellow)", color: "#1a1205" }}>
                  {alreadyBought ? "✓" : `⚡ $${config.buyUsd}`}
                </button>
              </div>
              {scoreOpen && (<div className="min-w-0 space-y-1 rounded-lg bg-[var(--surface2)] p-2.5 text-[11px] leading-relaxed break-words text-[var(--dim)]" aria-label={`Rincian Score ${c.symbol}`}>
                <p className="font-bold text-[var(--text)]">Rincian Score {c.symbol}: {score}/100</p>
                {scoreBreakdownOfCoin(c).map((x) => (<p key={x.key} className="mono break-words">{x.label}: <b style={{ color: "var(--text)" }}>{x.points}/{x.max}</b> · {x.detail}</p>))}
                <p>Filter {filterVersionLabel(config)}{filterVersionOf(config).length > 2 ? " (AND)" : ""}{v3Active(config) ? ` · V3 Level ${v3LevelOf(config)}% (Score V1 ≥${effectiveFilterCfg(config).minScore} + V2 ≥${effectiveFilterCfg(config).researchMinScore}, TP/SL ikut bot)` : ""} · Anti Rug Creator: {(v2Active(config) ? "HARD" : antiRugLevelOf(effectiveFilterCfg(config)).toUpperCase())}{v2Active(config) ? " · V2 Riset Creator (hipotesis trial)" : ""}{skipReason ? ` · skip: ${skipReason}` : " · lolos filter"}</p>
              </div>)}
              </article>);
        })}
          {visibleCoins.length === 0 && (<p className={`${CARD} text-sm text-[var(--dim)]`}>
              {config.scanOn
                ? "Belum ada koin."
                : "⏸️ Scan berhenti."}
            </p>)}
        </section>

        {/* Ruang bawah ekstra: tombol terakhir (History) tidak
            boleh ketutup bar bawah HP saat isi halaman pas
            satu layar. */}
        <div aria-hidden className="h-96"/>
      <button type="button" aria-label={showLab ? "Tutup Lab Riset" : "Buka Lab Riset eksperimen analisa"} aria-expanded={showLab} onClick={() => (showLab ? setShowLab(false) : openLab())} className="fixed right-3 bottom-safe-offset-20 z-50 grid h-11 w-11 place-items-center rounded-full text-lg shadow-xl" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
        {showLab ? <Ico n="x" size={22}/> : "🧪"}
      </button>
          {showLab && (<div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg)] list-scroll" role="dialog" aria-modal="true" aria-label="Lab Riset eksperimen analisa">
            <div className="mx-auto min-w-0 max-w-2xl space-y-2 px-3 pt-3 pb-safe">
              <div className="flex min-w-0 items-center justify-between gap-2">
                <p className="min-w-0 text-base font-bold break-words">🧪 Lab Riset</p>
                <button type="button" aria-label="Tutup Lab Riset" onClick={() => setShowLab(false)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[var(--dim)]"><Ico n="x" size={16}/></button>
              </div>
              <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">Eksperimen LIVE dari data BARU: mulai sekarang server scan koin baru sampai target tercapai, tiap token dipantau 60 dtk, lalu dihitung berapa yang profit dan kemungkinan profit di detik berapa. Suruh AI atau atur manual. Perintah langsung scan detik itu juga, harga Lab realtime WSS Helius langsung dari browser, bucket 0,25 dtk di 10 dtk pertama, scan eksperimen tercatat di relay Vercel ini (pengumpulan pola 24 jam tetap di ruangan Muse, hasil sinkron dua arah). Hasil profit bisa ditransfer jadi pola Filter by Pola mode {trialMode ? "Trial" : "Real"}.</p>
              <div className="min-w-0 space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <p className="text-xs font-bold">💬 Chat AI — tanya soal data</p>
                <div className="max-h-64 space-y-1.5 overflow-y-auto list-scroll pr-1">
                  {aiChat.length === 0 && (<p className="py-2 text-center text-xs text-[var(--dim)]">Tanya soal data tersimpan: history, ROI template, pola paling profit, posisi terbuka.</p>)}
                  {aiChat.map((m, i) => (<div key={i} className={`min-w-0 rounded-xl px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap ${m.role === "user" ? "ml-8" : "mr-8"}`} style={m.role === "user" ? { background: "var(--accent)", color: "var(--on-accent)" } : { background: "var(--surface2)", color: "var(--text)" }}>{m.text}</div>))}
                  {aiBusy && (<p className="text-xs font-bold text-[var(--dim)]">Asisten lagi membaca data…</p>)}
                </div>
                <form className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-1.5" onSubmit={(e) => { e.preventDefault(); void askAi(); }}>
                  <input {...FIELDS.askAssistant.question} value={aiDraft} onChange={(e) => setAiDraft(e.target.value)} placeholder="Tanya data tersimpan…" aria-label="Pertanyaan untuk asisten AI" className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-sm text-[var(--text)]"/>
                  <button type="submit" aria-label="Kirim pertanyaan ke asisten AI" disabled={aiBusy || !aiDraft.trim()} className="grid w-12 place-items-center rounded-xl disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}><Ico n="send" size={18}/></button>
                </form>
              </div>
              <form className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-1.5" onSubmit={(e) => { e.preventDefault(); void aiLabRun(); }}>
                <input {...FIELDS.labAiSpec.prompt} value={labPrompt} onChange={(e) => setLabPrompt(e.target.value)} placeholder="Suruh AI: scan 1000 koin baru close di 5 detik…" aria-label="Perintah eksperimen untuk AI Lab Riset" className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2.5 text-sm text-[var(--text)]"/>
                <button type="submit" aria-label="Jalankan eksperimen AI Lab Riset" disabled={labBusy || !labPrompt.trim()} className="rounded-xl px-4 text-sm font-bold disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>{labBusy ? "…" : "🧪 Jalan"}</button>
              </form>
              <div className="grid grid-cols-2 gap-1.5">
                {["Scan 1000 koin baru, close di 5 detik, berapa persen profitnya?", "Scan 500 koin baru bukan Mayhem, entry detik 3, hold 10 detik, TP 30% SL 15%", "Analisa kemungkinan profit di detik berapa dari 1000 koin baru", "Mayhem saja, scan 1000 koin baru, close 3 detik"].map((q) => (
                  <button key={q} type="button" aria-label={`Eksperimen contoh: ${q}`} disabled={labBusy} onClick={() => void aiLabRun(q)} className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-left text-[11px] font-bold break-words text-[var(--dim)] disabled:opacity-50">{q}</button>
                ))}
              </div>
              <div className="min-w-0 space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Test koneksi WebSocket Helius" onClick={() => void testLabWs()} disabled={labWsTesting} className="min-w-0 flex-1 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-bold break-words disabled:opacity-50">{labWsTesting ? "📡 Menguji relay Helius…" : "📡 Test WSS Helius"}</button>
                  {labWsTest && (<p className="mono min-w-0 flex-1 text-[11px] leading-relaxed break-words" style={{ color: labWsTest.ok ? "var(--accent)" : "var(--red)" }}>{labWsTest.ok ? "🟢" : "🔴"} {labWsTest.detail} · {labWsTest.ms}ms</p>)}
                </div>
                <p className="text-xs font-bold">⚙️ Eksperimen manual</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[["sampleSize", "Scan token baru"], ["entryDelaySec", "Entry dtk"], ["holdSec", "Close/hold dtk"], ["tpPct", "TP % (0=off)"], ["slPct", "SL % (0=off)"], ["minBuyers30", "Min pembeli"], ["maxDevBuySol", "Maks dev buy SOL"], ["maxTopSharePct", "Maks pembeli terbesar %"]].map(([k, label]) => (
                    <label key={k} className="min-w-0 text-[10px] font-bold text-[var(--dim)]">{label}
                      <input aria-label={label} inputMode="decimal" value={labForm[k]} onChange={(e) => setLabForm((f) => ({ ...f, [k]: e.target.value }))} className="mono mt-0.5 w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-sm font-bold text-[var(--text)]"/>
                    </label>
                  ))}
                  <label className="min-w-0 text-[10px] font-bold text-[var(--dim)]">Mayhem
                    <select aria-label="Golongan Mayhem eksperimen" value={labForm.mayhem} onChange={(e) => setLabForm((f) => ({ ...f, mayhem: e.target.value }))} className="mt-0.5 w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-sm font-bold text-[var(--text)]">
                      <option value="any">Semua</option>
                      <option value="exclude">Biasa saja</option>
                      <option value="only">Mayhem saja</option>
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[["requireNetIn", "Arus masuk > keluar"], ["noDevSell", "Dev belum sell"]].map(([k, label]) => (
                    <button key={k} type="button" aria-label={`${label}: ${labForm[k] ? "ON" : "OFF"}`} aria-pressed={Boolean(labForm[k])} onClick={() => setLabForm((f) => ({ ...f, [k]: !f[k] }))} className="min-w-0 rounded-lg px-2 py-2 text-[11px] font-bold break-words" style={labForm[k] ? { background: "var(--accent)", color: "var(--on-accent)" } : { border: "1px solid var(--border)", color: "var(--dim)" }}>{label} {labForm[k] ? "ON" : "OFF"}</button>
                  ))}
                </div>
                <button type="button" aria-label="Mulai eksperimen scan token baru Lab Riset" disabled={labBusy} onClick={() => void runLabSpec({ name: `Manual scan ${labForm.sampleSize} koin baru close ${labForm.holdSec}dtk`, sampleSize: Number(labForm.sampleSize) || 1000, entryDelaySec: Number(labForm.entryDelaySec) || 0, holdSec: Number(labForm.holdSec) || 5, tpPct: Number(labForm.tpPct) || 0, slPct: Number(labForm.slPct) || 0, minBuyers30: Number(labForm.minBuyers30) || 0, maxDevBuySol: Number(labForm.maxDevBuySol) || 0, maxTopSharePct: Number(labForm.maxTopSharePct) || 0, mayhem: labForm.mayhem, requireNetIn: labForm.requireNetIn, noDevSell: labForm.noDevSell })} className="w-full rounded-xl px-3 py-2.5 text-sm font-bold disabled:opacity-50" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>{labBusy ? "Memulai scan…" : "🧪 Mulai scan token baru"}</button>
              </div>
              {labExperiments.length === 0 && (<p className="py-3 text-center text-xs text-[var(--dim)]">Belum ada eksperimen. Mulai scan satu di atas — progres dan hasilnya tampil di sini.</p>)}
              {labExperiments.map((exp) => (
                <div key={exp.id} className="min-w-0 space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5" style={exp.profile?.mayhem ? { borderLeft: "6px solid var(--yellow)" } : undefined}>
                  <p className="min-w-0 text-sm font-bold break-words">🧪 {exp.spec.name}{exp.profile?.mayhem ? " ⚠️ MAYHEM" : ""} <span className="text-[11px]" style={{ color: exp.status === "running" ? "var(--yellow)" : "var(--dim)" }}>{exp.status === "running" ? "● SCAN BERJALAN" : exp.status === "stopped" ? "■ dihentikan" : "✓ selesai"}</span></p>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`Progres scan ${exp.result.collected ?? exp.result.used} dari ${exp.spec.sampleSize} token baru`}><div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.round(((exp.result.collected ?? 0) / Math.max(1, exp.spec.sampleSize)) * 100))}%`, background: "var(--accent)" }}/></div>
                  {exp.status === "running" && !(exp.result.collected > 0) && (<p className="mono text-[11px] leading-relaxed break-words" style={{ color: "var(--yellow)" }}>⏳ Scan langsung jalan — menunggu koin baru pertama terdeteksi, progres naik otomatis.</p>)}
                  <p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">Scan token baru {(exp.result.collected ?? 0).toLocaleString("id-ID")}/{exp.spec.sampleSize.toLocaleString("id-ID")} · selesai dipantau {(exp.result.doneCount ?? 0).toLocaleString("id-ID")} · entry dtk {exp.spec.entryDelaySec} · close {exp.spec.holdSec}dtk{exp.spec.tpPct ? ` · TP ${exp.spec.tpPct}%` : ""}{exp.spec.slPct ? ` · SL ${exp.spec.slPct}%` : ""}{exp.spec.note ? ` · ${exp.spec.note}` : ""}</p>
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-base font-bold" style={{ color: exp.result.winPct >= 50 ? "var(--accent)" : "var(--red)" }}>{String(exp.result.winPct).replace(".", ",")}%</p><p className="text-[9px] font-bold text-[var(--dim)]">PROFIT {exp.result.wins}/{exp.result.n}</p></div>
                    <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-base font-bold" style={{ color: exp.result.totalRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>{fmtPctSigned(exp.result.totalRoiPct)}</p><p className="text-[9px] font-bold text-[var(--dim)]">ROI TOTAL</p></div>
                    <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="mono text-base font-bold" style={{ color: exp.result.avgRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>{fmtPctSigned(exp.result.avgRoiPct)}</p><p className="text-[9px] font-bold text-[var(--dim)]">RATA-RATA/TOKEN</p></div>
                  </div>
                  <p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">Minus {exp.result.losses} · median {exp.result.medianRoiPct == null ? "?" : fmtPctSigned(exp.result.medianRoiPct)} · terbaik {exp.result.bestRoiPct == null ? "?" : fmtPctSigned(exp.result.bestRoiPct)} · terburuk {exp.result.worstRoiPct == null ? "?" : fmtPctSigned(exp.result.worstRoiPct)}{exp.result.noEntry ? ` · ${exp.result.noEntry} tidak terisi entry` : ""}{exp.result.noExit ? ` · ${exp.result.noExit} tidak ada harga close` : ""}</p>
                  {exp.result.bestSecond && (<p className="mono text-[11px] leading-relaxed break-words" style={{ color: "var(--accent)" }}>⏱️ Kemungkinan profit terbaik di detik {exp.result.bestSecond.sec}: profit {String(exp.result.bestSecond.winPct).replace(".", ",")}% dari {exp.result.bestSecond.n} token, rata-rata {fmtPctSigned(exp.result.bestSecond.avgRoiPct)}/token.</p>)}
                  {exp.result.horizonStats?.length > 0 && (<p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">Profit per detik close: {exp.result.horizonStats.map((h) => `${h.sec}dtk ${String(h.winPct).replace(".", ",")}% (avg ${fmtPctSigned(h.avgRoiPct)})`).join(" · ")}</p>)}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="truncate text-xs font-bold" style={{ color: String(exp.result.wsState || "").startsWith("terhubung") || String(exp.result.wsState || "").startsWith("polling server") ? "var(--accent)" : "var(--red)" }}><span aria-hidden="true">{String(exp.result.wsState || "").startsWith("terhubung") || String(exp.result.wsState || "").startsWith("polling server") ? "🟢" : "🔴"}</span> {exp.result.wsState || "menunggu"}{exp.result.wsState === "putus" && exp.result.wsDetail ? ` (${exp.result.wsDetail})` : ""}</p><p className="text-[10px] tracking-wide text-[var(--dim)]">HARGA LAB{String(exp.result.wsState || "").startsWith("terhubung") ? " · WSS HP" : String(exp.result.wsState || "").startsWith("polling server") ? " · RELAY SERVER" : " · WSS DIBLOKIR RUANGAN"}</p></div>
                    <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="truncate text-xs font-bold">{(exp.result.wsSubs ?? 0).toLocaleString("id-ID")} sub · {(exp.result.wsUpdates ?? 0).toLocaleString("id-ID")} upd</p><p className="text-[10px] tracking-wide text-[var(--dim)]">SUBSCRIPTION · UPDATE</p></div>
                    <div className="min-w-0 rounded-lg bg-[var(--surface2)] px-1 py-2"><p className="truncate text-xs font-bold">{exp.result.wsLastUpdateAt ? `${Math.max(0, Math.round((Date.now() - exp.result.wsLastUpdateAt) / 1000))} dtk lalu` : "—"} · ±{String(exp.result.wsCreditsEst ?? 0).replace(".", ",")} kr</p><p className="text-[10px] tracking-wide text-[var(--dim)]">UPDATE TERAKHIR · KREDIT</p></div>
                  </div>
                  {exp.result.groups?.length > 0 && (<p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">Rincian: {exp.result.groups.slice(0, 6).map((g) => `${g.label} n=${g.n} profit ${String(g.winPct).replace(".", ",")}% avg ${fmtPctSigned(g.avgRoiPct)}`).join(" · ")}</p>)}
                  {exp.profile?.features?.label && (<p className="mono text-[11px] leading-relaxed break-words text-[var(--dim)]">Profil tape profit: {exp.profile.features.label}</p>)}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button type="button" aria-label={`Transfer eksperimen ${exp.spec.name} ke pola Filter by Pola`} disabled={!(exp.result.n >= 3 && exp.result.totalRoiPct > 0)} onClick={() => transferLab(exp)} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words disabled:opacity-40" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>🧬 Transfer ke Pola ({trialMode ? "Trial" : "Real"})</button>
                    {exp.status === "running"
                      ? (<button type="button" aria-label={`Hentikan scan eksperimen ${exp.spec.name}`} onClick={() => void stopLab(exp.id)} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={{ background: "var(--yellow)", color: "#1a1205" }}>■ Hentikan scan</button>)
                      : (<button type="button" aria-label={`Hapus eksperimen ${exp.spec.name}`} onClick={() => void deleteLab(exp.id)} className="min-w-0 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-bold break-words text-[var(--dim)]">🗑️ Hapus</button>)}
                  </div>
                  {!(exp.result.n >= 3 && exp.result.totalRoiPct > 0) && (<p className="text-[10px] text-[var(--dim)]">Transfer ke Pola aktif bila sampel ≥3 dan ROI total positif.</p>)}
                </div>
              ))}
              <div className="min-w-0 space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <p className="text-xs font-bold">🔄 Sinkron Muse ⇄ Vercel (semua data)</p>
                <p className="text-[11px] leading-relaxed text-[var(--dim)]">Export = satu file berisi semua: dompet real (terenkripsi PIN, bukan private key polos), RPC, config Trial/Real, history, trial, Lab, pola. Import file itu di tempat lain, semua jadi sama. Sesi tanpa PIN tidak ikut (terikat perangkat), unlock pakai PIN di tempat baru.</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <input aria-label="URL Vercel hub sinkron" placeholder="https://app-kamu.vercel.app" defaultValue={localStorage.getItem("sf-sync-url") ?? ""} onChange={(e) => localStorage.setItem("sf-sync-url", e.target.value.trim())} className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-xs" />
                  <input aria-label="Token sinkron" type="password" placeholder="token sinkron (bebas, samakan di Vercel)" defaultValue={localStorage.getItem("sf-sync-token") ?? ""} onChange={(e) => localStorage.setItem("sf-sync-token", e.target.value.trim())} className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-xs" />
                </div>
                <button type="button" aria-label="Auto sinkron sekarang" className="w-full rounded-lg px-2 py-2 text-xs font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }} onClick={async () => {
                  const url = localStorage.getItem("sf-sync-url") ?? ""; const token = localStorage.getItem("sf-sync-token") ?? "";
                  if (!url || token.length < 8) { addLog("🔄 Isi URL Vercel + token sinkron minimal 8 karakter dulu."); return; }
                  try { const r = await api.syncAuto({ url, token }); addLog(`🔄 Auto sinkron: ${r.detail}`); if (r.ok && r.detail.includes("tarik")) setTimeout(() => window.location.reload(), 800); }
                  catch (e) { addLog(`🔄 Auto sinkron gagal: ${errText(e)}`); }
                }}>🔄 Auto sinkron sekarang</button>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" aria-label="Export semua data sinkron" className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={{ background: "var(--accent)", color: "var(--on-accent)" }} onClick={async () => {
                    try {
                      const r = await api.loadLocalStore({});
                      const values = { ...(r?.values ?? {}) };
                      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("sf-") && !(k in values)) values[k] = localStorage.getItem(k) ?? ""; }
                      delete values["sf-wallet-session"]; delete values["sf-sync-url"]; delete values["sf-sync-token"];
                      const bundle = JSON.stringify({ app: "sniper-faster-simple-sync", at: Date.now(), values });
                      const a = document.createElement("a");
                      a.href = URL.createObjectURL(new Blob([bundle], { type: "application/json" }));
                      a.download = `sniper-sync-${new Date().toISOString().slice(0, 10)}.json`;
                      a.click(); URL.revokeObjectURL(a.href);
                      addLog("🔄 Export sinkron semua data selesai (dompet terenkripsi PIN ikut).");
                    } catch (e) { addLog(`🔄 Export sinkron gagal: ${errText(e)}`); }
                  }}>⬇️ Export semua</button>
                  <label className="min-w-0 cursor-pointer rounded-lg border border-[var(--border)] px-2 py-2 text-center text-xs font-bold break-words">
                    ⬆️ Import sinkron
                    <input type="file" accept="application/json" aria-label="Import file sinkron" className="hidden" onChange={async (ev) => {
                      const f = ev.target.files?.[0]; if (!f) return;
                      try {
                        const bundle = JSON.parse(await f.text());
                        const values = bundle?.values ?? {};
                        let n = 0;
                        for (const [k, v] of Object.entries(values)) {
                          if (!k.startsWith("sf-") || k === "sf-wallet-session" || typeof v !== "string") continue;
                          try { localStorage.setItem(k, v); } catch { /* abaikan */ }
                          try { await api.saveLocalStore({ key: k, value: v }); } catch { /* abaikan */ }
                          n++;
                        }
                        addLog(`🔄 Import sinkron selesai: ${n} data masuk, app dimuat ulang.`);
                        setTimeout(() => window.location.reload(), 600);
                      } catch (e) { addLog(`🔄 Import sinkron gagal: ${errText(e)}`); }
                    }} />
                  </label>
                </div>
              </div>
              <div aria-hidden className="h-24" />
            </div>
          </div>)}
      <div aria-hidden className="h-32" />
    </main>

      {/* Pop-up konfirmasi Ya/Tidak: ketuk luar pop-up =
            Tidak. Tombol Ya dan Tidak sama lebar. */}
      {showPatternQuick && (<div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 px-3 pb-safe-offset-20 backdrop-blur-sm sm:items-center sm:pb-3" onClick={() => setShowPatternQuick(false)}>
          <div role="dialog" aria-modal="true" aria-label="Pilihan filter by pola tersimpan" className="confirm-pop max-h-[76dvh] w-full max-w-md space-y-2 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 text-base font-bold break-words">🧬 Filter by Pola{patternFiltersOf(config).length ? ` · ${patternFiltersOf(config).length} pola aktif` : ""}</p>
              <button type="button" aria-label="Tutup pilihan filter by pola" onClick={() => setShowPatternQuick(false)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)]"><Ico n="x" size={14}/></button>
            </div>
            {(() => {
              const allList = Array.isArray(patternSummary?.groups) ? patternSummary.groups : pricePatternStats(patternData?.tapes ?? []);
              const list = allList.filter((g) => patternGroupMode === "mayhem" ? g.mayhem : patternGroupMode === "trust" ? g.trust : !g.mayhem).sort((a, b) => patternGroupMode === "trust" ? (b.trustScore ?? 0) - (a.trustScore ?? 0) || b.totalRoiPct - a.totalRoiPct : b.totalRoiPct - a.totalRoiPct).slice(0, 10);
              const selectedKeys = new Set(patternFiltersOf(config).map((entry) => entry.key));
              return (<div className="space-y-1.5">
                <p className="text-[11px] leading-relaxed break-words text-[var(--dim)]">Golongan <b>Mayhem · Biasa · 🛡️ Trust</b>, ranking per golongan. Ketuk pola nyala/mati — bisa beberapa sekaligus. Biasa/Mayhem mirip ≥70%; Trust toleransi 10% di karakter inti (≥90%), hal sepele tidak dihitung. Hold dinamis rata-rata durasi profit.{patternFiltersOf(config).length ? ` Aktif: ${patternFiltersOf(config).map((entry) => entry.name).join(" + ")}.` : ""}</p>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Golongan pola akses cepat: Mayhem, Biasa, atau Trust">
                  {[["mayhem", `⚠️ Mayhem (${allList.filter((g) => g.mayhem).length})`], ["biasa", `Biasa (${allList.filter((g) => !g.mayhem).length})`], ["trust", `🛡️ Trust (${allList.filter((g) => g.trust).length})`]].map(([value, label]) => (<button key={value} type="button" aria-label={`Tampilkan pola akses cepat golongan ${label}`} aria-pressed={patternGroupMode === value} onClick={() => setPatternGroupMode(value)} className="min-w-0 rounded-lg border px-1 py-2 text-xs font-bold break-words" style={patternGroupMode === value ? { background: value === "mayhem" ? "var(--yellow)" : "var(--accent)", color: value === "mayhem" ? "#1a1205" : "var(--on-accent)", borderColor: value === "mayhem" ? "var(--yellow)" : "var(--accent)" } : { borderColor: "var(--border)", background: "var(--surface2)", color: "var(--dim)" }}>{label}</button>))}
                </div>
                {!list.length && (<p className="rounded-lg bg-[var(--surface2)] px-3 py-2.5 text-center text-xs text-[var(--dim)]">Belum ada pola{patternGroupMode === "trust" ? " Trust yang lolos syarat 100% profit (≥3 tape, semua win, nol minus)" : patternGroupMode === "mayhem" ? " tersimpan golongan Mayhem" : " tersimpan golongan Biasa"} — biarkan Pola Harga mengumpulkan dulu.</p>)}
                <div className="list-scroll max-h-80 space-y-1.5 overflow-y-auto pr-0.5" aria-label="Listview pola tersimpan akses cepat">
                  {list.map((g, rankIdx) => (<button key={g.key} type="button" aria-label={`${selectedKeys.has(g.key) ? "Matikan" : "Nyalakan"} pola ${g.name}${g.mayhem ? " Mayhem" : ""} sebagai filter`} aria-pressed={selectedKeys.has(g.key)} onClick={() => {
                    const applyPattern = () => togglePatternFilter(g);
                    if (g.mayhem && !selectedKeys.has(g.key)) setPendingMayhemPattern({ ...g, applyPattern });
                    else applyPattern();
                  }} className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border px-3 py-2.5 text-left" style={selectedKeys.has(g.key) ? { background: "var(--accent)", color: "var(--on-accent)", borderColor: "var(--accent)", ...(g.mayhem ? { borderLeft: "6px solid var(--yellow)" } : {}) } : { borderColor: "var(--border)", background: "var(--surface2)", ...(g.mayhem ? { borderLeft: "6px solid var(--yellow)" } : {}) }}>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold break-words">{selectedKeys.has(g.key) ? "✓ " : ""}#{rankIdx + 1} {g.name} · {g.n} tape · win {Math.round(g.winPct)}%{g.trust && (<span className="ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>🛡️ TRUST {g.trustScore ?? ""}</span>)}{g.mayhem && (<span className="ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] font-bold" style={{ background: "var(--yellow)", color: "#1a1205" }}>⚠️ MAYHEM</span>)}</span>
                      <span className="mono block text-[11px] font-semibold break-words opacity-80">TP {g.exit.tpPct}% · SL {g.exit.slPct}% · hold {g.exit.holdSec}dtk{g.exit.profitDurationAvgSec != null ? ` · durasi profit rata-rata ${String(g.exit.profitDurationAvgSec).replace(".", ",")}dtk/${g.exit.profitDurationN} token` : ""}</span>
                    </span>
                    <span className="mono text-right text-xs font-bold whitespace-nowrap" style={{ color: selectedKeys.has(g.key) ? "inherit" : g.totalRoiPct >= 0 ? "var(--accent)" : "var(--red)" }}>ROI {fmtPctSigned(g.totalRoiPct)}</span>
                  </button>))}
                </div>
                {pendingMayhemPattern && (<div className="sticky bottom-2 z-10 space-y-2 rounded-xl border px-3 py-2.5 shadow-lg" style={{ borderColor: "var(--yellow)", borderLeft: "6px solid var(--yellow)", background: "var(--surface2)" }} role="alert">
                  <p className="text-xs leading-relaxed font-bold break-words" style={{ color: "var(--yellow)" }}>⚠️ Pola ini MAYHEM: {pendingMayhemPattern.name} · {pendingMayhemPattern.n} tape.<span className="block font-semibold" style={{ color: "var(--text)" }}>Profit: {pendingMayhemPattern.wins} win · rata-rata {fmtPctSigned(pendingMayhemPattern.avgWinPct)} · total {fmtPctSigned(pendingMayhemPattern.winTotalPct)}<br/>Minus: {pendingMayhemPattern.losses} tape · rata-rata {fmtPctSigned(pendingMayhemPattern.avgLossPct)} · total {fmtPctSigned(pendingMayhemPattern.lossTotalPct)}<br/>ROI bersih total {fmtPctSigned(pendingMayhemPattern.totalRoiPct)} · rata-rata per tape {fmtPctSigned(pendingMayhemPattern.avgRoiPct)}</span>Mayhem otomatis tidak di-skip — tetap pakai pola ini jadi filter?</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button type="button" aria-label="Tetap pakai pola Mayhem ini jadi filter dari akses cepat" onClick={() => { pendingMayhemPattern.applyPattern(); setPendingMayhemPattern(null); }} className="min-w-0 rounded-lg px-2 py-2 text-xs font-bold break-words" style={{ background: "var(--yellow)", color: "#1a1205" }}>Tetap pakai Mayhem</button>
                    <button type="button" aria-label="Batal pakai pola Mayhem dari akses cepat" onClick={() => setPendingMayhemPattern(null)} className="min-w-0 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-bold break-words text-[var(--dim)]">Batal</button>
                  </div>
                </div>)}
                {patternFiltersOf(config).length > 0 && (<button type="button" aria-label="Matikan semua filter by pola dari akses cepat" onClick={clearPatternFilters} className="w-full rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-bold text-[var(--dim)]">Matikan semua Filter by Pola ({patternFiltersOf(config).length})</button>)}
                <button type="button" aria-label="Selesai memilih pola filter" onClick={() => setShowPatternQuick(false)} className="w-full rounded-xl px-3 py-2.5 text-sm font-bold" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>Selesai{patternFiltersOf(config).length ? ` · ${patternFiltersOf(config).length} pola aktif` : ""}</button>
              </div>);
            })()}
          </div>
        </div>)}
      {importCacheDialog && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm" onClick={() => setImportCacheDialog(null)}>
          <div role="alertdialog" aria-modal="true" aria-label="Konfirmasi import data cache" className="confirm-pop w-full max-w-xs space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4" onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-bold break-words">Import data cache?</p>
            <p className="text-sm leading-relaxed break-words text-[var(--dim)] [overflow-wrap:anywhere]">
              File {importCacheDialog.fileName}: {importCacheDialog.imported.historyTrial?.length ?? 0} history trial, {importCacheDialog.imported.historyReal?.length ?? 0} history real
              {importCacheDialog.imported.configTrial ? ", konfigurasi Trial" : ""}{importCacheDialog.imported.configReal ? ", konfigurasi Real" : ""}{importCacheDialog.imported.trialRaw ? ", akun trial" : ""}{importCacheDialog.imported.patternData ? `, ${importCacheDialog.imported.patternData.tapes.length} tape pola harga + ${importCacheDialog.imported.patternData.creates.length} create` : ""}.
              Gabung = history digabung tanpa dobel, konfigurasi + trial dari file dipakai. Ganti = data cache sekarang diganti isi file. Wallet, PIN, dan RPC tidak berubah.
            </p>
            {(importCacheDialog.imported.patternData?.tapes ?? []).some((t) => t.mayhem === true) && (<p className="rounded-xl border px-3 py-2.5 text-xs leading-relaxed font-bold break-words" style={{ borderColor: "var(--yellow)", borderLeft: "6px solid var(--yellow)", color: "var(--yellow)" }} role="alert">
              ⚠️ File ini berisi {(importCacheDialog.imported.patternData.tapes).filter((t) => t.mayhem === true).length} tape MAYHEM. Pola Mayhem akan ikut terimport dan ditandai strip kuning; memakai pola Mayhem jadi filter akan diminta konfirmasi lagi.
            </p>)}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-label="Import cache gabung dengan data sekarang" onClick={() => applyImportCache("gabung")} className="min-w-0 rounded-xl px-2 py-3 text-sm font-bold break-words" style={{ background: "var(--accent)", color: "var(--on-accent)" }}>
                Gabung
              </button>
              <button type="button" aria-label="Import cache ganti data sekarang" onClick={() => applyImportCache("ganti")} className="min-w-0 rounded-xl px-2 py-3 text-sm font-bold break-words" style={{ background: "var(--yellow)", color: "#1a1205" }}>
                Ganti
              </button>
            </div>
            <button type="button" aria-label="Batal import data cache" onClick={() => setImportCacheDialog(null)} className="w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-2 py-3 text-sm font-bold break-words">
              Batal
            </button>
          </div>
        </div>)}
      {confirmDialog && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm" onClick={() => { const onTidak = confirmDialog.onTidak; setConfirmDialog(null); onTidak?.(); }}>
          <div role="alertdialog" aria-modal="true" aria-label={confirmDialog.title} className="confirm-pop w-full max-w-xs space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4" onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-bold break-words">{confirmDialog.title}</p>
            <p className="text-sm leading-relaxed break-words text-[var(--dim)] [overflow-wrap:anywhere]">
              {confirmDialog.message}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-label={`${confirmDialog.tidakLabel ?? "Tidak"}, batalkan: ${confirmDialog.title}`} onClick={() => { const onTidak = confirmDialog.onTidak; setConfirmDialog(null); onTidak?.(); }} className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-2 py-3 text-sm font-bold break-words">
                {confirmDialog.tidakLabel ?? "Tidak"}
              </button>
              <button type="button" aria-label={`${confirmDialog.yaLabel}: ${confirmDialog.title}`} onClick={() => {
                const onYa = confirmDialog.onYa;
                setConfirmDialog(null);
                onYa();
            }} className="min-w-0 rounded-xl px-2 py-3 text-sm font-bold break-words" style={confirmDialog.danger
                ? { background: "var(--red)", color: "#1a0505" }
                : { background: "var(--accent)", color: "var(--on-accent)" }}>
                {confirmDialog.yaLabel}
              </button>
            </div>
          </div>
        </div>)}
    </div>);
}
