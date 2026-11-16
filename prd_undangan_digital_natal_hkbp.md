# Product Requirements Document (PRD)
**Nama Proyek:** Website Undangan Digital & Penggalangan Dana Natal Naposobulung HKBP (Khusus Pangaranto)  
**Platform:** Web Application (Mobile-First)  
**Tech Stack Utama:** Next.js (App Router), Tailwind CSS, Framer Motion  
**Status Dokumen:** Draft 1.0  

---

## 1. Ikhtisar Proyek (Project Overview)
### 1.1 Latar Belakang
Perayaan Natal Naposobulung (pemuda-pemudi) HKBP merupakan momen tahunan yang sangat penting untuk mempererat tali persaudaraan. Bagi **Naposobulung Pangaranto** (mereka yang merantau di luar daerah untuk bekerja atau kuliah), keterlibatan mereka—baik melalui kehadiran fisik saat mudik maupun dukungan dana (tumpak/sumbangan kasih)—sangat berarti bagi kesuksesan acara. 

Pengiriman proposal atau undangan dalam bentuk PDF konvensional melalui WhatsApp sering kali kurang praktis (ukuran file besar, sulit menyalin nomor rekening, dan kurang interaktif). Oleh karena itu, dibutuhkan sebuah **Undangan Digital Berbasis Web** yang resmi, elegan, interaktif, dan memudahkan proses pemberian sumbangan.

### 1.2 Tujuan Produk (Objectives)
1. **Kemudahan Akses:** Memberikan informasi lengkap mengenai acara Natal kepada para perantau hanya melalui satu tautan (link) yang ringan diakses di ponsel.
2. **Kredibilitas & Keabsahan:** Menampilkan struktur kepanitiaan dan lembar pengesahan resmi (tanda tangan Panitia, Paniroi/Parinoi, dan Pendeta) agar para perantau yakin bahwa penggalangan dana ini sah dan diketahui oleh gereja.
3. **Konversi Donasi yang Tinggi:** Memudahkan perantau dalam mengirimkan sumbangan kasih melalui fitur *One-Click Copy* nomor rekening dan konfirmasi otomatis via WhatsApp.

---

## 2. Analisis Pengguna & Konteks Budaya (User & Cultural Analysis)
* **Target Pengguna:** Naposobulung Pangaranto (Usia 18–30+ tahun), melek teknologi, sebagian besar mengakses tautan melalui grup atau pesan pribadi WhatsApp di *smartphone*.
* **Aspek Psikologis & Budaya:** 
  * Perantau memiliki rasa rindu kampung halaman (*bona pasogit*) dan gereja asalnya. Desain harus menggugah rasa kekeluargaan, hangat, namun tetap membawa identitas resmi HKBP.
  * Dalam tradisi gereja (khususnya HKBP), legalitas struktural sangat penting. Adanya tanda tangan **Paniroi** (Pembina/Penasihat Naposobulung) dan **Pendeta/Uluan Huria** adalah syarat mutlak agar proposal/undangan dianggap resmi (*official*).

---

## 3. Spesifikasi Fitur & Struktur Konten (Functional Requirements)

Website akan dirancang dengan konsep *Single Page Application* (SPA) dengan alur vertikal (*vertical scrolling*) yang terbagi ke dalam beberapa bagian (*section*) utama:

### 3.1. Halaman Pembuka (Cover / Gate)
* **Elemen:** Logo HKBP, Judul ("Undangan & Proposal Kasih Natal Naposobulung HKBP [...]"), Nama Tamu/Perantau (dinamis dari URL), dan tombol **"Buka Undangan"**.
* **Fungsi Teknis:** Saat tombol diklik, halaman akan bergulir ke bawah secara halus dan memutar musik latar (*backsound*) instrumen lagu Natal/kidung jemaat secara otomatis.

