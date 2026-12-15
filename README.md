# Yayasan Rumah Peduli

Website yayasan sosial untuk program santunan anak yatim, dhuafa, dan lansia. Pengunjung bisa berdonasi, mengunggah bukti transfer, mengecek status donasi, dan membaca laporan keuangan. Pengurus mengelola semuanya lewat dashboard admin.

Website ini berjalan sebagai **static website di GitHub Pages**. Semua kebutuhan backend (database, login, penyimpanan file, dan pembayaran online opsional) ditangani **Supabase**.

---

## Daftar isi

1. [Deskripsi proyek](#1-deskripsi-proyek)
2. [Teknologi yang digunakan](#2-teknologi-yang-digunakan)
3. [Cara menginstal project](#3-cara-menginstal-project)
4. [Cara menjalankan website secara lokal](#4-cara-menjalankan-website-secara-lokal)
5. [Cara membuat dan menghubungkan Supabase](#5-cara-membuat-dan-menghubungkan-supabase)
6. [Cara menjalankan SQL migration](#6-cara-menjalankan-sql-migration)
7. [Cara mengatur environment variables](#7-cara-mengatur-environment-variables)
8. [Cara mengunggah project ke GitHub](#8-cara-mengunggah-project-ke-github)
9. [Cara mengaktifkan GitHub Pages](#9-cara-mengaktifkan-github-pages)
10. [Cara melakukan deployment otomatis](#10-cara-melakukan-deployment-otomatis)
11. [Cara mengatasi kesalahan deployment](#11-cara-mengatasi-kesalahan-deployment)
12. [Pembayaran online Midtrans (opsional)](#12-pembayaran-online-midtrans-opsional)
13. [Keamanan data](#13-keamanan-data)
14. [Struktur folder](#14-struktur-folder)

---

## 1. Deskripsi proyek

### Halaman publik

| Alamat | Isi |
| --- | --- |
| `#/` | Beranda: program utama, angka transparansi (dana terkumpul, tersalurkan, penerima aktif), program berjalan, alur donasi, kabar terbaru |
| `#/program` | Daftar program, filter kategori dan status |
| `#/program/:slug` | Detail program, progres dana, daftar donatur terverifikasi, foto dokumentasi |
| `#/donasi`, `#/donasi/:slug` | Formulir donasi |
| `#/donasi/status/:kode` | Status donasi, instruksi transfer, unggah bukti transfer |
| `#/konfirmasi` | Cari status donasi dengan kode referensi |
| `#/laporan` | Laporan keuangan per tahun (grafik bulanan, buku kas publik, dokumen PDF) |
| `#/berita`, `#/berita/:slug` | Berita dan artikel |
| `#/galeri` | Foto dokumentasi kegiatan |
| `#/tentang` | Visi, misi, kontak, legalitas |

### Dashboard admin (`#/admin`)

- **Ringkasan**: donasi menunggu verifikasi, total dana, daftar persiapan awal.
- **Donasi**: lihat bukti transfer (file privat), verifikasi, tolak dengan alasan, sesuaikan nominal yang benar-benar diterima.
- **Program**: tambah, ubah, hapus program; unggah foto sampul; pilih program utama.
- **Penerima manfaat**: data anak/keluarga binaan (hanya bisa dibaca admin).
- **Keuangan**: buku kas (pemasukan lain, biaya operasional, penyaluran) dan dokumen laporan PDF.
- **Berita & artikel**: tulis dengan Markdown, pratinjau, jadwal terbit.
- **Dokumentasi**: unggah foto kegiatan.
- **Rekening bank**: rekening tujuan transfer yang tampil ke donatur.

### Alur donasi transfer bank (berfungsi penuh)

1. Donatur mengisi formulir. Database membuat **kode referensi** (contoh `RP261215-AB12CD34`) dan **kode unik 3 digit** yang ditambahkan ke nominal transfer.
2. Donatur transfer tepat sesuai nominal, lalu mengunggah bukti transfer di halaman status.
3. Admin mencocokkan dengan mutasi rekening, lalu menekan **Verifikasi**.
4. Total program, statistik beranda, dan laporan keuangan terhitung otomatis oleh database. Hanya donasi terverifikasi yang dihitung, dan totalnya **tidak bisa diubah manual**.

### Apa yang nyata dan apa yang perlu Anda siapkan

- Semua data dibaca dan ditulis ke Supabase. Tidak ada data palsu di kode. Bila Supabase belum terhubung, website menampilkan pesan "Database belum terhubung", bukan angka karangan.
- `supabase/seed.sql` berisi **contoh** program dan berita (ditandai "Konten contoh"). Opsional; ubah atau hapus sebelum diumumkan.
- Identitas yayasan (alamat, telepon, WhatsApp, legalitas) ada di `src/config/site.js` dan **wajib Anda isi** dengan data asli.
- Pembayaran online Midtrans **nonaktif secara default**. Kodenya tersedia (Edge Functions), tetapi butuh akun Midtrans dan belum diuji terhadap akun Midtrans sungguhan. Lihat bagian 12.
- Website tidak mengirim email notifikasi. Donatur memantau status lewat kode referensi.

---

## 2. Teknologi yang digunakan

| Bagian | Teknologi |
| --- | --- |
| Frontend | React 18 |
| Build tool | Vite 6 |
| Styling | Tailwind CSS 3 |
| Routing | React Router 7 dengan `HashRouter` (aman untuk GitHub Pages) |
| Database, login, penyimpanan file | Supabase (PostgreSQL + Row Level Security, Auth, Storage) |
| Pembayaran online (opsional) | Midtrans Snap lewat Supabase Edge Functions |
| Hosting | GitHub Pages |
| CI/CD | GitHub Actions (workflow resmi `actions/deploy-pages`) |

Tidak ada server Express, Next.js API Routes, SSR, atau Server Actions.

---

## 3. Cara menginstal project

Kebutuhan: **Node.js 18.18 atau lebih baru** (disarankan Node 20) dan **Git**.

```bash
# Ekstrak/clone project, lalu masuk ke foldernya
cd rumah-peduli

# Install dependency
npm install
```

---

## 4. Cara menjalankan website secara lokal

1. Buat file `.env` dari contoh:

   ```bash
   cp .env.example .env
   ```

2. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (lihat bagian 5 dan 7).
3. Jalankan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:5173/`.

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Build production ke folder `dist/` |
| `npm run preview` | Menjalankan hasil build di `http://localhost:4173/rumah-peduli/` |
| `npm run lint` | Memeriksa kode (import rusak, variabel tak terdefinisi, dsb.) |
| `npm run check` | Lint + build sekaligus |

---

## 5. Cara membuat dan menghubungkan Supabase

1. Daftar/masuk di <https://supabase.com>, klik **New project**.
2. Isi nama project (misalnya `rumah-peduli`), buat **Database Password** yang kuat dan simpan di tempat aman, pilih region **Southeast Asia (Singapore)**.
3. Tunggu project selesai dibuat.
4. Buka **Project Settings > API** (di versi baru: **Project Settings > API Keys** dan **Data API**). Catat:
   - **Project URL**, contoh `https://abcdefghijkl.supabase.co`, menjadi `VITE_SUPABASE_URL`
   - **anon public key** (atau **publishable key** `sb_publishable_...`), menjadi `VITE_SUPABASE_ANON_KEY`

   > Jangan pernah memakai **service_role key** atau **secret key** di frontend atau di repository.

5. Jalankan SQL migration (bagian 6).
6. **Buat akun admin**:
   1. Buka **Authentication > Users > Add user > Create new user**.
   2. Isi email dan kata sandi pengurus, centang **Auto Confirm User**.
   3. Buka **SQL Editor**, jalankan (ganti emailnya):

      ```sql
      insert into public.admins (user_id, full_name)
      select id, 'Nama Pengurus' from auth.users where email = 'pengurus@contoh.org';
      ```

   Akun yang terdaftar di Auth tetapi **tidak** ada di tabel `admins` tidak bisa masuk dashboard dan tidak bisa membaca data apa pun.

7. **Matikan pendaftaran publik** (disarankan): **Authentication > Sign In / Providers > Email**, matikan **Allow new users to sign up**. Akun admin cukup dibuat manual seperti langkah 6.
8. Masuk ke dashboard admin di `#/admin/login`, lalu tambahkan **rekening bank** dan **aktifkan program**. Halaman Ringkasan menampilkan daftar persiapan yang belum selesai.

---

## 6. Cara menjalankan SQL migration

File migration: `supabase/migrations/20261215000000_init.sql`. File ini membuat semua tabel, fungsi, trigger, Row Level Security, bucket storage, dan policy storage. Aman dijalankan ulang.

### Cara A: SQL Editor (paling mudah)

1. Buka Supabase Dashboard > **SQL Editor** > **New query**.
2. Salin **seluruh** isi `supabase/migrations/20261215000000_init.sql`, tempel, klik **Run**.
3. Pastikan muncul "Success. No rows returned".
4. (Opsional) Ulangi untuk `supabase/seed.sql` bila ingin contoh program dan berita.

Cek hasilnya di **Table Editor** (harus ada tabel `programs`, `donations`, `beneficiaries`, dll.) dan **Storage** (harus ada bucket `donation-proofs` yang privat dan `media` yang publik).

### Cara B: Supabase CLI

```bash
npm install -g supabase
supabase login
supabase link --project-ref <REFERENCE_ID_PROJECT>
supabase db push
```

---

## 7. Cara mengatur environment variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Ya | Project URL Supabase |
| `VITE_SUPABASE_ANON_KEY` | Ya | anon/publishable key (aman untuk browser karena data dilindungi RLS) |
| `VITE_MIDTRANS_ENABLED` | Tidak | `true` untuk menampilkan opsi pembayaran Midtrans. Default `false` |
| `VITE_BASE_PATH` | Tidak | Base path build. Default `/rumah-peduli/`. Isi `/` untuk custom domain atau repo `USERNAME.github.io` |

**Lokal:** isi di file `.env` (sudah masuk `.gitignore`, tidak ikut ter-upload).

**GitHub Actions:** buka repository > **Settings > Secrets and variables > Actions**.

- Tab **Secrets** > **New repository secret**: tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
- Tab **Variables** (opsional): `VITE_MIDTRANS_ENABLED` = `true`, atau `VITE_BASE_PATH`.

> Variabel berawalan `VITE_` ikut tertanam di JavaScript yang diunduh pengunjung. Karena itu hanya anon key yang boleh dipakai. Service role key, password database, dan server key Midtrans **tidak boleh** diberi awalan `VITE_` dan tidak boleh disimpan di repository.

---

## 8. Cara mengunggah project ke GitHub

1. Buat repository baru di GitHub bernama **`rumah-peduli`** (Public; GitHub Pages gratis untuk repo publik).
   Jangan centang "Add a README" agar repository kosong.
2. Di folder project:

   ```bash
   git init
   git add .
   git commit -m "Website Rumah Peduli"
   git branch -M main
   git remote add origin https://github.com/USERNAME/rumah-peduli.git
   git push -u origin main
   ```

3. Pastikan file `.env` **tidak** ikut ter-upload (cek di halaman repository).

Bila nama repository berbeda, workflow otomatis memakai nama repository sebagai base path. Untuk build lokal, ubah `REPO_NAME` di `vite.config.js` atau isi `VITE_BASE_PATH`.

---

## 9. Cara mengaktifkan GitHub Pages

1. Buka repository > **Settings > Pages**.
2. Pada **Build and deployment > Source**, pilih **GitHub Actions**.
3. Tambahkan secrets Supabase (bagian 7) **sebelum** menjalankan deployment.

Website akan tersedia di:

```
https://USERNAME.github.io/rumah-peduli/
```

---

## 10. Cara melakukan deployment otomatis

Workflow `.github/workflows/deploy.yml` berjalan setiap kali ada push ke branch `main`:

1. Checkout kode dan setup Node.js 20
2. Memeriksa secrets Supabase (memberi peringatan bila belum diisi)
3. Menentukan base path dari nama repository
4. `npm ci` (install dependency sesuai `package-lock.json`)
5. `npm run lint` (gagal bila ada import rusak atau variabel tidak terdefinisi)
6. `npm run build` (menghasilkan folder `dist`)
7. Memeriksa `dist/index.html` dan file JavaScript hasil build
8. Mengunggah `dist` dan memublikasikannya ke GitHub Pages

Untuk menjalankan manual: tab **Actions** > **Deploy ke GitHub Pages** > **Run workflow**.

Setelah mengubah secrets, jalankan ulang workflow, karena nilai `VITE_*` ditanam saat build.

---

## 11. Cara mengatasi kesalahan deployment

| Gejala | Penyebab & solusi |
| --- | --- |
| Workflow memberi peringatan "Secrets belum diisi" | Website tetap terbit tetapi tanpa data. Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di **Secrets** (bukan Variables), lalu jalankan ulang workflow. |
| Workflow gagal di "Deploy" dengan error permission / "Pages not enabled" | **Settings > Pages > Source** belum diset ke **GitHub Actions**. |
| `npm ci` gagal: "package-lock.json not found" | Pastikan `package-lock.json` ikut di-commit. |
| Halaman putih, console berisi 404 untuk `/assets/...` | Base path tidak sesuai nama repository. Cek nama repo atau isi variable `VITE_BASE_PATH` (`/nama-repo/`). |
| Website tampil tetapi muncul "Database belum terhubung" | Build dijalankan tanpa secrets. Isi secrets lalu jalankan ulang workflow. |
| "Data gagal dimuat" / error `relation "public.programs" does not exist` | Migration belum dijalankan. Lihat bagian 6. |
| Login berhasil tetapi muncul "Akun ini bukan admin" | User belum dimasukkan ke tabel `admins` (bagian 5, langkah 6). |
| Login gagal "Email belum dikonfirmasi" | Konfirmasi user di Authentication > Users, atau buat ulang dengan **Auto Confirm User**. |
| Unggah bukti transfer gagal "Akses ditolak" | Donasi sudah diverifikasi/ditolak, atau bucket `donation-proofs` belum dibuat (jalankan ulang migration). |
| Donasi tidak bisa dikirim: "Pilih rekening tujuan" | Admin belum menambahkan rekening bank aktif. |
| Membuka `/rumah-peduli/program` (tanpa `#`) | `404.html` otomatis mengalihkan ke `/rumah-peduli/#/program`. |
| Perubahan tidak muncul setelah deploy | Tunggu 1 sampai 2 menit, lalu muat ulang dengan Ctrl+Shift+R. |
| Project Supabase "paused" | Project gratis dijeda setelah tidak aktif. Buka dashboard Supabase dan klik **Restore**. |

Uji build di komputer sebelum push:

```bash
npm run check      # lint + build
npm run preview    # buka http://localhost:4173/rumah-peduli/
```

---

## 12. Pembayaran online Midtrans (opsional)

Kode untuk Midtrans Snap sudah tersedia, tetapi **nonaktif** sampai Anda mengonfigurasinya. Server key Midtrans hanya disimpan sebagai secret Supabase Edge Functions, tidak pernah dikirim ke browser.

> Edge Functions ini ditulis mengikuti dokumentasi Midtrans Snap API, tetapi belum diuji dengan akun Midtrans sungguhan. Uji dulu di **sandbox** sebelum memakai mode produksi.

1. Daftar di <https://dashboard.midtrans.com>, ambil **Server Key** (sandbox dulu).
2. Pasang Supabase CLI, lalu:

   ```bash
   supabase login
   supabase link --project-ref <REFERENCE_ID_PROJECT>
   supabase secrets set MIDTRANS_SERVER_KEY=SB-Mid-server-xxxx
   supabase secrets set MIDTRANS_IS_PRODUCTION=false
   supabase secrets set SITE_URL=https://USERNAME.github.io/rumah-peduli/
   supabase functions deploy midtrans-create-transaction --no-verify-jwt
   supabase functions deploy midtrans-webhook --no-verify-jwt
   ```

3. Di dashboard Midtrans > **Settings > Payment > Notification URL**, isi:

   ```
   https://<REFERENCE_ID_PROJECT>.supabase.co/functions/v1/midtrans-webhook
   ```

4. Di GitHub, tambahkan variable `VITE_MIDTRANS_ENABLED` = `true`, lalu jalankan ulang workflow.

Alur: donatur memilih "Pembayaran online", lalu diarahkan ke halaman pembayaran Midtrans. Setelah membayar, Midtrans memanggil webhook. Webhook memeriksa `signature_key`, lalu mengubah status donasi menjadi terverifikasi secara otomatis.

Selama Midtrans belum dikonfigurasi, opsi tersebut tidak tampil dan donasi berjalan lewat transfer bank yang diverifikasi admin.

---

## 13. Keamanan data

- **Row Level Security aktif di semua tabel.** Pengunjung hanya bisa membaca program aktif, rekening aktif, berita terbit, dokumentasi publik, dan buku kas publik.
- **Donasi** tidak bisa dibaca atau diubah langsung oleh pengunjung. Donasi dibuat lewat fungsi `create_donation` yang memvalidasi program, nominal, dan rekening. Status hanya bisa dicek dengan kode referensi lewat `get_donation_status`, yang tidak mengembalikan email atau nomor telepon.
- **Bukti transfer** disimpan di bucket privat `donation-proofs`. Pengunjung hanya bisa mengunggah ke folder kode referensi donasi yang masih menunggu, dan hanya admin yang bisa membukanya (lewat tautan sementara 10 menit).
- **Penerima manfaat** hanya bisa dibaca admin. Laporan publik tidak menampilkan nama penerima.
- **Total terkumpul** dihitung trigger database dari donasi terverifikasi. Admin pun tidak bisa mengubahnya manual.
- **Admin** ditentukan oleh tabel `admins`, bukan sekadar status login.
- Konten Markdown dirender tanpa HTML mentah, sehingga aman dari skrip berbahaya.

Keterbatasan yang perlu diketahui: siapa pun bisa membuat donasi "menunggu" lewat formulir (tidak ada captcha). Donasi seperti ini tidak dihitung sebelum diverifikasi, dan admin bisa menolaknya. Bila spam menjadi masalah, aktifkan **Supabase Auth CAPTCHA** atau tambahkan pembatasan di fungsi `create_donation`.

---

## 14. Struktur folder

```
rumah-peduli/
├── .github/workflows/deploy.yml     # Build & deploy otomatis ke GitHub Pages
├── public/
│   ├── 404.html                     # Mengalihkan URL tanpa "#" ke HashRouter
│   ├── .nojekyll
│   └── favicon.svg
├── src/
│   ├── components/                  # Komponen UI (Navbar, ProgramCard, Modal, dll.)
│   │   └── admin/                   # Komponen khusus dashboard
│   ├── config/site.js               # Identitas & kontak yayasan (UBAH INI)
│   ├── context/                     # AuthContext, ToastContext
│   ├── hooks/                       # useAsync, useForm, useDocumentTitle
│   ├── layouts/                     # PublicLayout, AdminLayout
│   ├── lib/                         # Klien Supabase, format rupiah/tanggal, konstanta
│   ├── pages/                       # Halaman publik
│   │   └── admin/                   # Halaman dashboard admin
│   ├── services/                    # Semua query ke Supabase
│   ├── styles/index.css             # Tailwind + komponen dasar
│   ├── App.jsx                      # Daftar rute (HashRouter)
│   └── main.jsx
├── supabase/
│   ├── migrations/20261215000000_init.sql   # Skema, RLS, fungsi, storage
│   ├── seed.sql                     # Data contoh (opsional)
│   ├── functions/                   # Edge Functions Midtrans (opsional)
│   └── config.toml
├── .env.example
├── index.html
├── vite.config.js
├── tailwind.config.js
├── eslint.config.js
└── package.json
```
