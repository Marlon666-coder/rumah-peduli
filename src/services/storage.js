import { db, unwrap } from '@/lib/supabase'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

function extensionOf(file) {
  const fromName = file.name?.split('.').pop()?.toLowerCase()
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName
  const map = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'application/pdf': 'pdf' }
  return map[file.type] || 'bin'
}

function randomName(file) {
  const rand = Math.random().toString(36).slice(2, 10)
  return `${Date.now()}-${rand}.${extensionOf(file)}`
}

export function validateFile(file, { types, maxMB }) {
  if (!file) throw new Error('Pilih file terlebih dahulu.')
  if (!types.includes(file.type)) {
    throw new Error('Jenis file tidak didukung. Gunakan JPG, PNG, WEBP' + (types.includes('application/pdf') ? ', atau PDF.' : '.'))
  }
  if (file.size > maxMB * 1024 * 1024) throw new Error(`Ukuran file maksimal ${maxMB} MB.`)
}

/** Upload ke bucket publik "media" (khusus admin). */
export async function uploadMedia(file, folder, { allowPdf = false } = {}) {
  validateFile(file, { types: allowPdf ? [...IMAGE_TYPES, 'application/pdf'] : IMAGE_TYPES, maxMB: 10 })
  const client = db()
  const path = `${folder}/${randomName(file)}`
  unwrap(await client.storage.from('media').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type }))
  const { data } = client.storage.from('media').getPublicUrl(path)
  return { path, url: data.publicUrl }
}

export async function removeMedia(path) {
  if (!path) return
  unwrap(await db().storage.from('media').remove([path]))
}

/** Ambil path di bucket media dari public URL (untuk menghapus file lama). */
export function mediaPathFromUrl(url) {
  if (!url) return null
  const marker = '/storage/v1/object/public/media/'
  const i = url.indexOf(marker)
  return i >= 0 ? decodeURIComponent(url.slice(i + marker.length)) : null
}

/** Upload bukti transfer ke bucket privat "donation-proofs/<kode-referensi>/". */
export async function uploadDonationProof(referenceCode, file) {
  validateFile(file, { types: PROOF_TYPES, maxMB: 5 })
  const path = `${referenceCode}/${randomName(file)}`
  unwrap(await db().storage.from('donation-proofs').upload(path, file, { upsert: false, contentType: file.type }))
  return path
}

/** URL sementara (10 menit) untuk admin melihat bukti transfer. */
export async function getProofUrl(path) {
  const data = unwrap(await db().storage.from('donation-proofs').createSignedUrl(path, 600))
  return data.signedUrl
}