### 3.2. Hero Section & Tema Natal
* **Logo HKBP:** Ditampilkan secara proporsional di bagian atas tengah sebagai identitas utama.
* **Tema Natal:** Menampilkan ayat Alkitab yang menjadi tema utama (contoh: *"..." (Nats Alkitab)*) dengan tipografi yang menonjol (font *Serif* yang elegan).
* **Sub-Tema:** Penjelasan aplikatif dari tema yang dikaitkan dengan peran Naposobulung di tengah gereja dan perantauan.
* **Detail Waktu & Tempat:** Hari/Tanggal, Pukul, Lokasi Gereja (dilengkapi tombol integrasi Google Maps), dan penghitung waktu mundur (*Countdown Timer*) menuju hari-H.

### 3.3. Kata Pengantar & Susunan Panitia
* **Kata Sambutan Singkat:** Sapaan hangat (*Syalom / Horas*) kepada para Naposobulung Pangaranto.
* **Daftar Nama Panitia:** 
  * Menampilkan susunan panitia inti (Ketua, Wakil, Sekretaris, Bendahara) dan seksi-seksi (Acara, Musik, Dekorasi, Humas, dll).
  * **Solusi UX:** Agar halaman tidak terlalu panjang di layar HP, daftar seksi kepanitiaan dapat menggunakan komponen *Accordion* (bisa dibuka-tutup) atau *Tab View*.

### 3.4. Lembar Pengesahan Digital (Tanda Tangan)
Bagian ini sangat krusial untuk membangun kepercayaan (*trust*) sebelum masuk ke bagian donasi. Tata letak menggunakan sistem *Grid 2 Kolom* yang responsif namun tetap mempertahankan posisi kiri-kanan meskipun di layar ponsel.

**Visualisasi Tata Letak (Wireframe Tanda Tangan):**
```text
                  Hormat Kami,
            Panitia Natal Naposobulung

  [Ketua Panitia]              [Sekretaris Panitia]
 ( Tanda Tangan )                 ( Tanda Tangan )
   Nama Ketua                      Nama Sekretaris

                  Mengetahui,

[Paniroi / Parinoi]             [Pendeta / Uluan]
 ( Tanda Tangan )                ( Tanda Tangan )
   Nama Paniroi                    Nama Pendeta
```
* *Catatan Konten:* Tanda tangan menggunakan gambar berformat `.png` transparan atau SVG agar terlihat rapi menyatu dengan latar belakang website, dilengkapi opsional gambar stempel panitia/gereja yang sedikit transparan.

### 3.5. Bagian Sumbangan Kasih (Dompet Digital / Nomor Rekening)
* **Pesan Ajakan:** Kalimat santun yang mengajak perantau untuk berbagi berkat (Tumpak/Sumbangan Kasih) guna mendukung kekurangan dana kepanitiaan.
* **Kartu Rekening (Bank Card UI):**
  * Menampilkan Logo Bank (misal: BRI, Mandiri, BCA, atau DANA/GoPay).
  * Nomor Rekening dan Atas Nama (a.n. Bendahara Panitia).
  * **Fitur *Copy to Clipboard*:** Tombol "Salin No. Rek" yang ketika ditekan akan menyalin angka ke *clipboard* HP pengguna dan memunculkan notifikasi kecil (*Toast*: *"Nomor rekening berhasil disalin!"*).
  * **Dukungan QRIS (Opsional):** Menampilkan gambar kode QRIS yang bisa diunduh.
* **Tombol Konfirmasi WhatsApp:** Tombol langsung (*Call to Action*) bertuliskan **"Konfirmasi Sumbangan via WhatsApp"** yang otomatis mengarahkan ke nomor Bendahara dengan teks pesan yang sudah terisi otomatis (contoh: *"Horas, saya [Nama] ingin mengonfirmasi sumbangan Natal untuk Naposobulung sebesar Rp..."*).

### 3.6. Ucapan, Doa & Kehadiran (Interaktif)
* Form singkat bagi perantau untuk menuliskan ucapan Selamat Natal, doa untuk kesuksesan acara, serta konfirmasi apakah mereka bisa pulang kampung (Hadir / Belum Bisa Hadir).

---

## 4. Analisis & Arsitektur Teknis (Mengapa Next.js?)

Penggunaan **Next.js (App Router)** memberikan keuntungan teknis yang sangat signifikan untuk kasus penggunaan ini dibandingkan HTML biasa atau React SPA standar:

