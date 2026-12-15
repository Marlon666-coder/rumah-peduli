/**
 * ISI WEBSITE
 * ==========================================================================
 * Semua teks, angka, dan foto di website diambil dari file ini.
 * Ubah isinya, simpan, lalu push ke GitHub. Website akan diperbarui otomatis.
 *
 * PENTING: angka dan cerita di bawah ini masih CONTOH. Ganti dengan data asli
 * yayasan sebelum website dibagikan ke publik.
 *
 * Foto: simpan file di folder `public/images/`, lalu tulis nama filenya,
 * misalnya  image: 'images/santunan-desember.jpg'.
 * Biarkan `null` bila belum ada foto (akan tampil motif kawung).
 * ==========================================================================
 */

// Ringkasan angka di beranda
export const stats = {
  collected: 58250000, // total dana terkumpul (Rp)
  distributed: 41500000, // total dana tersalurkan (Rp)
  beneficiaries: 64, // jumlah penerima manfaat aktif
  donors: 238, // jumlah donatur
  updatedAt: '2026-12-15', // tanggal angka terakhir diperbarui
}

// Rekening donasi
export const bankAccounts = [
  { bank: 'Bank Syariah Indonesia', number: '0000000000', holder: 'Yayasan Rumah Peduli' },
  { bank: 'Bank Rakyat Indonesia', number: '0000-00-000000-00-0', holder: 'Yayasan Rumah Peduli' },
]

// Program santunan
// status: 'active' (berjalan) atau 'completed' (selesai)
// category: santunan, pendidikan, kesehatan, pangan, tempat_tinggal, darurat, lainnya
export const programs = [
  {
    slug: 'santunan-bulanan-anak-yatim',
    title: 'Santunan bulanan anak yatim',
    category: 'santunan',
    status: 'active',
    featured: true,
    image: null,
    summary: 'Bantuan rutin setiap bulan untuk kebutuhan sekolah dan gizi anak yatim binaan.',
    target: 60000000,
    collected: 23450000,
    donors: 87,
    endDate: '2027-03-31',
    description: [
      'Setiap bulan yayasan menyalurkan santunan kepada anak yatim binaan untuk membantu biaya sekolah, makan bergizi, dan kebutuhan harian.',
      'Santunan diberikan langsung kepada wali anak dan dicatat dalam laporan keuangan bulanan.',
    ],
    uses: ['Uang saku dan biaya sekolah', 'Paket gizi bulanan', 'Pendampingan belajar setiap pekan'],
  },
  {
    slug: 'beasiswa-sekolah-anak-dhuafa',
    title: 'Beasiswa sekolah anak dhuafa',
    category: 'pendidikan',
    status: 'active',
    featured: false,
    image: null,
    summary: 'Seragam, buku, dan biaya sekolah untuk anak dari keluarga prasejahtera.',
    target: 40000000,
    collected: 9800000,
    donors: 31,
    endDate: '2027-06-30',
    description: [
      'Program ini membantu anak dari keluarga prasejahtera agar tetap bersekolah.',
      'Dana digunakan untuk seragam, buku, dan biaya sekolah yang belum ditanggung pemerintah.',
    ],
    uses: ['Seragam dan sepatu sekolah', 'Buku dan alat tulis', 'Biaya kegiatan sekolah'],
  },
  {
    slug: 'paket-sembako-lansia',
    title: 'Paket sembako untuk lansia',
    category: 'pangan',
    status: 'active',
    featured: false,
    image: null,
    summary: 'Paket bahan pokok bulanan untuk lansia yang hidup sendiri.',
    target: 25000000,
    collected: 17200000,
    donors: 64,
    endDate: null,
    description: [
      'Setiap paket berisi beras, minyak, gula, telur, dan kebutuhan pokok lain untuk satu bulan.',
      'Paket diantar langsung oleh relawan ke rumah lansia penerima.',
    ],
    uses: ['Beras 10 kg', 'Minyak goreng, gula, dan telur', 'Biaya antar oleh relawan'],
  },
  {
    slug: 'renovasi-rumah-belajar',
    title: 'Renovasi rumah belajar',
    category: 'tempat_tinggal',
    status: 'completed',
    featured: false,
    image: null,
    summary: 'Perbaikan atap dan lantai rumah belajar tempat anak binaan mengaji dan belajar bersama.',
    target: 15000000,
    collected: 15000000,
    donors: 56,
    endDate: '2026-08-31',
    description: [
      'Rumah belajar yayasan sudah selesai direnovasi dan kembali digunakan setiap sore untuk mengaji dan belajar bersama.',
    ],
    uses: ['Perbaikan atap', 'Lantai keramik', 'Rak buku dan meja belajar'],
  },
]

