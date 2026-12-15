import { useState } from 'react'
import { FileText, Plus } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import MediaUpload from '@/components/admin/MediaUpload'
import Field from '@/components/Field'
import Modal, { ConfirmDialog } from '@/components/Modal'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useForm } from '@/hooks/useForm'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminListEntries, adminListReports, deleteEntry, deleteReport, saveEntry, saveReport } from '@/services/finance'
import { adminProgramOptions } from '@/services/programs'
import { adminBeneficiaryOptions } from '@/services/beneficiaries'
import { mediaPathFromUrl, removeMedia } from '@/services/storage'
import { formatDate, formatRupiah, parseAmount, todayISO } from '@/lib/format'
import { FINANCE_TYPES } from '@/lib/constants'

const CATEGORY_SUGGESTIONS = {
  income: ['Donasi tunai', 'Kotak amal', 'Zakat', 'Infak perusahaan', 'Bagi hasil bank'],
  operational: ['Transportasi', 'Administrasi bank', 'ATK & cetak', 'Konsumsi kegiatan', 'Honor pendamping'],
  distribution: ['Santunan bulanan', 'Biaya sekolah', 'Paket sembako', 'Bantuan kesehatan', 'Bantuan darurat'],
}

function EntryForm({ entry, programs, beneficiaries, onClose, onSaved }) {
  const toast = useToast()
  const { values, set, errors, setErrors } = useForm(
    entry
      ? { ...entry, amount: Number(entry.amount).toLocaleString('id-ID'), description: entry.description || '', program_id: entry.program_id || '', beneficiary_id: entry.beneficiary_id || '' }
      : { entry_type: 'distribution', category: '', amount: '', entry_date: todayISO(), description: '', program_id: '', beneficiary_id: '', is_public: true },
  )
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (values.category.trim().length < 2) errs.category = 'Isi kategori.'
    if (parseAmount(values.amount) <= 0) errs.amount = 'Isi jumlah lebih dari 0.'
    if (!values.entry_date) errs.entry_date = 'Isi tanggal.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await saveEntry({ ...values, amount: parseAmount(values.amount), beneficiary_id: values.entry_type === 'distribution' ? values.beneficiary_id : '' }, entry?.id)
      toast.success('Catatan kas disimpan.')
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
      title={entry ? 'Ubah catatan kas' : 'Catatan kas baru'}
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className="btn-dark" type="submit" form="entry-form" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        </>
      }
    >
      <form id="entry-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Jenis" className="sm:col-span-2" hint="Donasi online yang terverifikasi otomatis tercatat sebagai pemasukan. Jangan dicatat ulang di sini.">
          <select className="input" value={values.entry_type} onChange={set('entry_type')}>
            {Object.entries(FINANCE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Kategori" error={errors.category} required>
          <input className="input" list="cat-suggest" value={values.category} onChange={set('category')} maxLength={80} />
        </Field>
        <datalist id="cat-suggest">{CATEGORY_SUGGESTIONS[values.entry_type].map((c) => <option key={c} value={c} />)}</datalist>
        <Field label="Jumlah (Rp)" error={errors.amount} required>
          <input className="input tabular" inputMode="numeric" value={values.amount} onChange={(e) => set('amount')(parseAmount(e.target.value) ? parseAmount(e.target.value).toLocaleString('id-ID') : '')} />
        </Field>
        <Field label="Tanggal" error={errors.entry_date} required>
          <input className="input" type="date" value={values.entry_date} onChange={set('entry_date')} />
        </Field>
        <Field label="Program">
          <select className="input" value={values.program_id} onChange={set('program_id')}>
            <option value="">Umum / tidak terkait program</option>
            {programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </Field>
        {values.entry_type === 'distribution' && (
          <Field label="Penerima manfaat" hint="Opsional. Nama penerima tidak ditampilkan ke publik." className="sm:col-span-2">
            <select className="input" value={values.beneficiary_id} onChange={set('beneficiary_id')}>
              <option value="">Tidak spesifik / beberapa penerima</option>
              {beneficiaries.map((b) => <option key={b.id} value={b.id}>{b.full_name}</option>)}
            </select>
          </Field>
        )}
        <Field label="Keterangan" className="sm:col-span-2" hint="Tampil di laporan publik. Jangan menulis nama anak penerima.">
          <textarea className="input min-h-[64px]" value={values.description} onChange={set('description')} maxLength={500} />
        </Field>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={values.is_public} onChange={set('is_public')} className="h-4 w-4 rounded" />
          Tampilkan di laporan keuangan publik
        </label>
      </form>
    </Modal>
  )
}

function Ledger() {
  const toast = useToast()
  const thisYear = new Date().getFullYear()
  const [year, setYear] = useState(thisYear)
  const [type, setType] = useState('')
  const state = useAsync(() => adminListEntries({ year, type }), [year, type])
  const options = useAsync(async () => {
    const [programs, beneficiaries] = await Promise.all([adminProgramOptions(), adminBeneficiaryOptions()])
    return { programs, beneficiaries }
  }, [])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const total = (state.data || []).reduce((a, e) => {
    a[e.entry_type] = (a[e.entry_type] || 0) + Number(e.amount)
    return a
  }, {})

  const remove = async () => {
    setBusy(true)
    try {
      await deleteEntry(deleting.id)
      toast.success('Catatan dihapus.')
      setDeleting(null)
      state.reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const years = Array.from({ length: 6 }, (_, i) => thisYear - i)

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <select className="input w-28" value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Tahun">
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select className="input w-48" value={type} onChange={(e) => setType(e.target.value)} aria-label="Jenis">
            <option value="">Semua jenis</option>
            {Object.entries(FINANCE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <button className="btn-dark" onClick={() => setEditing('new')} disabled={!options.data}><Plus className="h-4 w-4" aria-hidden /> Catatan baru</button>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {Object.entries(FINANCE_TYPES).map(([k, v]) => (
          <div key={k} className="panel p-4">
            <dt className="text-xs text-slate-500">{v} {year}</dt>
            <dd className="tabular text-lg font-bold text-nila-900">{formatRupiah(total[k] || 0)}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4">
        {state.loading ? (
          <LoadingState />
        ) : state.error ? (
          <ErrorState error={state.error} onRetry={state.reload} />
        ) : state.data.length === 0 ? (
          <EmptyState title={`Belum ada catatan kas tahun ${year}`}>Catat penyaluran santunan, biaya operasional, dan pemasukan di luar donasi online.</EmptyState>
        ) : (
          <div className="panel overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Program / penerima</th><th className="text-right">Jumlah</th><th>Publik</th><th><span className="sr-only">Aksi</span></th></tr></thead>
              <tbody>
                {state.data.map((e) => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap">{formatDate(e.entry_date, { month: 'short' })}</td>
                    <td className="whitespace-nowrap">{FINANCE_TYPES[e.entry_type]}</td>
                    <td>{e.category}{e.description && <span className="block max-w-xs text-xs text-slate-500">{e.description}</span>}</td>
                    <td className="text-sm">{e.programs?.title || '-'}{e.beneficiaries?.full_name && <span className="block text-xs text-slate-500">{e.beneficiaries.full_name}</span>}</td>
                    <td className={`tabular whitespace-nowrap text-right font-semibold ${e.entry_type === 'income' ? 'text-daun-700' : ''}`}>{formatRupiah(e.amount)}</td>
                    <td>{e.is_public ? 'Ya' : <span className="text-slate-400">Tidak</span>}</td>
                    <td className="whitespace-nowrap text-right">
                      <button className="btn-outline btn-sm" onClick={() => setEditing(e)}>Ubah</button>
                      <button className="btn-ghost btn-sm text-red-700" onClick={() => setDeleting(e)}>Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && options.data && (
        <EntryForm entry={editing === 'new' ? null : editing} programs={options.data.programs} beneficiaries={options.data.beneficiaries} onClose={() => setEditing(null)} onSaved={state.reload} />
      )}
      <ConfirmDialog open={Boolean(deleting)} title="Hapus catatan kas?" message="Catatan ini akan hilang dari laporan keuangan." onClose={() => setDeleting(null)} onConfirm={remove} busy={busy} />
    </>
  )
}

function ReportForm({ report, onClose, onSaved }) {
  const toast = useToast()
  const { values, set, setValues, errors, setErrors } = useForm(
    report
      ? { ...report, period_start: report.period_start || '', period_end: report.period_end || '', summary: report.summary || '', file_url: report.file_url || '', file_path: report.file_path || '' }
      : { title: '', period_label: '', period_start: '', period_end: '', summary: '', file_url: '', file_path: '', is_published: false },
  )
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (values.title.trim().length < 3) errs.title = 'Isi judul laporan.'
    if (!values.period_label.trim()) errs.period_label = 'Isi periode, misalnya "Januari–Juni 2026".'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await saveReport(values, report?.id)
      if (report?.file_path && report.file_path !== values.file_path) await removeMedia(report.file_path).catch(() => {})
      toast.success('Dokumen laporan disimpan.')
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
      title={report ? 'Ubah dokumen laporan' : 'Dokumen laporan baru'}
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={busy}>Batal</button>
          <button className="btn-dark" type="submit" form="report-form" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        </>
      }
    >
      <form id="report-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Judul" error={errors.title} required><input className="input" value={values.title} onChange={set('title')} placeholder="Laporan keuangan semester I" /></Field>
        <Field label="Label periode" error={errors.period_label} required><input className="input" value={values.period_label} onChange={set('period_label')} placeholder="Januari–Juni 2026" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Awal periode"><input className="input" type="date" value={values.period_start} onChange={set('period_start')} /></Field>
          <Field label="Akhir periode"><input className="input" type="date" value={values.period_end} onChange={set('period_end')} /></Field>
        </div>
        <Field label="Ringkasan"><textarea className="input min-h-[80px]" value={values.summary} onChange={set('summary')} /></Field>
        <MediaUpload label="File laporan" folder="laporan" pdf value={values.file_url} onChange={({ url, path }) => setValues((v) => ({ ...v, file_url: url, file_path: path }))} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={values.is_published} onChange={set('is_published')} className="h-4 w-4 rounded" />
          Publikasikan di halaman laporan keuangan
        </label>
      </form>
    </Modal>
  )
}

function Reports() {
  const toast = useToast()
  const state = useAsync(adminListReports, [])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteReport(deleting.id)
      await removeMedia(deleting.file_path || mediaPathFromUrl(deleting.file_url)).catch(() => {})
      toast.success('Dokumen dihapus.')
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
      <div className="flex justify-end">
        <button className="btn-dark" onClick={() => setEditing('new')}><Plus className="h-4 w-4" aria-hidden /> Dokumen baru</button>
      </div>
      <div className="mt-4">
        {state.loading ? (
          <LoadingState />
        ) : state.error ? (
          <ErrorState error={state.error} onRetry={state.reload} />
        ) : state.data.length === 0 ? (
          <EmptyState title="Belum ada dokumen laporan">Unggah laporan keuangan resmi (PDF) per periode, misalnya per semester.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {state.data.map((r) => (
              <li key={r.id} className="panel flex flex-wrap items-center gap-4 p-4">
                <FileText className="h-5 w-5 text-nila-600" aria-hidden />
                <div className="flex-1">
                  <p className="font-semibold text-nila-900">{r.title}</p>
                  <p className="text-sm text-slate-500">{r.period_label}</p>
                </div>
                <StatusBadge status={r.is_published ? 'published' : 'draft'}>{r.is_published ? 'Dipublikasikan' : 'Draf'}</StatusBadge>
                {r.file_url && <a href={r.file_url} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">Buka</a>}
                <button className="btn-outline btn-sm" onClick={() => setEditing(r)}>Ubah</button>
                <button className="btn-ghost btn-sm text-red-700" onClick={() => setDeleting(r)}>Hapus</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {editing && <ReportForm report={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={state.reload} />}
      <ConfirmDialog open={Boolean(deleting)} title="Hapus dokumen?" message={`"${deleting?.title}" dan file-nya akan dihapus.`} onClose={() => setDeleting(null)} onConfirm={remove} busy={busy} />
    </>
  )
}

export default function Finance() {
  useDocumentTitle('Keuangan')
  const [tab, setTab] = useState('ledger')
  return (
    <>
      <AdminPageHeader title="Keuangan" description="Buku kas dan dokumen laporan yang tampil di halaman Laporan Keuangan." />
      <div className="mb-5 flex gap-6 border-b border-nila-200" role="tablist">
        {[['ledger', 'Buku kas'], ['reports', 'Dokumen laporan']].map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`border-b-2 px-1 pb-2 text-sm font-semibold ${tab === k ? 'border-kunyit-500 text-nila-900' : 'border-transparent text-slate-500'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'ledger' ? <Ledger /> : <Reports />}
    </>
  )
}
