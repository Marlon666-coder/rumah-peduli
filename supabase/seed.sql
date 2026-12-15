-- =====================================================================
-- DATA CONTOH (OPSIONAL)
-- Jalankan setelah migration bila ingin website langsung memiliki isi.
-- Semua isi di bawah adalah contoh. Ubah atau hapus lewat dashboard admin
-- sebelum website diumumkan ke publik.
--
-- Rekening bank TIDAK diisi di sini. Tambahkan rekening asli yayasan
-- melalui Dashboard Admin > Rekening Bank.
-- =====================================================================

insert into public.programs (slug, title, category, summary, description, target_amount, status, is_featured, start_date)
values
(
  'santunan-bulanan-anak-yatim',
  'Santunan bulanan anak yatim',
  'santunan',
  'Bantuan rutin setiap bulan untuk kebutuhan sekolah dan gizi anak yatim binaan.',
  E'_Konten contoh — ubah melalui Dashboard Admin > Program._\n\nSetiap bulan yayasan menyalurkan santunan kepada anak yatim binaan untuk membantu biaya sekolah, makan bergizi, dan kebutuhan harian.\n\n## Penggunaan dana\n\n- Uang saku dan biaya sekolah\n- Paket gizi bulanan\n- Pendampingan belajar setiap pekan\n\nLaporan penyaluran dipublikasikan setiap bulan di halaman Laporan Keuangan.',
  60000000, 'active', true, current_date
),
(
  'beasiswa-sekolah-anak-dhuafa',
  'Beasiswa sekolah anak dhuafa',
  'pendidikan',
  'Seragam, buku, dan biaya sekolah untuk anak dari keluarga prasejahtera.',
  E'_Konten contoh — ubah melalui Dashboard Admin > Program._\n\nProgram ini membantu anak dari keluarga prasejahtera agar tetap bersekolah. Dana digunakan untuk seragam, buku, dan biaya sekolah yang belum ditanggung pemerintah.',
  40000000, 'active', false, current_date
),
(
  'paket-sembako-lansia',
  'Paket sembako untuk lansia',
  'pangan',
  'Paket bahan pokok bulanan untuk lansia yang hidup sendiri.',
  E'_Konten contoh — ubah melalui Dashboard Admin > Program._\n\nSetiap paket berisi beras, minyak, gula, telur, dan kebutuhan pokok lainnya untuk satu bulan.',
  25000000, 'active', false, current_date
)
on conflict (slug) do nothing;

insert into public.posts (slug, title, category, excerpt, content, status, published_at)
values
(
  'selamat-datang-di-website-rumah-peduli',
  'Website Rumah Peduli resmi diluncurkan',
  'berita',
  'Kini donasi, laporan penyaluran, dan kabar kegiatan yayasan dapat diakses kapan saja.',
  E'_Konten contoh — ubah melalui Dashboard Admin > Berita & Artikel._\n\nMulai hari ini, donatur dapat berdonasi, mengunggah bukti transfer, dan memantau status donasinya langsung dari website.\n\nSetiap donasi diverifikasi oleh pengurus sebelum dihitung ke dalam total program, dan laporan keuangan bulanan dapat dibaca oleh siapa saja.',
  'published', now()
),
(
  'cara-memastikan-donasi-anda-tercatat',
  'Cara memastikan donasi Anda tercatat',
  'artikel',
  'Transfer sesuai nominal beserta kode unik, lalu unggah bukti transfer.',
  E'_Konten contoh — ubah melalui Dashboard Admin > Berita & Artikel._\n\n1. Isi formulir donasi dan catat kode referensi.\n2. Transfer tepat sesuai nominal yang tertera, termasuk tiga digit kode unik.\n3. Unggah bukti transfer di halaman status donasi.\n4. Pengurus mencocokkan mutasi rekening dan memverifikasi donasi Anda.',
  'published', now()
)
on conflict (slug) do nothing;
