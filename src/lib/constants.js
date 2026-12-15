export const PROGRAM_CATEGORIES = {
  santunan: 'Santunan',
  pendidikan: 'Pendidikan',
  kesehatan: 'Kesehatan',
  pangan: 'Pangan',
  tempat_tinggal: 'Tempat tinggal',
  darurat: 'Darurat',
  lainnya: 'Lainnya',
}

export const PROGRAM_STATUS = {
  draft: 'Draf',
  active: 'Aktif',
  completed: 'Selesai',
}

export const DONATION_STATUS = {
  pending: 'Menunggu verifikasi',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
}

export const PAYMENT_METHODS = {
  manual_transfer: 'Transfer bank',
  midtrans: 'Pembayaran online (Midtrans)',
}

export const BENEFICIARY_CATEGORIES = {
  yatim: 'Yatim',
  piatu: 'Piatu',
  yatim_piatu: 'Yatim piatu',
  dhuafa: 'Dhuafa',
  lansia: 'Lansia',
  disabilitas: 'Disabilitas',
  lainnya: 'Lainnya',
}

export const BENEFICIARY_STATUS = {
  active: 'Aktif',
  inactive: 'Tidak aktif',
  graduated: 'Lulus / mandiri',
}

export const FINANCE_TYPES = {
  income: 'Pemasukan lain',
  operational: 'Biaya operasional',
  distribution: 'Penyaluran',
}

export const POST_CATEGORIES = {
  berita: 'Berita',
  artikel: 'Artikel',
}

export const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export const DONATION_PRESETS = [50000, 100000, 250000, 500000, 1000000]

export const MIN_DONATION = 10000

export const MIDTRANS_ENABLED = import.meta.env.VITE_MIDTRANS_ENABLED === 'true'
