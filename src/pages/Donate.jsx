import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Building2, CreditCard, Loader2, ShieldCheck } from 'lucide-react'
import Field from '@/components/Field'
import PageHeader from '@/components/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { listActiveProgramOptions } from '@/services/programs'
import { listActiveBankAccounts } from '@/services/bankAccounts'
import { createDonation, startMidtransPayment } from '@/services/donations'
import { formatRupiah, parseAmount } from '@/lib/format'
import { rememberRef } from '@/lib/recentDonations'
import { DONATION_PRESETS, MIDTRANS_ENABLED, MIN_DONATION } from '@/lib/constants'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const PHONE_RE = /^[0-9+ -]{8,20}$/

function validate(v) {
  const e = {}
  if (!v.program_id) e.program_id = 'Pilih program.'
  if (v.amount < MIN_DONATION) e.amount = `Nominal minimal ${formatRupiah(MIN_DONATION)}.`
  if (v.amount > 1_000_000_000) e.amount = 'Untuk donasi di atas Rp1 miliar, hubungi pengurus yayasan.'
  if (!v.donor_name.trim() || v.donor_name.trim().length < 2) e.donor_name = 'Nama wajib diisi (minimal 2 huruf).'
  if (v.donor_email && !EMAIL_RE.test(v.donor_email.trim())) e.donor_email = 'Format email tidak valid.'
  if (v.donor_phone && !PHONE_RE.test(v.donor_phone.trim())) e.donor_phone = 'Nomor hanya boleh berisi angka, 8 sampai 20 digit.'
  if (v.message.length > 500) e.message = 'Pesan maksimal 500 karakter.'
  if (v.payment_method === 'manual_transfer' && !v.bank_account_id) e.bank_account_id = 'Pilih rekening tujuan.'
  return e
}

