import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import Field from '@/components/Field'
import PageHeader from '@/components/PageHeader'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getRecentRefs } from '@/lib/recentDonations'
import { formatDate } from '@/lib/format'

const REF_RE = /^RP\d{6}-[A-Z0-9]{8}$/

export default function ConfirmPayment() {
  useDocumentTitle('Cek status donasi')
  const navigate = useNavigate()
  const [ref, setRef] = useState('')
  const [error, setError] = useState('')
  const recent = getRecentRefs()

  const submit = (e) => {
    e.preventDefault()
    const code = ref.trim().toUpperCase().replace(/\s/g, '')
    if (!REF_RE.test(code)) {
      setError('Format kode tidak sesuai. Contoh: RP261215-AB12CD34')
      return
    }
    navigate(`/donasi/status/${code}`)
  }

  return (
    <>
      <PageHeader title="Cek status & konfirmasi donasi">
        Masukkan kode referensi yang Anda terima saat mengisi formulir donasi untuk melihat status atau mengunggah bukti transfer.
      </PageHeader>
      <div className="container-page max-w-2xl py-10">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-start" noValidate>
          <Field label="Kode referensi" error={error} className="flex-1">
            <input
              className="input tabular uppercase"
              value={ref}
              onChange={(e) => {
                setRef(e.target.value)
                setError('')
              }}
              placeholder="RP261215-AB12CD34"
              autoComplete="off"
              spellCheck={false}
            />
          </Field>
          <button type="submit" className="btn-dark sm:mt-[1.75rem]">
            <Search className="h-4 w-4" aria-hidden /> Cek status
          </button>
        </form>

        {recent.length > 0 && (
          <section className="mt-10">
            <h2 className="text-base">Donasi dari perangkat ini</h2>
            <ul className="mt-3 divide-y divide-nila-100 rounded-xl border border-nila-100">
              {recent.map((r) => (
                <li key={r.ref}>
                  <Link to={`/donasi/status/${r.ref}`} className="flex items-center justify-between gap-3 p-4 hover:bg-nila-50">
                    <span>
                      <span className="tabular block font-semibold text-nila-900">{r.ref}</span>
                      <span className="text-sm text-slate-500">{r.programTitle || 'Donasi'}</span>
                    </span>
                    <span className="text-xs text-slate-400">{formatDate(r.at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-10 text-sm text-slate-500">
          Lupa kode referensi? Hubungi pengurus dengan menyebutkan nama, nominal, dan tanggal transfer. Belum berdonasi?{' '}
          <Link to="/donasi" className="font-semibold text-nila-600 underline underline-offset-2">Mulai berdonasi</Link>
        </p>
      </div>
    </>
  )
}
