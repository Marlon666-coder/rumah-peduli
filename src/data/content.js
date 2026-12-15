/**
 * ISI WEBSITE
 * ==========================================================================
 * Semua teks, angka, dan foto di website diambil dari file ini.
 * Ubah isinya, simpan, lalu push ke GitHub. Website akan diperbarui otomatis.
 *
 * PENTING: angka dan cerita di bawah ini masih CONTOH. Ganti dengan data asli
 * yayasan sebelum website dibagikan ke publik.
 *
 * Gambar:
 * - `illustration`: nama ilustrasi di src/assets/illustrations/ (tanpa .svg),
 *   misalnya 'wali-siti', 'lansia-ijah', 'alumni-rani', 'relawan-arif'.
 * - `tone`: warna latar ilustrasi: 'kunyit', 'jambu', 'daun', 'nila', 'langit'.
 * - `image`: foto asli. Simpan di `public/images/`, lalu tulis misalnya
 *   image: 'images/santunan-desember.jpg'. Bila diisi, foto dipakai
 *   menggantikan ilustrasi.
 * ==========================================================================
 */

// Ringkasan angka di beranda
export const stats = {
  collected: 58250000, // total dana terkumpul (Rp)
  distributed: 41500000, // total dana tersalurkan (Rp)
  beneficiaries: 64, // jumlah penerima manfaat aktif
  donors: 238, // jumlah donatur
  programsDone: 12, // jumlah program yang sudah selesai disalurkan
  updatedAt: '2026-12-15', // tanggal angka terakhir diperbarui
}

// Kalimat utama di bagian paling atas beranda
export const hero = {
  title: 'Titip kebaikan, sampai langsung ke tangan yang membutuhkan.',
  subtitle:
    'Rumah Peduli menyalurkan santunan rutin, beasiswa, dan bahan pokok untuk anak yatim, keluarga dhuafa, dan lansia. Setiap rupiah dicatat dan dilaporkan setiap bulan.',
}

// Empat alasan berdonasi (beranda). `figure` adalah angka besar di kartu.
export const pillars = [
  {
    figure: '100%',
    title: 'Langsung',
    text: 'Donasi program disalurkan utuh ke penerima. Biaya operasional dicatat terpisah di laporan.',
    illustration: 'wali-siti',
    tone: 'kunyit',
  },
  {
    figure: '12×',
    title: 'Terbuka',
    text: 'Laporan pemasukan dan penyaluran diterbitkan setiap bulan, bisa dibaca siapa saja.',
    illustration: 'pengurus-hasan',
    tone: 'langit',
  },
  {
    figure: '64',
    title: 'Terdata',
    text: 'Setiap penerima didampingi relawan dan dikunjungi langsung sebelum menerima santunan.',
    illustration: 'relawan-arif',
    tone: 'daun',
  },
  {
    figure: '7 thn',
    title: 'Berkelanjutan',
    text: 'Kami mendampingi anak binaan sampai lulus sekolah dan mampu mandiri.',
    illustration: 'alumni-rani',
    tone: 'jambu',
  },
]

// Cerita penerima manfaat. Gunakan **teks** untuk menebalkan bagian kutipan.
// Minta izin sebelum menampilkan nama dan cerita asli.
export const stories = [
  {
    name: 'Ibu Siti',
    role: 'Wali tiga anak yatim',
    place: 'Bekasi',
    illustration: 'wali-siti',
    tone: 'kunyit',
    headline: 'Anak-anak tidak perlu berhenti sekolah.',
    quote: 'Sejak suami meninggal, saya bingung biaya sekolah. Santunan **Rp300.000 per bulan** saya pakai untuk ongkos dan buku. **Ketiganya masih sekolah** sampai sekarang.',
  },
  {
    name: 'Mbah Ijah',
    role: 'Penerima paket sembako',
    place: 'Bogor',
    illustration: 'lansia-ijah',
    tone: 'jambu',
    headline: 'Tidak lagi menunggu belas kasihan tetangga.',
    quote: 'Paket beras dan minyak datang **setiap awal bulan**. Relawannya juga mampir mengobrol. Saya jadi **merasa diingat**.',
  },
  {
    name: 'Rani',
    role: 'Alumni beasiswa 2019',
    place: 'Depok',
    illustration: 'alumni-rani',
    tone: 'langit',
    headline: 'Dari penerima, sekarang ikut menjadi relawan.',
    quote: 'Beasiswa membantu saya lulus SMK. Sekarang saya bekerja dan **menyisihkan gaji tiap bulan** untuk adik-adik di rumah belajar.',
  },
  {
    name: 'Pak Darto',
    role: 'Kakek pengasuh dua cucu',
    place: 'Tangerang',
    illustration: 'lansia-darto',
    tone: 'daun',
    headline: 'Cucu saya bisa makan bergizi.',
    quote: 'Paket gizi bulanan berisi telur, susu, dan sayur. **Berat badan cucu saya naik** setelah tiga bulan.',
  },
  {
    name: 'Arif',
    role: 'Relawan pendamping',
    place: 'Jakarta Timur',
    illustration: 'relawan-arif',
    tone: 'nila',
    headline: 'Kami datang ke rumah, bukan hanya mengirim uang.',
    quote: 'Setiap keluarga kami kunjungi **sebulan sekali**. Kami mencatat kebutuhannya, lalu melaporkannya ke pengurus.',
  },
]

