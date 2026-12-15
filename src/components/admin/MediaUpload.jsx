import { useState } from 'react'
import { FileText, ImagePlus, Loader2, X } from 'lucide-react'
import { uploadMedia } from '@/services/storage'

/**
 * Upload gambar/PDF ke bucket publik "media" lalu kembalikan URL-nya.
 * Dipakai untuk sampul program, sampul berita, dan dokumen laporan.
 */
export default function MediaUpload({ value, onChange, folder, pdf = false, label }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const { url, path } = await uploadMedia(file, folder, { allowPdf: pdf })
      onChange({ url, path })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const isPdf = pdf && value && /\.pdf($|\?)/i.test(value)

  return (
    <div>
      {label && <p className="label">{label}</p>}
      {value ? (
        <div className="relative inline-block">
          {isPdf ? (
            <a href={value} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg border border-nila-200 px-3 py-2 text-sm text-nila-700">
              <FileText className="h-4 w-4" aria-hidden /> Lihat dokumen
            </a>
          ) : (
            <img src={value} alt="" className="h-32 w-auto max-w-full rounded-lg border border-nila-100 object-cover" />
          )}
          <button
            type="button"
            onClick={() => onChange({ url: '', path: '' })}
            className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow ring-1 ring-nila-200"
            aria-label="Hapus file"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
      <label className={`btn-outline btn-sm mt-2 cursor-pointer ${busy ? 'pointer-events-none opacity-60' : ''}`}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <ImagePlus className="h-3.5 w-3.5" aria-hidden />}
        {busy ? 'Mengunggah…' : value ? 'Ganti file' : pdf ? 'Unggah PDF / gambar' : 'Unggah gambar'}
        <input
          type="file"
          className="sr-only"
          accept={pdf ? 'application/pdf,image/jpeg,image/png,image/webp' : 'image/jpeg,image/png,image/webp,image/gif'}
          onChange={onFile}
        />
      </label>
      <p className="hint">{pdf ? 'PDF atau gambar, maksimal 10 MB.' : 'JPG, PNG, WEBP, atau GIF, maksimal 10 MB.'}</p>
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  )
}