// Laporan keuangan per tahun (Rp per bulan, Januari sampai Desember)
export const finance = {
  2026: {
    income: [0, 0, 0, 0, 0, 0, 2000000, 4000000, 1200000, 4100000, 6800000, 5400000],
    distribution: [0, 0, 0, 0, 0, 0, 1500000, 2000000, 2000000, 3000000, 4500000, 2500000],
    operational: [0, 0, 0, 0, 0, 0, 150000, 150000, 150000, 150000, 150000, 150000],
  },
}

// Dokumen laporan resmi (opsional). Simpan PDF di public/files/
export const reports = [
  // { title: 'Laporan keuangan semester II', period: 'Juli–Desember 2026', file: 'files/laporan-2026-s2.pdf' },
]

// Kabar & artikel
// category: 'berita' atau 'artikel'
export const posts = [
  {
    slug: 'santunan-akhir-tahun-2026',
    title: 'Santunan akhir tahun untuk 64 anak binaan',
    category: 'berita',
    date: '2026-12-10',
    image: null,
    excerpt: 'Relawan dan donatur berkumpul menyalurkan santunan serta perlengkapan sekolah semester baru.',
    body: [
      'Menjelang akhir tahun, yayasan menyalurkan santunan kepada 64 anak binaan beserta paket perlengkapan sekolah untuk semester baru.',
      'Kegiatan berlangsung di rumah belajar yayasan dan dihadiri wali anak, relawan, serta beberapa donatur.',
      'Terima kasih kepada semua donatur yang telah mempercayakan titipannya kepada kami.',
    ],
  },
  {
    slug: 'rumah-belajar-kembali-dibuka',
    title: 'Rumah belajar kembali dibuka setelah renovasi',
    category: 'berita',
    date: '2026-09-05',
    image: null,
    excerpt: 'Atap dan lantai baru membuat anak-anak kembali nyaman belajar setiap sore.',
    body: [
      'Renovasi rumah belajar selesai tepat waktu berkat dukungan 56 donatur.',
      'Mulai pekan ini kegiatan mengaji dan belajar bersama kembali berjalan setiap sore.',
    ],
  },
  {
    slug: 'cara-berdonasi-yang-tercatat',
    title: 'Cara berdonasi agar tercatat dengan rapi',
    category: 'artikel',
    date: '2026-08-20',
    image: null,
    excerpt: 'Transfer ke rekening yayasan, lalu kirim bukti transfer lewat WhatsApp.',
    body: [
      'Transfer ke salah satu rekening resmi atas nama yayasan.',
      'Kirim bukti transfer melalui WhatsApp pengurus beserta nama dan program yang ingin dibantu.',
      'Donasi Anda akan dicatat dan masuk ke laporan keuangan bulan berjalan.',
    ],
  },
]

// Foto dokumentasi kegiatan
export const gallery = [
  { title: 'Santunan akhir tahun', date: '2026-12-10', image: null, caption: 'Penyaluran santunan kepada anak binaan.' },
  { title: 'Belajar bersama', date: '2026-11-14', image: null, caption: 'Kegiatan belajar sore di rumah belajar.' },
  { title: 'Antar sembako lansia', date: '2026-11-02', image: null, caption: 'Relawan mengantar paket sembako.' },
  { title: 'Rumah belajar baru', date: '2026-09-05', image: null, caption: 'Rumah belajar setelah renovasi.' },
  { title: 'Pembagian seragam', date: '2026-07-15', image: null, caption: 'Seragam baru untuk tahun ajaran baru.' },
  { title: 'Mengaji sore', date: '2026-07-01', image: null, caption: 'Kegiatan mengaji rutin anak binaan.' },
]
