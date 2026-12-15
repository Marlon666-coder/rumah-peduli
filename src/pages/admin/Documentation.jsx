import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import Field from '@/components/Field'
import Modal, { ConfirmDialog } from '@/components/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useForm } from '@/hooks/useForm'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminListDocs, createDoc, deleteDoc, updateDoc } from '@/services/documentation'
import { adminProgramOptions } from '@/services/programs'
import { validateFile } from '@/services/storage'
import { formatDate, todayISO } from '@/lib/format'

function DocForm({ doc, programs, onClose, onSaved }) {
  const toast = useToast()
  const { values, set, errors, setErrors } = useForm(
    doc
      ? { title: doc.title, caption: doc.caption || '', program_id: doc.program_id || '', taken_at: doc.taken_at || '', is_published: doc.is_published }
      : { title: '', caption: '', program_id: '', taken_at: todayISO(), is_published: true },
  )
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(doc?.image_url || '')
  const [busy, setBusy] = useState(false)

  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview) }, [preview])

  const pick = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      validateFile(f, { types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], maxMB: 10 })
      setFile(f)
      setPreview(URL.createObjectURL(f))
      setErrors((er) => ({ ...er, file: undefined }))
    } catch (err) {
      setErrors((er) => ({ ...er, file: err.message }))
      e.target.value = ''
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (values.title.trim().length < 2) errs.title = 'Isi judul foto.'
    if (!doc && !file) errs.file = 'Pilih foto.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      if (doc) await updateDoc(doc.id, values)
      else await createDoc(values, file)
      toast.success('Dokumentasi disimpan.')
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
      title={doc ? 'Ubah dokumentasi' : 'Unggah dokumentasi'}
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className="btn-dark" type="submit" form="doc-form" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        </>
      }
    >
      <form id="doc-form" onSubmit={submit} className="space-y-4" noValidate>
        {!doc && (
          <Field label="Foto" error={errors.file} hint="JPG, PNG, WEBP, atau GIF, maksimal 10 MB." required>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-nila-800 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white" />
          </Field>
        )}
        {preview && <img src={preview} alt="" className="max-h-56 rounded-lg border border-nila-100" />}
        <Field label="Judul" error={errors.title} required><input className="input" value={values.title} onChange={set('title')} maxLength={160} /></Field>
        <Field label="Keterangan"><textarea className="input min-h-[64px]" value={values.caption} onChange={set('caption')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Program">
            <select className="input" value={values.program_id} onChange={set('program_id')}>
              <option value="">Kegiatan umum</option>
              {programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </Field>
          <Field label="Tanggal kegiatan"><input className="input" type="date" value={values.taken_at} onChange={set('taken_at')} /></Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={values.is_published} onChange={set('is_published')} className="h-4 w-4 rounded" /> Tampilkan di website
        </label>
        <p className="text-xs text-slate-500">Pastikan sudah ada izin dari wali sebelum mengunggah foto anak penerima manfaat.</p>
      </form>
    </Modal>
  )
}

export default function Documentation() {
  useDocumentTitle('Dokumentasi')
  const toast = useToast()
  const state = useAsync(adminListDocs, [])
  const programs = useAsync(adminProgramOptions, [])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteDoc(deleting)
      toast.success('Foto dihapus.')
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
        title="Dokumentasi"
        description="Foto kegiatan dan penyaluran yang tampil di halaman Dokumentasi dan halaman program."
        actions={<button className="btn-dark" onClick={() => setEditing('new')}><Plus className="h-4 w-4" aria-hidden /> Unggah foto</button>}
      />
      {state.loading ? (
        <LoadingState />
      ) : state.error ? (
        <ErrorState error={state.error} onRetry={state.reload} />
      ) : state.data.length === 0 ? (
        <EmptyState title="Belum ada foto" action={<button className="btn-dark" onClick={() => setEditing('new')}>Unggah foto pertama</button>} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {state.data.map((d) => (
            <li key={d.id} className="panel overflow-hidden">
              <img src={d.image_url} alt={d.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="p-3">
                <p className="truncate text-sm font-semibold text-nila-900">{d.title}</p>
                <p className="text-xs text-slate-500">{d.taken_at ? formatDate(d.taken_at) : '-'}{!d.is_published && ', disembunyikan'}</p>
                <div className="mt-2 flex gap-1">
                  <button className="btn-outline btn-sm" onClick={() => setEditing(d)}>Ubah</button>
                  <button className="btn-ghost btn-sm text-red-700" onClick={() => setDeleting(d)}>Hapus</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <DocForm doc={editing === 'new' ? null : editing} programs={programs.data || []} onClose={() => setEditing(null)} onSaved={state.reload} />}
      <ConfirmDialog open={Boolean(deleting)} title="Hapus foto?" message="Foto akan dihapus dari website dan penyimpanan." onClose={() => setDeleting(null)} onConfirm={remove} busy={busy} />
    </>
  )
}
