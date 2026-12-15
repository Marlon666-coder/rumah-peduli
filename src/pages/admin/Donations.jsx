import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ExternalLink, Loader2, Search } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import Field from '@/components/Field'
import Modal, { ConfirmDialog } from '@/components/Modal'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useToast } from '@/context/ToastContext'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminDeleteDonation, adminListDonations, adminUpdateDonationStatus } from '@/services/donations'
import { getProofUrl } from '@/services/storage'
import { formatDateTime, formatRupiah, parseAmount } from '@/lib/format'
import { DONATION_STATUS, PAYMENT_METHODS } from '@/lib/constants'

const TABS = [
  { key: 'pending', label: 'Menunggu' },
  { key: 'verified', label: 'Terverifikasi' },
  { key: 'rejected', label: 'Ditolak' },
  { key: '', label: 'Semua' },
]
const PAGE_SIZE = 20

function ProofPreview({ path }) {
  const state = useAsync(() => getProofUrl(path), [path])
  if (state.loading) return <LoadingState label="Memuat bukti…" className="py-6" />
  if (state.error) return <ErrorState error={state.error} />
  const isPdf = /\.pdf$/i.test(path)
  return (
    <div>
      {isPdf ? (
        <p className="text-sm text-slate-600">Bukti berupa PDF.</p>
      ) : (
        <a href={state.data} target="_blank" rel="noopener noreferrer">
          <img src={state.data} alt="Bukti transfer" className="max-h-80 rounded-lg border border-nila-100" />
        </a>
      )}
      <a href={state.data} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-2">
        <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Buka file asli
      </a>
      <p className="hint">Tautan berlaku 10 menit.</p>
    </div>
  )
}

