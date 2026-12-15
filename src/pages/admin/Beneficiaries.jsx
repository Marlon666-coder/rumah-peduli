import { useState } from 'react'
import { Plus, Search, ShieldAlert } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import Field from '@/components/Field'
import Modal, { ConfirmDialog } from '@/components/Modal'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useForm } from '@/hooks/useForm'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminListBeneficiaries, deleteBeneficiary, saveBeneficiary } from '@/services/beneficiaries'
import { adminProgramOptions } from '@/services/programs'
import { formatDate, todayISO } from '@/lib/format'
import { BENEFICIARY_CATEGORIES, BENEFICIARY_STATUS } from '@/lib/constants'

const EMPTY = {
  full_name: '', category: 'yatim', gender: '', birth_date: '', guardian_name: '', phone: '',
  address: '', school: '', notes: '', program_id: '', status: 'active', joined_at: todayISO(),
}

function age(birth) {
  if (!birth) return null
  const b = new Date(birth)
  const now = new Date()
  let a = now.getFullYear() - b.getFullYear()
  if (now < new Date(now.getFullYear(), b.getMonth(), b.getDate())) a--
  return a
}

function BeneficiaryForm({ item, programs, onClose, onSaved }) {
  const toast = useToast()
  const init = item ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, item[k] ?? ''])) : EMPTY
  const { values, set, errors, setErrors } = useForm(init)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (values.full_name.trim().length < 2) return setErrors({ full_name: 'Nama minimal 2 huruf.' })
    setBusy(true)
    try {
      await saveBeneficiary(values, item?.id)
      toast.success(item ? 'Data penerima diperbarui.' : 'Penerima manfaat ditambahkan.')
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
      title={item ? 'Ubah penerima manfaat' : 'Penerima manfaat baru'}
      size="lg"
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className="btn-dark" type="submit" form="ben-form" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        </>
      }
    >
      <form id="ben-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Nama lengkap" error={errors.full_name} required className="sm:col-span-2">
          <input className="input" value={values.full_name} onChange={set('full_name')} maxLength={120} />
        </Field>
        <Field label="Kategori">
          <select className="input" value={values.category} onChange={set('category')}>
            {Object.entries(BENEFICIARY_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Jenis kelamin">
          <select className="input" value={values.gender} onChange={set('gender')}>
            <option value="">-</option><option value="L">Laki-laki</option><option value="P">Perempuan</option>
          </select>
        </Field>
        <Field label="Tanggal lahir"><input className="input" type="date" value={values.birth_date} onChange={set('birth_date')} /></Field>
        <Field label="Sekolah / kelas"><input className="input" value={values.school} onChange={set('school')} /></Field>
        <Field label="Nama wali"><input className="input" value={values.guardian_name} onChange={set('guardian_name')} /></Field>
        <Field label="Telepon wali"><input className="input" type="tel" value={values.phone} onChange={set('phone')} /></Field>
        <Field label="Alamat" className="sm:col-span-2"><textarea className="input min-h-[64px]" value={values.address} onChange={set('address')} /></Field>
        <Field label="Program">
          <select className="input" value={values.program_id} onChange={set('program_id')}>
            <option value="">Tidak terkait program</option>
            {programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className="input" value={values.status} onChange={set('status')}>
            {Object.entries(BENEFICIARY_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Tanggal bergabung"><input className="input" type="date" value={values.joined_at} onChange={set('joined_at')} /></Field>
        <Field label="Catatan" className="sm:col-span-2"><textarea className="input min-h-[64px]" value={values.notes} onChange={set('notes')} /></Field>
      </form>
    </Modal>
  )
}

export default function Beneficiaries() {
  useDocumentTitle('Penerima manfaat')
  const toast = useToast()
  const [filters, setFilters] = useState({ status: 'active', category: '', search: '' })
  const [searchInput, setSearchInput] = useState('')
  const state = useAsync(() => adminListBeneficiaries(filters), [filters.status, filters.category, filters.search])
  const programs = useAsync(adminProgramOptions, [])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteBeneficiary(deleting.id)
      toast.success('Data penerima dihapus.')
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
        title="Penerima manfaat"
        description="Data pribadi ini hanya dapat dibaca akun pengurus."
        actions={<button className="btn-dark" onClick={() => setEditing('new')}><Plus className="h-4 w-4" aria-hidden /> Tambah penerima</button>}
      />
      <p className="mb-4 flex items-start gap-2 rounded-lg bg-kunyit-50 p-3 text-xs text-kunyit-700">
        <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden />
        Sebagian besar penerima adalah anak-anak. Jangan membagikan data ini di luar pengurus dan jangan mengunggah foto yang menampilkan identitas lengkap mereka.
      </p>

      <div className="flex flex-col gap-3 md:flex-row">
        <select className="input md:w-44" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} aria-label="Status">
          <option value="">Semua status</option>
          {Object.entries(BENEFICIARY_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="input md:w-44" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))} aria-label="Kategori">
          <option value="">Semua kategori</option>
          {Object.entries(BENEFICIARY_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <form className="flex flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, search: searchInput.trim() })) }}>
          <input className="input" placeholder="Cari nama, wali, atau alamat" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} aria-label="Cari penerima" />
          <button className="btn-outline" aria-label="Cari"><Search className="h-4 w-4" /></button>
        </form>
      </div>

      <div className="mt-4">
        {state.loading ? (
          <LoadingState />
        ) : state.error ? (
          <ErrorState error={state.error} onRetry={state.reload} />
        ) : state.data.length === 0 ? (
          <EmptyState title="Belum ada data penerima">Tambahkan penerima manfaat yang didampingi yayasan.</EmptyState>
        ) : (
          <div className="panel overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr><th>Nama</th><th>Kategori</th><th>Usia</th><th>Wali</th><th>Program</th><th>Status</th><th><span className="sr-only">Aksi</span></th></tr>
              </thead>
              <tbody>
                {state.data.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <p className="font-semibold text-nila-900">{b.full_name}</p>
                      <p className="text-xs text-slate-500">Sejak {formatDate(b.joined_at)}</p>
                    </td>
                    <td>{BENEFICIARY_CATEGORIES[b.category]}</td>
                    <td className="tabular">{age(b.birth_date) ?? '-'}</td>
                    <td>{b.guardian_name || '-'}{b.phone && <span className="block text-xs text-slate-500">{b.phone}</span>}</td>
                    <td className="max-w-[12rem] truncate">{b.programs?.title || '-'}</td>
                    <td><StatusBadge status={b.status}>{BENEFICIARY_STATUS[b.status]}</StatusBadge></td>
                    <td className="whitespace-nowrap text-right">
                      <button className="btn-outline btn-sm" onClick={() => setEditing(b)}>Ubah</button>
                      <button className="btn-ghost btn-sm text-red-700" onClick={() => setDeleting(b)}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-3 py-2 text-xs text-slate-500">{state.data.length} penerima</p>
          </div>
        )}
      </div>

      {editing && (
        <BeneficiaryForm item={editing === 'new' ? null : editing} programs={programs.data || []} onClose={() => setEditing(null)} onSaved={state.reload} />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus data penerima?"
        message={`Data ${deleting?.full_name} akan dihapus permanen. Bila hanya sudah tidak didampingi, ubah statusnya menjadi Tidak aktif atau Lulus.`}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        busy={busy}
      />
    </>
  )
}
