import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Star } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import MediaUpload from '@/components/admin/MediaUpload'
import Field from '@/components/Field'
import Modal, { ConfirmDialog } from '@/components/Modal'
import ProgressBar from '@/components/ProgressBar'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useForm } from '@/hooks/useForm'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminListPrograms, deleteProgram, saveProgram } from '@/services/programs'
import { mediaPathFromUrl, removeMedia } from '@/services/storage'
import { formatRupiah, parseAmount, slugify } from '@/lib/format'
import { PROGRAM_CATEGORIES, PROGRAM_STATUS } from '@/lib/constants'

const EMPTY = {
  title: '', slug: '', category: 'santunan', summary: '', description: '', cover_url: '',
  target_amount: '', status: 'draft', is_featured: false, start_date: '', end_date: '',
}

function ProgramForm({ program, onClose, onSaved }) {
  const toast = useToast()
  const { values, set, setValues, errors, setErrors } = useForm(
    program
      ? { ...EMPTY, ...program, target_amount: program.target_amount ? Number(program.target_amount).toLocaleString('id-ID') : '', start_date: program.start_date || '', end_date: program.end_date || '', cover_url: program.cover_url || '' }
      : EMPTY,
  )
  const [slugTouched, setSlugTouched] = useState(Boolean(program))
  const [busy, setBusy] = useState(false)

  const onTitle = (e) => {
    const title = e.target.value
    setValues((v) => ({ ...v, title, slug: slugTouched ? v.slug : slugify(title) }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (values.title.trim().length < 3) errs.title = 'Judul minimal 3 karakter.'
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(values.slug)) errs.slug = 'Gunakan huruf kecil, angka, dan tanda hubung.'
    if (values.summary.length > 300) errs.summary = 'Ringkasan maksimal 300 karakter.'
    if (values.end_date && values.start_date && values.end_date < values.start_date) errs.end_date = 'Tanggal selesai harus setelah tanggal mulai.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await saveProgram({ ...values, target_amount: parseAmount(values.target_amount) }, program?.id)
      if (program?.cover_url && program.cover_url !== values.cover_url) {
        await removeMedia(mediaPathFromUrl(program.cover_url)).catch(() => {})
      }
      toast.success(program ? 'Program diperbarui.' : 'Program dibuat.')
      onSaved()
      onClose()
    } catch (err) {
      toast.error(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={program ? 'Ubah program' : 'Program baru'}
      size="lg"
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className="btn-dark" form="program-form" type="submit" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan program'}</button>
        </>
      }
    >
      <form id="program-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Judul program" error={errors.title} required>
          <input className="input" value={values.title} onChange={onTitle} maxLength={160} />
        </Field>
        <Field label="Slug (alamat halaman)" error={errors.slug} hint={`Alamat: #/program/${values.slug || '…'}`} required>
          <input className="input" value={values.slug} onChange={(e) => { setSlugTouched(true); set('slug')({ target: { value: slugify(e.target.value) } }) }} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Kategori">
            <select className="input" value={values.category} onChange={set('category')}>
              {Object.entries(PROGRAM_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Status" hint="Hanya program aktif yang menerima donasi.">
            <select className="input" value={values.status} onChange={set('status')}>
              {Object.entries(PROGRAM_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Target dana (Rp)" hint="Kosongkan bila tanpa target.">
            <input className="input tabular" inputMode="numeric" value={values.target_amount} onChange={(e) => set('target_amount')(parseAmount(e.target.value) ? parseAmount(e.target.value).toLocaleString('id-ID') : '')} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tanggal mulai"><input className="input" type="date" value={values.start_date} onChange={set('start_date')} /></Field>
          <Field label="Tanggal selesai" error={errors.end_date}><input className="input" type="date" value={values.end_date} onChange={set('end_date')} /></Field>
        </div>
        <Field label="Ringkasan" error={errors.summary} hint={`${values.summary.length}/300. Tampil di kartu program.`}>
          <textarea className="input min-h-[72px]" value={values.summary} onChange={set('summary')} maxLength={300} />
        </Field>
        <Field label="Deskripsi lengkap" hint="Mendukung Markdown: ## Judul, - daftar, **tebal**, [tautan](https://...)">
          <textarea className="input min-h-[200px] font-mono text-[13px]" value={values.description} onChange={set('description')} />
        </Field>
        <MediaUpload label="Foto sampul" folder="program" value={values.cover_url} onChange={({ url }) => setValues((v) => ({ ...v, cover_url: url }))} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={values.is_featured} onChange={set('is_featured')} className="h-4 w-4 rounded" />
          Tampilkan sebagai program utama di beranda
        </label>
      </form>
    </Modal>
  )
}

export default function Programs() {
  useDocumentTitle('Program')
  const toast = useToast()
  const state = useAsync(adminListPrograms, [])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteProgram(deleting.id)
      await removeMedia(mediaPathFromUrl(deleting.cover_url)).catch(() => {})
      toast.success('Program dihapus.')
      setDeleting(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Program"
        description="Total terkumpul dihitung otomatis dari donasi terverifikasi dan tidak bisa diubah manual."
        actions={<button className="btn-dark" onClick={() => setEditing('new')}><Plus className="h-4 w-4" aria-hidden /> Program baru</button>}
      />
      {state.loading ? (
        <LoadingState />
      ) : state.error ? (
        <ErrorState error={state.error} onRetry={state.reload} />
      ) : state.data.length === 0 ? (
        <EmptyState title="Belum ada program" action={<button className="btn-dark" onClick={() => setEditing('new')}>Buat program pertama</button>}>
          Program aktif akan tampil di website dan bisa menerima donasi.
        </EmptyState>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr><th>Program</th><th>Status</th><th className="min-w-[12rem]">Terkumpul</th><th>Donatur</th><th><span className="sr-only">Aksi</span></th></tr>
            </thead>
            <tbody>
              {state.data.map((p) => (
                <tr key={p.id}>
                  <td>
                    <p className="flex items-center gap-1.5 font-semibold text-nila-900">
                      {p.is_featured && <Star className="h-3.5 w-3.5 fill-kunyit-500 text-kunyit-500" aria-label="Program utama" />}
                      {p.title}
                    </p>
                    <p className="text-xs text-slate-500">{PROGRAM_CATEGORIES[p.category]}</p>
                  </td>
                  <td><StatusBadge status={p.status}>{PROGRAM_STATUS[p.status]}</StatusBadge></td>
                  <td>
                    <p className="tabular text-sm font-semibold">{formatRupiah(p.collected_amount)}</p>
                    <p className="text-xs text-slate-500">{p.target_amount > 0 ? `dari ${formatRupiah(p.target_amount)}` : 'tanpa target'}</p>
                    {p.target_amount > 0 && <div className="mt-1.5"><ProgressBar collected={p.collected_amount} target={p.target_amount} size="sm" /></div>}
                  </td>
                  <td className="tabular">{p.donor_count}</td>
                  <td className="whitespace-nowrap text-right">
                    {p.status !== 'draft' && <Link to={`/program/${p.slug}`} target="_blank" className="btn-ghost btn-sm">Lihat</Link>}
                    <button className="btn-outline btn-sm" onClick={() => setEditing(p)}>Ubah</button>
                    <button className="btn-ghost btn-sm text-red-700" onClick={() => setDeleting(p)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && <ProgramForm program={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={state.reload} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus program?"
        message={`"${deleting?.title}" akan dihapus. Donasi yang sudah tercatat tetap tersimpan tetapi tidak lagi terhubung ke program. Bila program sudah berjalan, sebaiknya ubah status menjadi Selesai.`}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        busy={busy}
      />
    </>
  )
}