### 4.1. Fitur *Dynamic URL Parameters* untuk Personalisasi
Panitia dapat membagikan link khusus untuk setiap perantau, misalnya:  
`https://natal-nhkbp.vercel.app/?to=Budi+Sinaga`  
Next.js dapat menangkap parameter `to` tersebut dan menampilkan teks: **"Kepada Yth. Naposobulung Pangaranto: Budi Sinaga"** di halaman depan. Ini memberikan kesan eksklusif dan sangat menghargai penerima.

### 4.2. *Dynamic OpenGraph Metadata* (Pratinjau WhatsApp)
Karena undangan ini akan disebar lewat WhatsApp, fitur `generateMetadata` di Next.js memungkinkan website menampilkan gambar *thumbnail* (Logo HKBP + Poster Natal), judul, dan deskripsi yang rapi saat link ditempelkan di kolom *chat* WhatsApp.

### 4.3. Performa & Optimasi Gambar (`next/image`)
Mengingatwebsite ini memuat banyak aset visual (Logo HKBP, foto gereja, gambar tanda tangan transparan, logo bank), komponen `<Image />` dari Next.js akan mengompresi gambar ke format modern (WebP/AVIF) secara otomatis. Website akan terbuka dalam hitungan detik meskipun perantau sedang berada di jaringan seluler yang kurang stabil.

### 4.4. Rekomendasi Tech Stack Pendukung
* **Framework:** Next.js 14/15 (App Router, TypeScript).
* **Styling:** Tailwind CSS (memudahkan pembuatan *layout grid* tanda tangan dan desain kartu rekening yang responsif).
* **Animasi:** Framer Motion (memberikan efek *fade-in* saat halaman di-*scroll*, membuat website terasa premium).
* **Ikon:** Lucide React (untuk ikon salin rekening, lokasi, kalender, musik).
* **Deployment:** Vercel (Gratis, terintegrasi langsung dengan Next.js, dan memiliki *server edge* yang cepat di Indonesia).

---

## 5. Desain Antarmuka (UI/UX Guidelines)

* **Palet Warna:**
  * *Primary:* Biru Tua / Navy khas HKBP (`#1E3A8A`) atau Merah Marun Natal (`#7F1D1D`).
  * *Accent:* Emas / Gold (`#D97706` atau `#F59E0B`) untuk memberikan kesan sakral, meriah, dan elegan pada bingkai serta judul.
  * *Background:* Putih tulang / Cream lembut (`#FFFBEB` atau `#F8FAFC`) agar teks mudah dibaca dan tanda tangan terlihat jelas (seperti di atas kertas resmi).
* **Tipografi:**
  * *Heading (Tema & Judul):* `Playfair Display` atau `Cinzel` (memberikan nuansa klasik dan khidmat).
  * *Body (Isi, Panitia, Rekening):* `Plus Jakarta Sans` atau `Inter` (sangat jelas dibaca di layar ukuran kecil, terutama untuk deretan angka nomor rekening).

---

## 6. Tahapan Pengembangan (Development Roadmap)

1. **Tahap 1: Setup & Struktur Data (Hari 1)**
   * Inisialisasi proyek Next.js + Tailwind CSS.
   * Pembuatan file konfigurasi data (`data/natal-config.ts`) yang menyimpan teks Tema, Sub-Tema, daftar panitia, nama penanda tangan, dan nomor rekening (sehingga mudah diubah tanpa menyentuh kode desain).
2. **Tahap 2: Pengembangan Komponen UI (Hari 2-3)**
   * Pembuatan *Cover Gate*, *Hero Section*, dan *Accordion* Panitia.
   * Pembuatan komponen *Signature Grid* (Ketua, Sekretaris, Paniroi, Pendeta).
   * Pembuatan komponen *Donation Card* dengan fungsi `navigator.clipboard.writeText`.
3. **Tahap 3: Animasi & Audio (Hari 4)**
   * Integrasi Framer Motion dan pemutar musik latar (*floating audio button*).
4. **Tahap 4: Pengujian & Deployment (Hari 5)**
   * Uji coba tampilan di berbagai ukuran layar HP (Android & iOS).
   * Uji coba fitur *share link* ke WhatsApp dan *deploy* ke Vercel.