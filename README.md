# Undangan Digital & Penggalangan Dana Natal Remaja dan Naposobulung HKBP

Aplikasi web **Mobile-First** berbasis **Next.js 15 (App Router)**, **TypeScript (`strict: true`)**, **Tailwind CSS**, **Framer Motion**, dan **Supabase** untuk undangan Natal digital, manajemen tamu panitia, buku tamu & doa, serta penggalangan dana (*Tumpak / Sumbangan Kasih*) gereja.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Prasyarat](#prasyarat)
- [Menjalankan Secara Lokal (Quick Start)](#menjalankan-secara-lokal-quick-start)
- [Konfigurasi Environment Variables](#konfigurasi-environment-variables)
- [Setup Database Supabase (Untuk Produksi)](#setup-database-supabase-untuk-produksi)
- [Cara Kustomisasi Konten Gereja](#cara-kustomisasi-konten-gereja)
- [Menggunakan Portal Internal Panitia (`/panitia`)](#menggunakan-portal-internal-panitia-panitia)
- [Deploy ke Vercel](#deploy-ke-vercel)
- [Perintah Pengembangan](#perintah-pengembangan)
- [Struktur Proyek](#struktur-proyek)

---

## Fitur Utama

1. **Cover Gate & Personalisasi Tamu (`?to=...`)**
   - Membaca query `?to=Nama+Tamu` untuk menampilkan sapaan personal di sampul pembuka dan hero section.
   - Pengunjung dapat membuka undangan **dengan musik latar** atau **tanpa suara**.
   - Jika file MP3 kustom belum tersedia di `public/audio/natal-instrument.mp3`, pemutar audio otomatis memakai synthesizer Web Audio bawaan (*Malam Kudus*).
2. **Pratinjau OpenGraph Dinamis (`/api/og`)**
   - Saat tautan `?to=Nama+Tamu` dibagikan ke WhatsApp, metadata dan gambar kartu undangan otomatis menampilkan nama penerima.
3. **Hero, Ayat Tema, Countdown & Simpan Kalender**
   - Menampilkan logo gereja, ayat tema & sub-tema Natal, penghitung mundur real-time menuju hari-H, tautan **Google Maps**, tombol **Tanya Panitia** (WhatsApp), serta tombol simpan jadwal ke **Google Calendar** maupun unduh file `.ics` (**iCal / Apple Calendar**).
4. **Lilin Natal Digital (`/api/candles`)**
   - Jemaat dan perantau dapat menyalakan lilin doa Natal secara interaktif dengan proteksi anti-spam (rate limit & honeypot).
5. **Susunan Panitia & Lembar Pengesahan Digital**
   - Daftar Panitia Inti dan Seksi (dalam format *Accordion* agar ringkas di layar ponsel).
   - Lembar Pengesahan Digital 2 kolom yang menampilkan tanda tangan vektor SVG (Ketua BPH Naposo, Ketua Panitia, Sekretaris Panitia, Paniroi Remaja, Paniroi Naposo, dan Pendeta Resort).
6. **Sumbangan Kasih (*Tumpak*), Estimasi Anggaran & Bukti Transfer (`/api/donations`)**
   - Menampilkan rincian estimasi anggaran per seksi, kartu rekening bank dengan tombol salin-sekali-klik, dukungan QRIS opsional, serta unggah foto bukti transfer (JPG/PNG/WEBP maks. 5 MB) yang menghasilkan kode konfirmasi untuk dikirim ke WhatsApp Bendahara.
7. **Buku Tamu, Ucapan, Doa & Reaksi (`/api/wishes` & `/api/wishes/reactions`)**
   - Formulir ucapan Natal dan konfirmasi kehadiran (*Hadir* / *Belum Bisa Hadir*) beserta tombol reaksi (*Amin* & *Kasih*).
8. **Portal Internal Panitia (`/panitia`)**
   - Dilindungi PIN (`COMMITTEE_ACCESS_PIN`) dan cookie sesi `HttpOnly` bertanda tangan HMAC-SHA256 (`/api/panitia/verify`):
     - **Generator Link Undangan**: membuat link `?to=` dan pesan WhatsApp siap kirim secara satuan atau *batch*, serta menyimpan daftar tamu undangan (`/api/panitia/guests`).
     - **Panel Konfirmasi Donasi**: memantau statistik sumbangan, meninjau foto bukti transfer secara privat (`/api/panitia/donations/proof`), dan memperbarui status verifikasi (`pending` / `verified` / `rejected`).

---

## Prasyarat

- **Node.js** versi `20+` (disarankan LTS)
- **pnpm** versi `9.x` (lihat `packageManager` di `package.json`: `pnpm@9.7.0`)
- Akun **Supabase** (opsional untuk uji coba lokal, **disarankan** untuk produksi di Vercel)
- Akun **Vercel** (untuk hosting produksi)

Jika belum menginstal `pnpm`:

```bash
npm install -g pnpm
```

---

## Menjalankan Secara Lokal (Quick Start)

1. **Clone repository & masuk ke folder proyek:**

   ```bash
   git clone https://github.com/betsky2112/hkbp.git
   cd hkbp
   ```

2. **Install seluruh dependencies:**

   ```bash
   pnpm install
   ```

3. **Buat file environment lokal:**

   ```bash
   cp .env.example .env.local
   ```

   *(Di Windows PowerShell, gunakan `Copy-Item .env.example .env.local`)*

4. **Jalankan server pengembangan:**

   ```bash
   pnpm dev
   ```

5. **Buka di browser:**
   - Halaman Undangan Publik: `http://localhost:3000`
   - Contoh undangan personal: `http://localhost:3000/?to=Budi+Sinaga`
   - Portal Internal Panitia: `http://localhost:3000/panitia`

> **Mode Lokal Tanpa Supabase:**
> Jika `NEXT_PUBLIC_SUPABASE_URL` belum diisi, aplikasi tetap berjalan normal menggunakan penyimpanan lokal/memori sementara untuk kebutuhan uji coba. Untuk deployment produksi di Vercel (yang bersifat *serverless/read-only*), **wajib** menyambungkan Supabase agar data ucapan, lilin, daftar tamu, dan bukti transfer tersimpan permanen.

---

## Konfigurasi Environment Variables

Salin variabel dari [`.env.example`](.env.example) ke `.env.local` (untuk lokal) dan ke **Project Settings -> Environment Variables** di Vercel (untuk produksi):

| Variabel | Wajib di Produksi | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Disarankan | URL lengkap domain produksi (contoh: `https://nama-undangan.vercel.app`) agar preview link WhatsApp & metadata OpenGraph akurat. |
| `COMMITTEE_ACCESS_PIN` | **Wajib** | PIN masuk ke halaman `/panitia`. **Wajib ganti** dengan kode rahasia Anda sendiri sebelum deploy publik. |
| `PANITIA_SESSION_SECRET` | **Wajib** | String acak panjang (minimal 32 byte hex) untuk menandatangani cookie sesi `/panitia`. Generate dengan `openssl rand -hex 32` atau `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `NEXT_PUBLIC_SUPABASE_URL` | **Wajib** (mode DB) | URL Project Supabase (`https://<project-ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Wajib** (mode DB) | Anon / Publishable key Supabase (aman untuk client, karena tabel sensitif terkunci via RLS). Kode juga mendukung nama `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Wajib** (mode DB) | Service Role key Supabase khusus server. **Jangan pernah** diberi prefix `NEXT_PUBLIC_` dan jangan pernah dibagikan ke publik. |

---

## Setup Database Supabase (Untuk Produksi)

Jika Anda menggunakan Supabase untuk penyimpanan permanen:

1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor -> New Query**, lalu jalankan skrip SQL di bawah ini untuk membuat 4 tabel (`wishes`, `candles`, `invited_guests`, `donation_confirmations`), kebijakan *Row Level Security* (RLS), fungsi RPC `increment_wish_reaction`, dan private storage bucket `transfer-proofs`.
3. Ambil URL, Anon Key, dan Service Role Key dari **Project Settings -> API**, lalu masukkan ke `.env.local` / Vercel.

<details>
<summary>Klik untuk melihat Skrip SQL Setup Supabase (Idempotent)</summary>

```sql
-- 1. Tabel Ucapan, Doa, Kehadiran & Reaksi (wishes)
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  domisili text not null,
  attendance text not null check (attendance in ('hadir', 'belum_bisa')),
  message text not null,
  amin_count integer not null default 0,
  love_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.wishes
  add column if not exists amin_count integer not null default 0,
  add column if not exists love_count integer not null default 0;

create index if not exists idx_wishes_created_at
  on public.wishes (created_at desc);

alter table public.wishes enable row level security;

drop policy if exists "Public read wishes" on public.wishes;
drop policy if exists "Public insert wishes" on public.wishes;
drop policy if exists "Public update wish reactions" on public.wishes;
drop policy if exists "Public delete wishes" on public.wishes;

create policy "Public read wishes"
  on public.wishes
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete on table public.wishes from anon, authenticated;
grant select on table public.wishes to anon, authenticated;
grant all on table public.wishes to service_role;

-- 2. Tabel Penyalaan Lilin Natal Digital (candles)
create table if not exists public.candles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

alter table public.candles enable row level security;

drop policy if exists "Public read candles" on public.candles;
drop policy if exists "Public insert candles" on public.candles;
drop policy if exists "Public update candles" on public.candles;
drop policy if exists "Public delete candles" on public.candles;

create policy "Public read candles"
  on public.candles
  for select
  to anon, authenticated
  using (true);

revoke insert, update, delete on table public.candles from anon, authenticated;
grant select on table public.candles to anon, authenticated;
grant all on table public.candles to service_role;

-- 3. Tabel Daftar Tamu Undangan Panitia (invited_guests)
create table if not exists public.invited_guests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_invited_guests_created_at
  on public.invited_guests (created_at desc);

alter table public.invited_guests enable row level security;

drop policy if exists "Public read invited_guests" on public.invited_guests;
drop policy if exists "Public insert invited_guests" on public.invited_guests;
drop policy if exists "Public update invited_guests" on public.invited_guests;
drop policy if exists "Public delete invited_guests" on public.invited_guests;

revoke all on table public.invited_guests from anon, authenticated;
grant all on table public.invited_guests to service_role;

-- 4. Fungsi RPC Atomic Increment untuk Reaksi Ucapan
create or replace function public.increment_wish_reaction(
  p_wish_id uuid,
  p_reaction_type text
)
returns table (
  id uuid,
  name text,
  domisili text,
  attendance text,
  message text,
  amin_count integer,
  love_count integer,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_reaction_type not in ('amin', 'love') then
    raise exception 'Invalid reaction type: %', p_reaction_type
      using errcode = '22023';
  end if;

  return query
  update public.wishes as w
  set
    amin_count = case
      when p_reaction_type = 'amin' then coalesce(w.amin_count, 0) + 1
      else coalesce(w.amin_count, 0)
    end,
    love_count = case
      when p_reaction_type = 'love' then coalesce(w.love_count, 0) + 1
      else coalesce(w.love_count, 0)
    end
  where w.id = p_wish_id
  returning
    w.id::uuid,
    w.name::text,
    w.domisili::text,
    w.attendance::text,
    w.message::text,
    coalesce(w.amin_count, 0)::integer,
    coalesce(w.love_count, 0)::integer,
    w.created_at::timestamptz;
end;
$$;

revoke all on function public.increment_wish_reaction(uuid, text) from public;
grant execute on function public.increment_wish_reaction(uuid, text) to anon, authenticated, service_role;

-- 5. Tabel Konfirmasi & Bukti Transfer Sumbangan Kasih (donation_confirmations)
create table if not exists public.donation_confirmations (
  id uuid primary key default gen_random_uuid(),
  confirmation_code text not null unique,
  donor_name text not null,
  amount bigint not null check (amount > 0),
  bank_id text not null,
  bank_name text not null,
  note text not null default '',
  proof_path text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_donation_confirmations_created_at
  on public.donation_confirmations (created_at desc);

create index if not exists idx_donation_confirmations_status
  on public.donation_confirmations (status);

alter table public.donation_confirmations enable row level security;

drop policy if exists "Public read donation_confirmations" on public.donation_confirmations;
drop policy if exists "Public insert donation_confirmations" on public.donation_confirmations;
drop policy if exists "Public update donation_confirmations" on public.donation_confirmations;
drop policy if exists "Public delete donation_confirmations" on public.donation_confirmations;

revoke all on table public.donation_confirmations from anon, authenticated;
grant all on table public.donation_confirmations to service_role;

-- 6. Private Storage Bucket untuk Foto Bukti Transfer (Maks 5 MB, JPG/PNG/WEBP)
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'transfer-proofs',
  'transfer-proofs',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
```

</details>

---

## Cara Kustomisasi Konten Gereja

Seluruh data gereja dan acara dipusatkan pada satu file agar Anda tidak perlu mengubah kode komponen UI:

1. **Edit konfigurasi utama di [`data/natal-config.ts`](data/natal-config.ts):**
   - `site`: nama gereja, resort, distrik, jalur logo, judul & deskripsi OpenGraph, serta konfigurasi audio.
   - `event`: judul sampul, ayat tema & sub-tema, paragraf kata pengantar, tanggal (`isoStartDate` berformat ISO-8601 + zona waktu), lokasi & link Google Maps, serta nuansa busana.
   - `committee`: daftar Panitia Inti (`core`) dan seksi-seksi (`sections`).
   - `endorsement`: tanggal/lokasi pengesahan dan data penanda tangan (`ketuaBph`, `ketua`, `sekretaris`, `paniroiRemaja`, `paniroiNaposo`, `pendeta`).
   - `donation`: pesan ajakan, catatan transparansi, estimasi anggaran (`costEstimations`), daftar rekening bank (`accounts`), konfigurasi QRIS (`qris.enabled`, `qris.imageSrc`), dan kontak WhatsApp Bendahara (`whatsapp`).
2. **Ganti aset gambar di `public/images/`:**
   - `logo-hkbp.svg` — logo gereja / organisasi
   - `ttd-bph.svg`, `ttd-ketua.svg`, `ttd-sekretaris.svg`, `ttd-paniroi-remaja.svg`, `ttd-paniroi.svg`, `ttd-pendeta.svg` — gambar tanda tangan (format SVG atau PNG transparan; sesuaikan path di `data/natal-config.ts` bila mengganti ekstensi)
   - `qris-natal.svg` — ganti dengan kode QRIS asli lalu ubah `donation.qris.enabled` menjadi `true` di `data/natal-config.ts` jika ingin menampilkan kartu QRIS.
3. *(Opsional)* **Audio kustom:**
   - Tambahkan file MP3 di `public/audio/natal-instrument.mp3` (atau sesuaikan `site.audioSrc`). Jika file tersebut tidak ada, aplikasi otomatis memakai synthesizer Web Audio bawaan.

---

## Menggunakan Portal Internal Panitia (`/panitia`)

1. Buka `https://<domain-anda>/panitia`.
2. Masukkan nilai `COMMITTEE_ACCESS_PIN` yang telah Anda konfigurasi.
3. Setelah masuk, panitia memiliki dua tab utama:
   - **Link Undangan & Tamu**: masukkan satu nama atau banyak nama sekaligus (satu nama per baris) untuk menghasilkan link `?to=...` beserta template pesan WhatsApp yang siap disalin atau langsung dikirim.
   - **Verifikasi Donasi**: melihat rekap total sumbangan masuk, membuka foto bukti transfer yang diunggah donatur, serta menandai status (`Pending`, `Verified`, `Rejected`) atau menghapus catatan uji coba.

---

## Deploy ke Vercel

1. Push repository ke GitHub (atau fork repository ini).
2. Buka [Vercel Dashboard](https://vercel.com), pilih **Add New... -> Project**, lalu import repository Anda.
3. Vercel otomatis mendeteksi **Next.js** dan **pnpm** (melalui `pnpm-lock.yaml`). Biarkan pengaturan build default (`pnpm build`).
4. Sebelum klik **Deploy**, isi semua **Environment Variables** pada bagian konfigurasi:
   - `NEXT_PUBLIC_SITE_URL`
   - `COMMITTEE_ACCESS_PIN` *(gunakan PIN rahasia yang kuat)*
   - `PANITIA_SESSION_SECRET` *(random hex 32+ byte)*
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Klik **Deploy**. Setelah live, uji halaman `/`, `/?to=Nama+Tamu`, dan login ke `/panitia`.

---

## Perintah Pengembangan

```bash
pnpm dev       # Jalankan server lokal di http://localhost:3000
pnpm build     # Build produksi Next.js (sama seperti di Vercel)
pnpm start     # Jalankan hasil build produksi secara lokal
pnpm typecheck # Periksa seluruh tipe TypeScript (tsc --noEmit)
pnpm lint      # Periksa aturan ESLint Next.js
pnpm test      # Jalankan unit & integration tests dengan Vitest
```

---

## Struktur Proyek

```text
.
├── data/
│   └── natal-config.ts          # Pusat konfigurasi konten gereja, panitia, TTD, dan donasi
├── public/
│   └── images/                  # Logo gereja, SVG tanda tangan, dan template QRIS
├── src/
│   ├── app/
│   │   ├── api/                 # API Routes (wishes, reactions, candles, donations, og, panitia/*)
│   │   ├── panitia/             # Halaman portal internal panitia (/panitia)
│   │   ├── layout.tsx           # Root layout, metadataBase, dan Vercel Analytics
│   │   └── page.tsx             # Halaman utama undangan digital (/)
│   ├── components/ui/           # Komponen UI bersama (dekorasi Natal, toast, loader, credit modal)
│   ├── features/
│   │   ├── committee/           # Susunan panitia, PIN gate, link generator, panel verifikasi donasi
│   │   ├── donation/            # Kartu rekening, estimasi anggaran, QRIS, form bukti transfer WA
│   │   ├── endorsement/         # Lembar pengesahan digital & blok tanda tangan
│   │   ├── invitation/          # Cover gate, hero, countdown, kalender, audio player, lilin virtual
│   │   └── wishes/              # Buku tamu, ucapan, doa, RSVP, dan reaksi
│   ├── lib/                     # Store Supabase/fallback, auth HMAC panitia, rate limiter, formatter, kalender
│   └── types/                   # Definisi tipe TypeScript (natal.ts)
├── .env.example                 # Contoh daftar environment variables
├── next.config.mjs              # Konfigurasi Next.js (termasuk izin SVG aman untuk next/image)
└── package.json                 # Daftar dependencies dan skrip pnpm
```
