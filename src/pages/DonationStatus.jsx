import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CheckCircle2, Clock, FileUp, Loader2, RefreshCw, XCircle } from 'lucide-react'
import CopyButton from '@/components/CopyButton'
import Field from '@/components/Field'
import StatusBadge from '@/components/StatusBadge'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getDonationStatus, startMidtransPayment, submitPaymentProof } from '@/services/donations'
import { validateFile } from '@/services/storage'
import { formatDateTime, formatRupiah } from '@/lib/format'
import { DONATION_STATUS, MIDTRANS_ENABLED, PAYMENT_METHODS } from '@/lib/constants'

const PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

function TransferAmount({ amount, code }) {
  const text = formatRupiah(amount)
  const digits = String(code).padStart(3, '0')
  const idx = text.lastIndexOf(digits)
  return (
    <span className="tabular">
      {idx > 0 ? (
        <>
          {text.slice(0, idx)}
          <mark className="rounded bg-kunyit-200 px-0.5 text-nila-950">{digits}</mark>
          {text.slice(idx + 3)}
        </>
      ) : (
        text
      )}
    </span>
  )
}

function ProofForm({ donation, onDone }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [senderName, setSenderName] = useState('')
  const [senderBank, setSenderBank] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  const pick = (e) => {
    setError('')
    const f = e.target.files?.[0]
    if (!f) return
    try {
      validateFile(f, { types: PROOF_TYPES, maxMB: 5 })
      setFile(f)
      setPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : '')
    } catch (err) {
      setFile(null)
      setPreview('')
      setError(err.message)
      e.target.value = ''
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) return setError('Pilih file bukti transfer.')
    if (senderName.trim().length < 2) return setError('Isi nama pemilik rekening pengirim.')
    setBusy(true)
    try {
      await submitPaymentProof(donation.reference_code, file, senderName, senderBank)
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama pemilik rekening pengirim" required>
          <input className="input" value={senderName} onChange={(e) => setSenderName(e.target.value)} maxLength={100} />
        </Field>
        <Field label="Bank pengirim" hint="Contoh: BCA, BRI, Mandiri, DANA">
          <input className="input" value={senderBank} onChange={(e) => setSenderBank(e.target.value)} maxLength={60} />
        </Field>
      </div>
      <Field label="File bukti transfer" hint="JPG, PNG, WEBP, atau PDF. Maksimal 5 MB." required>
        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={pick} className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-nila-800 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white" />
      </Field>
      {preview && <img src={preview} alt="Pratinjau bukti transfer" className="max-h-64 rounded-lg border border-nila-100" />}
      {file && !preview && <p className="text-sm text-slate-600">File dipilih: {file.name}</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      <button type="submit" className="btn-dark" disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FileUp className="h-4 w-4" aria-hidden />}
        {busy ? 'Mengunggah…' : 'Kirim bukti transfer'}
      </button>
    </form>
  )
}

