const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatRupiah(value) {
  const n = Number(value) || 0
  return rupiahFormatter.format(n).replace(/\s/g, '')
}

/** Format ringkas: Rp1,2 jt / Rp3,4 M */
export function formatRupiahShort(value) {
  const n = Number(value) || 0
  if (n >= 1_000_000_000) return `Rp${(n / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} M`
  if (n >= 1_000_000) return `Rp${(n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  return formatRupiah(n)
}

export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString('id-ID')
}

export function formatDate(value, opts = {}) {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
    ...opts,
  })
}

export function formatDateTime(value) {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  })
}

export function percent(collected, target) {
  const c = Number(collected) || 0
  const t = Number(target) || 0
  if (t <= 0) return 0
  return Math.min(100, Math.round((c / t) * 100))
}

export function slugify(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

/** Ambil angka dari input teks "100.000" -> 100000 */
export function parseAmount(text) {
  const digits = String(text ?? '').replace(/\D/g, '')
  return digits ? Number(digits) : 0
}

export function todayISO() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function daysLeft(endDate) {
  if (!endDate) return null
  const end = new Date(`${endDate}T23:59:59`)
  const diff = Math.ceil((end.getTime() - Date.now()) / 86400000)
  return diff
}