// Pertanyaan yang sering diajukan
export const faq = [
  {
    q: 'Bagaimana saya tahu donasi saya sampai?',
    a: 'Kirim bukti transfer lewat WhatsApp, pengurus akan mencatat donasi Anda. Setiap bulan kami menerbitkan laporan pemasukan dan penyaluran di halaman Laporan Keuangan.',
  },
  {
    q: 'Apakah bisa berdonasi rutin setiap bulan?',
    a: 'Bisa. Pilih "Rutin bulanan" saat berdonasi, lalu transfer setiap bulan ke rekening yayasan. Pengurus akan mengingatkan Anda lewat WhatsApp bila Anda berkenan.',
  },
  {
    q: 'Siapa saja yang menerima bantuan?',
    a: 'Anak yatim dan dhuafa usia sekolah, wali yang mengasuh mereka, serta lansia yang hidup sendiri di sekitar sekretariat yayasan. Setiap penerima dikunjungi relawan sebelum didaftarkan.',
  },
  {
    q: 'Bolehkah saya berdonasi barang?',
    a: 'Boleh, terutama perlengkapan sekolah dan bahan pokok. Hubungi pengurus lewat WhatsApp untuk mengatur waktu pengantaran.',
  },
]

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
    illustration: 'wali-siti',
    tone: 'kunyit',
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
    illustration: 'alumni-rani',
    tone: 'langit',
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
    illustration: 'lansia-ijah',
    tone: 'jambu',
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
    illustration: 'guru-nur',
    tone: 'daun',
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
    illustration: 'wali-siti',
    tone: 'kunyit',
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
    illustration: 'guru-nur',
    tone: 'daun',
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
    illustration: 'donatur-maya',
    tone: 'jambu',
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
  { title: 'Santunan akhir tahun', date: '2026-12-10', image: null, illustration: 'full-ibu', tone: 'kunyit', caption: 'Penyaluran santunan kepada anak binaan.' },
  { title: 'Belajar bersama', date: '2026-11-14', image: null, illustration: 'guru-nur', tone: 'langit', caption: 'Kegiatan belajar sore di rumah belajar.' },
  { title: 'Antar sembako lansia', date: '2026-11-02', image: null, illustration: 'full-relawan', tone: 'jambu', caption: 'Relawan mengantar paket sembako.' },
  { title: 'Kunjungan ke Mbah Ijah', date: '2026-10-21', image: null, illustration: 'full-nenek', tone: 'daun', caption: 'Relawan mengunjungi lansia penerima sembako.' },
  { title: 'Rumah belajar baru', date: '2026-09-05', image: null, illustration: 'pengurus-hasan', tone: 'nila', caption: 'Rumah belajar setelah renovasi.' },
  { title: 'Pembagian seragam', date: '2026-07-15', image: null, illustration: 'full-rani', tone: 'kunyit', caption: 'Seragam baru untuk tahun ajaran baru.' },
  { title: 'Silaturahmi lansia', date: '2026-07-01', image: null, illustration: 'full-kakek', tone: 'langit', caption: 'Pertemuan bulanan bersama lansia binaan.' },
  { title: 'Rapat relawan', date: '2026-06-20', image: null, illustration: 'relawan-arif', tone: 'jambu', caption: 'Evaluasi penyaluran bersama relawan.' },
]
