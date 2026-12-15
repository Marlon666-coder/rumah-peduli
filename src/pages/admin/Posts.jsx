import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import MediaUpload from '@/components/admin/MediaUpload'
import Field from '@/components/Field'
import Markdown from '@/components/Markdown'
import Modal, { ConfirmDialog } from '@/components/Modal'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useForm } from '@/hooks/useForm'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminListPosts, deletePost, savePost } from '@/services/posts'
import { mediaPathFromUrl, removeMedia } from '@/services/storage'
import { formatDate, slugify } from '@/lib/format'
import { POST_CATEGORIES } from '@/lib/constants'

function toLocalInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function PostForm({ post, onClose, onSaved }) {
  const toast = useToast()
  const { values, set, setValues, errors, setErrors } = useForm(
    post
      ? { ...post, excerpt: post.excerpt || '', cover_url: post.cover_url || '', published_at: toLocalInput(post.published_at) }
      : { title: '', slug: '', category: 'berita', excerpt: '', content: '', cover_url: '', status: 'draft', published_at: '' },
  )
  const [slugTouched, setSlugTouched] = useState(Boolean(post))
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (values.title.trim().length < 3) errs.title = 'Judul minimal 3 karakter.'
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(values.slug)) errs.slug = 'Gunakan huruf kecil, angka, dan tanda hubung.'
    if (values.excerpt.length > 300) errs.excerpt = 'Maksimal 300 karakter.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await savePost(values, post?.id)
      if (post?.cover_url && post.cover_url !== values.cover_url) await removeMedia(mediaPathFromUrl(post.cover_url)).catch(() => {})
      toast.success(values.status === 'published' ? 'Tulisan dipublikasikan.' : 'Draf disimpan.')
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
      title={post ? 'Ubah tulisan' : 'Tulisan baru'}
      size="lg"
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className="btn-dark" type="submit" form="post-form" disabled={busy}>
            {busy ? 'Menyimpan…' : values.status === 'published' ? 'Publikasikan' : 'Simpan draf'}
          </button>
        </>
      }
    >
      <form id="post-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Judul" error={errors.title} required>
          <input className="input" value={values.title} onChange={(e) => { const t = e.target.value; setValues((v) => ({ ...v, title: t, slug: slugTouched ? v.slug : slugify(t) })) }} maxLength={200} />
        </Field>
        <Field label="Slug" error={errors.slug} hint={`Alamat: #/berita/${values.slug || '…'}`} required>
          <input className="input" value={values.slug} onChange={(e) => { setSlugTouched(true); setValues((v) => ({ ...v, slug: slugify(e.target.value) })) }} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Kategori">
            <select className="input" value={values.category} onChange={set('category')}>
              {Object.entries(POST_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select className="input" value={values.status} onChange={set('status')}>
              <option value="draft">Draf</option>
              <option value="published">Dipublikasikan</option>
            </select>
          </Field>
          <Field label="Waktu terbit" hint="Kosongkan untuk terbit sekarang.">
            <input className="input" type="datetime-local" value={values.published_at} onChange={set('published_at')} disabled={values.status !== 'published'} />
          </Field>
        </div>
        <Field label="Ringkasan" error={errors.excerpt} hint={`${values.excerpt.length}/300`}>
          <textarea className="input min-h-[64px]" value={values.excerpt} onChange={set('excerpt')} maxLength={300} />
        </Field>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="post-content">Isi tulisan</label>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setPreview((p) => !p)}>{preview ? 'Kembali menulis' : 'Pratinjau'}</button>
          </div>
          {preview ? (
            <div className="min-h-[240px] rounded-lg border border-nila-100 p-4"><Markdown>{values.content}</Markdown></div>
          ) : (
            <textarea id="post-content" className="input min-h-[240px] font-mono text-[13px]" value={values.content} onChange={set('content')} />
          )}
          <p className="hint">Markdown: ## Subjudul, **tebal**, _miring_, - daftar, [tautan](https://...), ![gambar](URL)</p>
        </div>
        <MediaUpload label="Gambar sampul" folder="berita" value={values.cover_url} onChange={({ url }) => setValues((v) => ({ ...v, cover_url: url }))} />
      </form>
    </Modal>
  )
}

export default function Posts() {
  useDocumentTitle('Berita & artikel')
  const toast = useToast()
  const state = useAsync(adminListPosts, [])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deletePost(deleting.id)
      await removeMedia(mediaPathFromUrl(deleting.cover_url)).catch(() => {})
      toast.success('Tulisan dihapus.')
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
        title="Berita & artikel"
        actions={<button className="btn-dark" onClick={() => setEditing('new')}><Plus className="h-4 w-4" aria-hidden /> Tulisan baru</button>}
      />
      {state.loading ? (
        <LoadingState />
      ) : state.error ? (
        <ErrorState error={state.error} onRetry={state.reload} />
      ) : state.data.length === 0 ? (
        <EmptyState title="Belum ada tulisan" action={<button className="btn-dark" onClick={() => setEditing('new')}>Tulis kabar pertama</button>} />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Judul</th><th>Kategori</th><th>Status</th><th>Terbit</th><th><span className="sr-only">Aksi</span></th></tr></thead>
            <tbody>
              {state.data.map((p) => (
                <tr key={p.id}>
                  <td className="font-semibold text-nila-900">{p.title}</td>
                  <td>{POST_CATEGORIES[p.category]}</td>
                  <td><StatusBadge status={p.status}>{p.status === 'published' ? (new Date(p.published_at) > new Date() ? 'Terjadwal' : 'Terbit') : 'Draf'}</StatusBadge></td>
                  <td className="whitespace-nowrap">{p.published_at ? formatDate(p.published_at) : '-'}</td>
                  <td className="whitespace-nowrap text-right">
                    {p.status === 'published' && <Link to={`/berita/${p.slug}`} target="_blank" className="btn-ghost btn-sm">Lihat</Link>}
                    <button className="btn-outline btn-sm" onClick={() => setEditing(p)}>Ubah</button>
                    <button className="btn-ghost btn-sm text-red-700" onClick={() => setDeleting(p)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <PostForm post={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={state.reload} />}
      <ConfirmDialog open={Boolean(deleting)} title="Hapus tulisan?" message={`"${deleting?.title}" akan dihapus permanen.`} onClose={() => setDeleting(null)} onConfirm={remove} busy={busy} />
    </>
  )
}
