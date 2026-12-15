/**
 * Identitas yayasan. Ubah isi file ini sesuai data resmi lembaga Anda.
 * Data di sini bersifat statis (tidak perlu database).
 */
export const site = {
  name: 'Rumah Peduli',
  legalName: 'Yayasan Rumah Peduli',
  tagline: 'Rumah bagi anak yatim dan dhuafa untuk tumbuh dengan layak.',
  description:
    'Yayasan Rumah Peduli menyalurkan santunan untuk anak yatim, keluarga dhuafa, dan lansia. Setiap donasi diverifikasi pengurus dan laporan penggunaannya terbuka untuk publik.',

  // GANTI dengan kontak resmi yayasan.
  contact: {
    address: 'Alamat sekretariat yayasan (ubah di src/config/site.js)',
    phone: '',
    whatsapp: '', // format internasional tanpa "+", contoh: 6281234567890
    email: '',
  },

  // GANTI dengan nomor legalitas resmi, atau kosongkan bila belum ada.
  legal: {
    deed: '', // contoh: Akta Notaris No. ...
    skKemenkumham: '', // contoh: AHU-....AH.01.04.Tahun ....
  },

  social: {
    instagram: '',
    facebook: '',
    youtube: '',
  },

  about: {
    vision: 'Setiap anak yatim dan dhuafa di sekitar kita dapat bersekolah, cukup gizi, dan tumbuh dengan percaya diri.',
    missions: [
      'Menyalurkan santunan rutin yang tepat sasaran dan terdata.',
      'Mendampingi pendidikan anak binaan hingga mandiri.',
      'Membantu lansia dan keluarga prasejahtera memenuhi kebutuhan pokok.',
      'Melaporkan setiap rupiah donasi secara terbuka kepada publik.',
    ],
  },
}