export default function Donate() {
  useDocumentTitle('Donasi')
  const { slug } = useParams()
  const navigate = useNavigate()

  const state = useAsync(async () => {
    const [programs, banks] = await Promise.all([listActiveProgramOptions(), listActiveBankAccounts()])
    return { programs, banks }
  }, [])

  const [values, setValues] = useState({
    program_id: '',
    amount: 100000,
    amountText: '100.000',
    donor_name: '',
    is_anonymous: false,
    donor_email: '',
    donor_phone: '',
    message: '',
    payment_method: 'manual_transfer',
    bank_account_id: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Pilih program & rekening default setelah data dimuat
  useEffect(() => {
    if (!state.data) return
    const { programs, banks } = state.data
    setValues((v) => ({
      ...v,
      program_id: v.program_id || programs.find((p) => p.slug === slug)?.id || programs[0]?.id || '',
      bank_account_id: v.bank_account_id || banks[0]?.id || '',
      payment_method: banks.length === 0 && MIDTRANS_ENABLED ? 'midtrans' : v.payment_method,
    }))
  }, [state.data, slug])

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const setAmount = (n) => {
    setValues((v) => ({ ...v, amount: n, amountText: n ? n.toLocaleString('id-ID') : '' }))
    setErrors((er) => ({ ...er, amount: undefined }))
  }

  const selectedProgram = useMemo(
    () => state.data?.programs.find((p) => p.id === values.program_id),
    [state.data, values.program_id],
  )

  const onSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setSubmitting(true)
    try {
      const result = await createDonation(values)
      rememberRef(result.reference_code, selectedProgram?.title)
      if (values.payment_method === 'midtrans') {
        try {
          const payment = await startMidtransPayment(result.reference_code)
          window.location.assign(payment.redirect_url)
          return
        } catch (err) {
          navigate(`/donasi/status/${result.reference_code}`, { state: { paymentError: err.message } })
          return
        }
      }
      navigate(`/donasi/status/${result.reference_code}`, { state: { fresh: true } })
    } catch (err) {
      setSubmitError(err.message)
      setSubmitting(false)
    }
  }

  if (state.loading) return <LoadingState className="min-h-[50vh]" />
  if (state.error) return <div className="container-page py-12"><ErrorState error={state.error} onRetry={state.reload} /></div>

  const { programs, banks } = state.data
  const noPaymentMethod = banks.length === 0 && !MIDTRANS_ENABLED

  if (programs.length === 0) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Belum ada program yang menerima donasi" action={<Link to="/" className="btn-dark">Kembali ke beranda</Link>}>
          Pengurus belum membuka program penggalangan. Silakan kembali lagi nanti.
        </EmptyState>
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Berdonasi">
        Isi formulir di bawah. Anda akan menerima kode referensi untuk memantau donasi sampai diverifikasi pengurus.
      </PageHeader>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-[1fr_20rem]">
        <form onSubmit={onSubmit} noValidate className="space-y-8">
          <fieldset className="space-y-5">
            <legend className="mb-4 text-lg font-extrabold text-nila-900">Program dan nominal</legend>
            <Field label="Program" error={errors.program_id} required>
              <select className="input" value={values.program_id} onChange={set('program_id')}>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </Field>

            <div>
              <p className="label" id="preset-label">Nominal donasi</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="group" aria-labelledby="preset-label">
                {DONATION_PRESETS.map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setAmount(n)}
                    aria-pressed={values.amount === n}
                    className={`tabular rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      values.amount === n ? 'border-nila-800 bg-nila-800 text-white' : 'border-nila-200 bg-white text-nila-900 hover:border-nila-400'
                    }`}
                  >
                    {formatRupiah(n)}
                  </button>
                ))}
              </div>
              <Field label="Atau tulis nominal lain" error={errors.amount} hint={`Minimal ${formatRupiah(MIN_DONATION)}`} className="mt-3">
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-slate-500">Rp</span>
                  <input
                    className="input tabular pl-10"
                    inputMode="numeric"
                    autoComplete="off"
                    value={values.amountText}
                    onChange={(e) => setAmount(parseAmount(e.target.value))}
                    placeholder="0"
                  />
                </div>
              </Field>
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-4 text-lg font-extrabold text-nila-900">Data donatur</legend>
            <Field label="Nama lengkap" error={errors.donor_name} required>
              <input className="input" value={values.donor_name} onChange={set('donor_name')} autoComplete="name" maxLength={100} />
            </Field>
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-nila-300 text-nila-700" checked={values.is_anonymous} onChange={set('is_anonymous')} />
              <span>
                Sembunyikan nama saya di daftar donatur
                <span className="block text-xs text-slate-500">Nama akan tampil sebagai “Hamba Allah”. Pengurus tetap dapat melihat nama Anda.</span>
              </span>
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" error={errors.donor_email} hint="Opsional. Hanya terlihat oleh pengurus.">
                <input className="input" type="email" value={values.donor_email} onChange={set('donor_email')} autoComplete="email" />
              </Field>
              <Field label="Nomor WhatsApp" error={errors.donor_phone} hint="Opsional. Untuk konfirmasi bila ada kendala.">
                <input className="input" type="tel" value={values.donor_phone} onChange={set('donor_phone')} autoComplete="tel" inputMode="tel" />
              </Field>
            </div>
            <Field label="Doa atau pesan" error={errors.message} hint={`${values.message.length}/500`}>
              <textarea className="input min-h-[96px]" value={values.message} onChange={set('message')} maxLength={500} />
            </Field>
          </fieldset>

          <fieldset>
            <legend className="mb-4 text-lg font-extrabold text-nila-900">Metode pembayaran</legend>
            {noPaymentMethod ? (
              <p className="rounded-lg border border-kunyit-200 bg-kunyit-50 p-4 text-sm text-kunyit-700">
                Rekening tujuan belum diatur oleh pengurus, jadi donasi belum dapat diterima. Silakan hubungi yayasan.
              </p>
            ) : (
              <div className="space-y-3">
                {banks.length > 0 && (
                  <div className={`rounded-xl border p-4 ${values.payment_method === 'manual_transfer' ? 'border-nila-700 bg-nila-50' : 'border-nila-200'}`}>
                    <label className="flex cursor-pointer gap-3">
                      <input type="radio" name="method" value="manual_transfer" checked={values.payment_method === 'manual_transfer'} onChange={set('payment_method')} className="mt-1" />
                      <span className="flex-1">
                        <span className="flex items-center gap-2 font-semibold text-nila-900"><Building2 className="h-4 w-4" aria-hidden /> Transfer bank</span>
                        <span className="mt-0.5 block text-sm text-slate-600">Transfer ke rekening yayasan, lalu unggah bukti transfer. Diverifikasi manual oleh pengurus.</span>
                      </span>
                    </label>
                    {values.payment_method === 'manual_transfer' && (
                      <Field label="Rekening tujuan" error={errors.bank_account_id} required className="mt-3 sm:pl-7">
                        <select className="input" value={values.bank_account_id} onChange={set('bank_account_id')}>
                          {banks.map((b) => (
                            <option key={b.id} value={b.id}>{b.bank_name}: {b.account_number} a.n. {b.account_holder}</option>
                          ))}
                        </select>
                      </Field>
                    )}
                  </div>
                )}
                {MIDTRANS_ENABLED && (
                  <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${values.payment_method === 'midtrans' ? 'border-nila-700 bg-nila-50' : 'border-nila-200'}`}>
                    <input type="radio" name="method" value="midtrans" checked={values.payment_method === 'midtrans'} onChange={set('payment_method')} className="mt-1" />
                    <span>
                      <span className="flex items-center gap-2 font-semibold text-nila-900"><CreditCard className="h-4 w-4" aria-hidden /> Pembayaran online</span>
                      <span className="mt-0.5 block text-sm text-slate-600">Virtual account, QRIS, atau e-wallet melalui Midtrans. Terverifikasi otomatis setelah pembayaran berhasil.</span>
                    </span>
                  </label>
                )}
              </div>
            )}
          </fieldset>

          {submitError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">{submitError}</p>
          )}

          <button type="submit" className="btn-primary w-full py-3.5 text-base sm:w-auto sm:px-10" disabled={submitting || noPaymentMethod}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {submitting ? 'Memproses…' : `Lanjutkan donasi ${values.amount >= MIN_DONATION ? formatRupiah(values.amount) : ''}`}
          </button>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="panel p-5">
            <p className="text-sm text-slate-500">Anda berdonasi untuk</p>
            <p className="mt-1 font-bold text-nila-900">{selectedProgram?.title || '-'}</p>
            <p className="tabular mt-3 text-2xl font-extrabold text-nila-900">{formatRupiah(values.amount)}</p>
            {values.payment_method === 'manual_transfer' && (
              <p className="mt-2 text-xs text-slate-500">Nominal transfer akan ditambah kode unik 3 digit (Rp100–Rp999) agar mudah dicocokkan. Kode unik ikut tercatat sebagai donasi.</p>
            )}
          </div>
          <div className="flex gap-3 rounded-xl bg-kapas p-5 text-sm text-slate-600">
            <ShieldCheck className="h-5 w-5 shrink-0 text-daun-600" aria-hidden />
            <p>Donasi baru dihitung setelah pengurus mencocokkan dana yang masuk. Email dan nomor telepon Anda tidak ditampilkan ke publik.</p>
          </div>
        </aside>
      </div>
    </>
  )
}