function DonationDetail({ donation, onClose, onChanged }) {
  const toast = useToast()
  const [received, setReceived] = useState(String(donation.received_amount || donation.transfer_amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.'))
  const [note, setNote] = useState(donation.admin_note || '')
  const [busy, setBusy] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')

  const update = async (status) => {
    setError('')
    if (status === 'rejected' && note.trim().length < 3) {
      setError('Tulis alasan penolakan. Alasan ini terlihat oleh donatur di halaman status.')
      return
    }
    const amount = parseAmount(received)
    if (status === 'verified' && amount <= 0) {
      setError('Isi nominal yang benar-benar diterima.')
      return
    }
    setBusy(status)
    try {
      await adminUpdateDonationStatus(donation.id, { status, received_amount: amount, admin_note: note })
      toast.success(status === 'verified' ? 'Donasi diverifikasi.' : status === 'rejected' ? 'Donasi ditolak.' : 'Status dikembalikan ke menunggu.')
      onChanged()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const remove = async () => {
    setBusy('delete')
    try {
      await adminDeleteDonation(donation.id)
      toast.success('Donasi dihapus.')
      onChanged()
      onClose()
    } catch (err) {
      toast.error(err.message)
      setBusy('')
    }
  }

  const d = donation
  return (
    <Modal open onClose={onClose} title={`Donasi ${d.reference_code}`} size="lg">
      <div className="grid gap-6 md:grid-cols-2">
        <dl className="space-y-3 text-sm">
          <div><dt className="text-slate-500">Status</dt><dd><StatusBadge status={d.status}>{DONATION_STATUS[d.status]}</StatusBadge></dd></div>
          <div><dt className="text-slate-500">Program</dt><dd className="font-medium">{d.programs?.title || '-'}</dd></div>
          <div><dt className="text-slate-500">Donatur</dt><dd className="font-medium">{d.donor_name}{d.is_anonymous && <span className="ml-2 text-xs text-slate-500">(ditampilkan sebagai Hamba Allah)</span>}</dd></div>
          <div><dt className="text-slate-500">Kontak</dt><dd>{[d.donor_email, d.donor_phone].filter(Boolean).join(', ') || '-'}</dd></div>
          {d.message && <div><dt className="text-slate-500">Pesan</dt><dd>“{d.message}”</dd></div>}
          <div><dt className="text-slate-500">Metode</dt><dd>{PAYMENT_METHODS[d.payment_method]}{d.bank_accounts && `, ke ${d.bank_accounts.bank_name} ${d.bank_accounts.account_number}`}</dd></div>
          <div><dt className="text-slate-500">Nominal donasi + kode unik</dt><dd className="tabular font-semibold">{formatRupiah(d.amount)} + {d.unique_code} = {formatRupiah(d.transfer_amount)}</dd></div>
          {d.sender_name && <div><dt className="text-slate-500">Pengirim</dt><dd>{d.sender_name}{d.sender_bank && ` (${d.sender_bank})`}</dd></div>}
          <div><dt className="text-slate-500">Dibuat</dt><dd>{formatDateTime(d.created_at)}</dd></div>
          {d.verified_at && <div><dt className="text-slate-500">Diproses</dt><dd>{formatDateTime(d.verified_at)}</dd></div>}
        </dl>
        <div>
          <p className="label">Bukti transfer</p>
          {d.proof_path ? <ProofPreview path={d.proof_path} /> : <p className="text-sm text-slate-500">Donatur belum mengunggah bukti transfer.</p>}
        </div>
      </div>

      <div className="mt-6 space-y-4 border-t border-nila-100 pt-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nominal yang diterima" hint="Sesuaikan bila jumlah di mutasi rekening berbeda.">
            <input className="input tabular" inputMode="numeric" value={received} onChange={(e) => setReceived(parseAmount(e.target.value).toLocaleString('id-ID'))} />
          </Field>
          <Field label="Catatan admin" hint="Wajib diisi saat menolak. Terlihat oleh donatur bila ditolak.">
            <input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
          </Field>
        </div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
        <div className="flex flex-wrap gap-2">
          {d.status !== 'verified' && (
            <button className="btn btn-sm bg-daun-600 text-white hover:bg-daun-700" onClick={() => update('verified')} disabled={Boolean(busy)}>
              {busy === 'verified' && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Verifikasi, dana sudah masuk
            </button>
          )}
          {d.status === 'verified' && (
            <button className="btn-outline btn-sm" onClick={() => update('verified')} disabled={Boolean(busy)}>
              Simpan nominal & catatan
            </button>
          )}
          {d.status !== 'rejected' && (
            <button className="btn-outline btn-sm text-red-700" onClick={() => update('rejected')} disabled={Boolean(busy)}>
              {busy === 'rejected' && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Tolak
            </button>
          )}
          {d.status !== 'pending' && (
            <button className="btn-ghost btn-sm" onClick={() => update('pending')} disabled={Boolean(busy)}>
              Kembalikan ke menunggu
            </button>
          )}
          <button className="btn-ghost btn-sm ml-auto text-red-700" onClick={() => setConfirmDelete(true)} disabled={Boolean(busy)}>
            Hapus
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Hapus donasi?"
        message="Data donasi akan dihapus permanen. Untuk donasi yang tidak valid, sebaiknya gunakan Tolak agar tetap tercatat."
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
        busy={busy === 'delete'}
      />
    </Modal>
  )
}

export default function Donations() {
  useDocumentTitle('Donasi')
  const [params] = useSearchParams()
  const initialRef = params.get('ref') || ''
  const [status, setStatus] = useState(initialRef ? '' : 'pending')
  const [searchInput, setSearchInput] = useState(initialRef)
  const [search, setSearch] = useState(initialRef)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const state = useAsync(() => adminListDonations({ status, search, page, pageSize: PAGE_SIZE }), [status, search, page])

  useEffect(() => setPage(1), [status, search])

  // Buka detail otomatis bila datang dari tautan ?ref=
  useEffect(() => {
    if (initialRef && state.data?.rows.length === 1 && !selected) setSelected(state.data.rows[0])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.data])

  const totalPages = Math.max(1, Math.ceil((state.data?.count || 0) / PAGE_SIZE))

  return (
    <>
      <AdminPageHeader title="Donasi" description="Cocokkan setiap donasi dengan mutasi rekening sebelum memverifikasi." />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="inline-flex flex-wrap rounded-lg border border-nila-200 bg-white p-1" role="group" aria-label="Filter status">
          {TABS.map((t) => (
            <button
              key={t.key || 'all'}
              onClick={() => setStatus(t.key)}
              aria-pressed={status === t.key}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${status === t.key ? 'bg-nila-800 text-white' : 'text-slate-600 hover:text-nila-900'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSearch(searchInput.trim())
          }}
          className="flex gap-2"
        >
          <input className="input md:w-72" placeholder="Cari kode, nama donatur, atau pengirim" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} aria-label="Cari donasi" />
          <button className="btn-outline" type="submit" aria-label="Cari"><Search className="h-4 w-4" /></button>
        </form>
      </div>

      <div className="panel mt-4 overflow-hidden">
        {state.loading && !state.data ? (
          <LoadingState />
        ) : state.error ? (
          <div className="p-4"><ErrorState error={state.error} onRetry={state.reload} /></div>
        ) : state.data.rows.length === 0 ? (
          <EmptyState title="Tidak ada donasi" className="m-4">Tidak ada donasi yang cocok dengan filter ini.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Waktu</th><th>Kode</th><th>Donatur</th><th>Program</th><th className="text-right">Transfer</th><th>Bukti</th><th>Status</th><th><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {state.data.rows.map((d) => (
                  <tr key={d.id} className="hover:bg-nila-50/50">
                    <td className="whitespace-nowrap text-slate-600">{formatDateTime(d.created_at)}</td>
                    <td className="tabular whitespace-nowrap font-medium">{d.reference_code}</td>
                    <td>
                      {d.donor_name}
                      {d.sender_name && d.sender_name !== d.donor_name && <span className="block text-xs text-slate-500">Pengirim: {d.sender_name}</span>}
                    </td>
                    <td className="max-w-[14rem] truncate">{d.programs?.title || '-'}</td>
                    <td className="tabular whitespace-nowrap text-right font-semibold">{formatRupiah(d.received_amount || d.transfer_amount)}</td>
                    <td>{d.payment_method === 'midtrans' ? <span className="text-xs text-slate-500">Midtrans</span> : d.proof_path ? 'Ada' : <span className="text-slate-400">Belum</span>}</td>
                    <td><StatusBadge status={d.status}>{DONATION_STATUS[d.status]}</StatusBadge></td>
                    <td className="text-right"><button className="btn-outline btn-sm" onClick={() => setSelected(d)}>Periksa</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-slate-500">Halaman {page} dari {totalPages} ({state.data?.count} donasi)</p>
          <div className="flex gap-2">
            <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Sebelumnya</button>
            <button className="btn-outline btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Berikutnya</button>
          </div>
        </div>
      )}

      {selected && <DonationDetail key={selected.id} donation={selected} onClose={() => setSelected(null)} onChanged={state.reload} />}
    </>
  )
}
