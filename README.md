# Undangan Digital & Penggalangan Dana Natal Naposobulung HKBP (Khusus Pangaranto)

Aplikasi web **Mobile-First Single Page Application (SPA)** berbasis **Next.js (App Router)**, **TypeScript (`strict: true`)**, **Tailwind CSS**, dan **Framer Motion** untuk kebutuhan undangan resmi dan penggalangan dana (*Tumpak / Sumbangan Kasih*) Natal Naposobulung HKBP bagi perantau (*Pangaranto*).

## Fitur Utama

1. **Cover Gate & Personalisasi URL (`?to=...`)**
   - Membaca parameter `?to=Nama+Perantau` untuk menampilkan sapaan personal: *"Kepada Yth. Naposobulung Pangaranto: [Nama]"*.
   - Tombol **"Buka Undangan"** memicu scroll halus sekaligus memulai instrumen musik Natal (menggunakan file `/audio/natal-instrument.mp3` bila tersedia, atau fallback otomatis ke synthesizer Web Audio API *Malam Kudus*).
2. **Dynamic OpenGraph Preview (`generateMetadata` + `/api/og`)**
   - Saat tautan dibagikan di WhatsApp, pratinjau menampilkan kartu gambar undangan dinamis beserta nama penerima.
3. **Hero, Tema Natal & Countdown Timer**
   - Logo HKBP, ayat tema Alkitab (*Playfair Display*), sub-tema, jadwal ibadah, tombol Google Maps, dan penghitung mundur real-time menuju Hari-H.
4. **Kata Pengantar & Susunan Panitia (Accordion)**
   - Sapaan *Syalom & Horas*, daftar Panitia Inti, serta *Accordion* seksi kepanitiaan agar ringkas di layar smartphone.
5. **Lembar Pengesahan Digital (Grid 2 Kolom Tetap)**
   - Mempertahankan tata letak kiri-kanan di desktop maupun HP untuk tanda tangan Ketua Panitia, Sekretaris Panitia, Paniroi / Parinoi, dan Pendeta / Uluan Huria, lengkap dengan stempel resmi semi-transparan.
6. **Sumbangan Kasih (Bank Card UI, QRIS & Konfirmasi WhatsApp)**
   - Tombol *One-Click Copy* nomor rekening dengan Toast notifikasi, pratinjau & unduh QRIS, serta penyusun pesan konfirmasi WhatsApp otomatis ke nomor Bendahara.
7. **Ucapan, Doa & Kehadiran (`/api/wishes`)**
   - Formulir interaktif bagi perantau untuk mengirim ucapan Selamat Natal, doa, dan konfirmasi kepulangan (*Hadir* / *Belum Bisa Hadir*).
8. **Pembuat Tautan Khusus Panitia**
   - Modal di footer untuk membuat tautan `?to=Nama` beserta template pesan WhatsApp siap kirim.

---

## Cara Kustomisasi Konten Gereja

Seluruh konten gereja dipusatkan di satu file agar mudah diperbarui tanpa menyentuh komponen UI:

1. Buka [`data/natal-config.ts`](data/natal-config.ts) dan sesuaikan:
   - Nama gereja, ressort, distrik (`site`)
   - Tema Natal, ayat Alkitab, sub-tema, tanggal (`isoStartDate`), lokasi & URL Google Maps (`event`)
   - Daftar Panitia Inti & Seksi (`committee`)
   - Nama penanda tangan & jalur gambar (`endorsement`)
   - Nomor rekening Bendahara, detail QRIS, dan nomor WhatsApp Bendahara (`donation`)
2. Ganti aset visual di folder `public/images/`:
   - `logo-hkbp.svg` (atau `.png`)
   - `ttd-ketua.svg`, `ttd-sekretaris.svg`, `ttd-paniroi.svg`, `ttd-pendeta.svg` (format `.png` transparan atau `.svg`)
   - `stempel-panitia.svg`
   - `qris-natal.svg` (ganti dengan gambar QRIS resmi panitia!)
3. *(Opsional)* Tambahkan file instrumen MP3 di `public/audio/natal-instrument.mp3` jika ingin mengganti synthesizer instrumen bawaan.

---

## Perintah Pengembangan

```bash
npm install
npm run dev       # Jalankan server pengembangan di http://localhost:3000
npm test          # Jalankan unit & integration tests (Vitest)
npm run typecheck # Periksa strict TypeScript types
npm run lint      # Periksa aturan ESLint Next.js
npm run build     # Build produksi Next.js
```

## Catatan Deployment (Vercel)

- Set environment variable `NEXT_PUBLIC_SITE_URL` ke domain produksi (contoh: `https://natal-nhkbp.vercel.app`) agar URL gambar OpenGraph di pratinjau WhatsApp menggunakan domain yang tepat.
- Pada deployment serverless Vercel (filesystem read-only), `/api/wishes` secara otomatis menjaga kelangsungan layanan menggunakan state memori agar tidak terjadi error `EROFS`. Untuk penyimpanan permanen lintas-instance di produksi, sambungkan `src/lib/wishes-store.ts` ke database seperti Vercel KV / Upstash Redis / Supabase.