export default function DonationStatus() {
  const { ref } = useParams()
  const location = useLocation()
  useDocumentTitle(`Status donasi ${ref}`)
  const state = useAsync(() => getDonationStatus(ref), [ref])
  const [justUploaded, setJustUploaded] = useState(false)
  const [reupload, setReupload] = useState(false)
  const [payBusy, setPayBusy] = useState(false)
  const [payError, setPayError] = useState(location.state?.paymentError || '')

  if (state.loading && !state.data) return <LoadingState className="min-h-[50vh]" />
  if (state.error) return <div className="container-page py-12"><ErrorState error={state.error} onRetry={state.reload} /></div>
  const d = state.data
  if (!d) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Kode referensi tidak ditemukan" action={<Link to="/konfirmasi" className="btn-dark">Cari dengan kode lain</Link>}>
          Periksa kembali kode referensi Anda. Formatnya seperti RP261215-AB12CD34.
        </EmptyState>
      </div>
    )
  }

  const isManual = d.payment_method === 'manual_transfer'
  const pending = d.status === 'pending'

  const continuePayment = async () => {
    setPayBusy(true)
    setPayError('')
    try {
      const res = await startMidtransPayment(d.reference_code)
      window.location.assign(res.redirect_url)
    } catch (err) {
      setPayError(err.message)
      setPayBusy(false)
    }
  }

  return (
    <div className="container-page max-w-3xl py-10">
      {location.state?.fresh && pending && (
        <p className="mb-6 rounded-xl bg-daun-50 p-4 text-sm text-daun-700" role="status">
          Donasi Anda sudah tercatat. Selesaikan transfer dan unggah bukti di bawah.
        </p>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Kode referensi</p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="tabular text-2xl md:text-3xl">{d.reference_code}</h1>
            <CopyButton value={d.reference_code} />
          </div>
          <p className="mt-1 text-xs text-slate-500">Simpan kode ini untuk mengecek status donasi Anda.</p>
        </div>
        <button onClick={state.reload} className="btn-outline" disabled={state.loading}>
          <RefreshCw className={`h-4 w-4 ${state.loading ? 'animate-spin' : ''}`} aria-hidden /> Perbarui status
        </button>
      </div>

      <div className="panel mt-6 divide-y divide-nila-100">
        <div className="flex items-center gap-3 p-5">
          {d.status === 'verified' ? (
            <CheckCircle2 className="h-6 w-6 text-daun-600" aria-hidden />
          ) : d.status === 'rejected' ? (
            <XCircle className="h-6 w-6 text-red-600" aria-hidden />
          ) : (
            <Clock className="h-6 w-6 text-kunyit-600" aria-hidden />
          )}
          <div className="flex-1">
            <StatusBadge status={d.status}>{DONATION_STATUS[d.status]}</StatusBadge>
            <p className="mt-1 text-sm text-slate-600">
              {d.status === 'verified' && `Terima kasih. Donasi Anda diverifikasi pada ${formatDateTime(d.verified_at)} dan sudah masuk ke total program.`}
              {d.status === 'rejected' && (d.status_note ? `Alasan: ${d.status_note}` : 'Donasi tidak dapat diverifikasi. Hubungi pengurus untuk informasi lebih lanjut.')}
              {pending && isManual && !d.has_proof && 'Menunggu transfer dan bukti transfer dari Anda.'}
              {pending && isManual && d.has_proof && `Bukti transfer diterima ${formatDateTime(d.proof_submitted_at)}. Pengurus sedang mencocokkan dengan mutasi rekening.`}
              {pending && !isManual && 'Menunggu pembayaran melalui Midtrans.'}
            </p>
          </div>
        </div>
        <dl className="grid gap-4 p-5 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Program</dt><dd className="font-semibold text-nila-900">{d.program_slug ? <Link className="hover:underline" to={`/program/${d.program_slug}`}>{d.program_title}</Link> : '-'}</dd></div>
          <div><dt className="text-slate-500">Atas nama</dt><dd className="font-semibold text-nila-900">{d.donor_display_name}</dd></div>
          <div><dt className="text-slate-500">Nominal donasi</dt><dd className="tabular font-semibold text-nila-900">{formatRupiah(d.amount)}</dd></div>
          <div><dt className="text-slate-500">Metode</dt><dd className="font-semibold text-nila-900">{PAYMENT_METHODS[d.payment_method]}</dd></div>
          <div><dt className="text-slate-500">Dibuat</dt><dd className="text-nila-900">{formatDateTime(d.created_at)}</dd></div>
        </dl>
      </div>

      {pending && isManual && (
        <section className="panel mt-6 p-5">
          <h2 className="text-lg">Instruksi transfer</h2>
          <div className="mt-4 rounded-xl bg-nila-900 p-5 text-white">
            <p className="text-sm text-nila-200">Transfer tepat sejumlah</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <p className="text-3xl font-extrabold"><TransferAmount amount={d.transfer_amount} code={d.unique_code} /></p>
              <CopyButton value={d.transfer_amount} label="Salin nominal" />
            </div>
            <p className="mt-2 text-xs text-nila-200">
              Tiga digit terakhir ({String(d.unique_code).padStart(3, '0')}) adalah kode unik untuk mencocokkan transfer Anda.
            </p>
          </div>
          {d.bank_name && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-nila-100 p-4">
              <div>
                <p className="text-sm text-slate-500">{d.bank_name}</p>
                <p className="tabular text-xl font-bold text-nila-900">{d.account_number}</p>
                <p className="text-sm text-slate-600">a.n. {d.account_holder}</p>
              </div>
              <CopyButton value={String(d.account_number).replace(/\D/g, '')} label="Salin nomor" />
            </div>
          )}

          <div className="mt-6 border-t border-nila-100 pt-6">
            <h3 className="text-base">Unggah bukti transfer</h3>
            {(d.has_proof || justUploaded) && !reupload ? (
              <div className="mt-2 text-sm text-slate-600">
                <p>Bukti transfer sudah kami terima. Anda tidak perlu mengirim ulang kecuali ada file yang salah.</p>
                <button className="btn-ghost btn-sm mt-2 px-0" onClick={() => setReupload(true)}>Kirim ulang bukti transfer</button>
              </div>
            ) : (
              <div className="mt-3">
                <ProofForm
                  donation={d}
                  onDone={() => {
                    setJustUploaded(true)
                    setReupload(false)
                    state.reload()
                  }}
                />
              </div>
            )}
          </div>
        </section>
      )}

      {pending && !isManual && (
        <section className="panel mt-6 p-5">
          <h2 className="text-lg">Selesaikan pembayaran</h2>
          {payError && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{payError}</p>}
          {MIDTRANS_ENABLED ? (
            <button className="btn-primary mt-4" onClick={continuePayment} disabled={payBusy}>
              {payBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Lanjutkan pembayaran
            </button>
          ) : (
            <p className="mt-2 text-sm text-slate-600">Pembayaran online sedang tidak tersedia. Hubungi pengurus yayasan.</p>
          )}
          <p className="mt-3 text-xs text-slate-500">Status akan berubah otomatis setelah Midtrans mengonfirmasi pembayaran. Tekan “Perbarui status” untuk memeriksa.</p>
        </section>
      )}
    </div>
  )
}
