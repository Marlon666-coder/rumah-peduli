# Yayasan Rumah Peduli

Website profil yayasan sosial: program santunan, cara berdonasi, laporan keuangan, kabar kegiatan, dan foto dokumentasi.

Website ini **statis**: tanpa database, tanpa login, tanpa server. Semua isi diambil dari file di dalam project, lalu ditampilkan lewat GitHub Pages.

Alamat website: `https://USERNAME.github.io/rumah-peduli/`

---

## Halaman

| Alamat | Isi |
| --- | --- |
| `#/` | Beranda: program utama, angka ringkasan, program berjalan, cara berdonasi, kabar terbaru |
| `#/program` | Daftar program, filter kategori dan status |
| `#/program/:slug` | Detail program dan progres dana |
| `#/donasi` | Rekening donasi dan tombol konfirmasi lewat WhatsApp |
| `#/laporan` | Grafik dan tabel keuangan per bulan, dokumen PDF |
| `#/berita` | Kabar & artikel |
| `#/galeri` | Foto dokumentasi kegiatan |
| `#/tentang` | Visi, misi, kontak |

---

## Mengubah isi website

Ada dua file yang perlu diubah:

| File | Isi |
| --- | --- |
| `src/config/site.js` | Nama yayasan, tagline, alamat, **nomor WhatsApp**, email, legalitas, visi & misi |
| `src/data/content.js` | Angka ringkasan, rekening bank, program, laporan keuangan, berita, galeri |

> Semua angka, rekening, dan cerita di `content.js` masih **contoh**. Ganti dengan data asli sebelum website dibagikan.

### Ilustrasi dan foto

Gambar orang di website adalah ilustrasi gambar tangan di `src/assets/illustrations/`, dibuat dari [Open Peeps](https://www.openpeeps.com/) karya Pablo Stanley (lisensi CC0, bebas dipakai). Di `content.js`, setiap program, cerita, berita, dan item galeri punya:

- `illustration`: nama file ilustrasi tanpa `.svg`, misalnya `'wali-siti'` atau `'full-relawan'`
- `tone`: warna latar: `'kunyit'`, `'jambu'`, `'daun'`, `'nila'`, atau `'langit'`

Untuk memakai **foto asli** (disarankan untuk galeri dan berita):

1. Simpan foto di folder `public/images/`, misalnya `public/images/santunan-desember.jpg`.
2. Di `src/data/content.js`, tulis `image: 'images/santunan-desember.jpg'`. Foto otomatis menggantikan ilustrasi.

Gunakan foto berukuran wajar (di bawah 500 KB) agar website cepat dibuka. Minta izin wali sebelum menampilkan foto anak.

### Donasi

Website tidak memproses pembayaran. Pengunjung memilih nominal (sekali atau rutin bulanan) dan program, lalu diarahkan ke halaman donasi yang menampilkan rekening yayasan dan tombol WhatsApp berisi pesan konfirmasi yang sudah terisi.

### Menambah dokumen laporan PDF

Simpan file di `public/files/`, lalu tambahkan di bagian `reports` pada `content.js`:

```js
export const reports = [
  { title: 'Laporan keuangan semester II', period: 'Juli–Desember 2026', file: 'files/laporan-2026-s2.pdf' },
]
```

### Mengubah isi lewat GitHub (tanpa install apa pun)

Buka file di halaman repository GitHub, klik ikon pensil (**Edit**), ubah isinya, lalu klik **Commit changes**. Website diperbarui otomatis dalam 1–2 menit.

---

## Menjalankan di komputer (opsional)

Butuh Node.js 18.18 atau lebih baru.

```bash
npm install
npm run dev        # buka http://localhost:5173/
```

| Perintah | Fungsi |
| --- | --- |
| `npm run build` | Build production ke folder `dist/` |
| `npm run preview` | Menjalankan hasil build di `http://localhost:4173/rumah-peduli/` |
| `npm run check` | Periksa kode + build sekaligus |

---

## Deploy ke GitHub Pages

Sekali saja di awal:

1. Buka repository > **Settings > Pages**.
2. Pada **Build and deployment > Source**, pilih **GitHub Actions**.

Setelah itu, setiap push ke branch `main` menjalankan workflow `.github/workflows/deploy.yml`: install dependency, periksa kode, build, lalu publikasi ke GitHub Pages. Workflow juga bisa dijalankan manual dari tab **Actions** > **Deploy ke GitHub Pages** > **Run workflow**.

Bila nama repository bukan `rumah-peduli`, workflow otomatis menyesuaikan alamatnya. Untuk custom domain atau repo `USERNAME.github.io`, tambahkan variable `VITE_BASE_PATH` bernilai `/` di **Settings > Secrets and variables > Actions > Variables**.

### Mengatasi masalah

| Gejala | Solusi |
| --- | --- |
| Workflow gagal di "Setup GitHub Pages" (Not Found) | **Settings > Pages > Source** belum diset ke **GitHub Actions**. Atur, lalu jalankan ulang workflow. |
| Workflow gagal di "Periksa kode (lint)" atau "Build" | Ada kesalahan penulisan, biasanya di `content.js` (koma atau tanda kutip hilang). Buka log workflow untuk melihat baris yang salah. |
| Halaman putih, gambar/CSS gagal dimuat | Base path tidak sesuai nama repository. Isi variable `VITE_BASE_PATH` dengan `/nama-repo/`. |
| Foto tidak muncul | Pastikan file ada di `public/images/` dan namanya sama persis (huruf besar/kecil berpengaruh). |
| Perubahan belum muncul | Tunggu 1–2 menit, lalu muat ulang dengan Ctrl+Shift+R. |

---

## Teknologi

React 18, Vite 6, Tailwind CSS 3, React Router 7 (`HashRouter`), font Bricolage Grotesque dan Plus Jakarta Sans (disertakan lewat Fontsource, tanpa Google Fonts), GitHub Actions, GitHub Pages.

## Struktur folder

```
rumah-peduli/
├── .github/workflows/deploy.yml   # Build & deploy otomatis
├── public/
│   ├── images/                    # Foto (program, berita, galeri)
│   ├── files/                     # Dokumen PDF laporan
│   ├── 404.html                   # Mengalihkan URL tanpa "#"
│   └── favicon.svg
├── src/
│   ├── config/site.js             # Identitas & kontak yayasan  ← UBAH
│   ├── data/content.js            # Seluruh isi website          ← UBAH
│   ├── components/                # Komponen tampilan
│   ├── layouts/                   # Kerangka halaman
│   ├── pages/                     # Halaman-halaman
│   ├── lib/                       # Format rupiah/tanggal, konstanta
│   ├── styles/index.css
│   ├── App.jsx                    # Daftar halaman
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```
