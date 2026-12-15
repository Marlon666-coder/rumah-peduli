import { useEffect, useMemo, useState } from 'react'
import { FileText } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getFinanceSummary, getFinanceYears, listPublicEntries, listPublishedReports } from '@/services/finance'
import { formatDate, formatRupiah, formatRupiahShort } from '@/lib/format'
import { FINANCE_TYPES, MONTHS } from '@/lib/constants'

function MonthlyChart({ rows }) {
  const max = Math.max(1, ...rows.map((r) => Math.max(r.income, r.expense)))
  return (
    <div>
      <div className="flex items-center gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-nila-700" aria-hidden /> Masuk</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-kunyit-500" aria-hidden /> Keluar</span>
      </div>
      <div className="mt-4 grid h-48 grid-cols-12 items-end gap-1.5 sm:gap-3" aria-hidden>
        {rows.map((r) => (
          <div key={r.month} className="flex h-full flex-col justify-end">
            <div className="flex h-full items-end justify-center gap-0.5">
              <div className="w-1/2 max-w-[14px] rounded-t bg-nila-700" style={{ height: `${(r.income / max) * 100}%` }} title={`Masuk ${formatRupiah(r.income)}`} />
              <div className="w-1/2 max-w-[14px] rounded-t bg-kunyit-500" style={{ height: `${(r.expense / max) * 100}%` }} title={`Keluar ${formatRupiah(r.expense)}`} />
            </div>
            <p className="mt-1.5 text-center text-[10px] text-slate-500 sm:text-xs">{MONTHS[r.month - 1].slice(0, 3)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function YearReport({ year }) {
  const summary = useAsync(() => getFinanceSummary(year), [year])
  const entries = useAsync(() => listPublicEntries(year), [year])

  const rows = useMemo(
    () =>
      (summary.data || []).map((m) => {
        const donation = Number(m.donation_income)
        const other = Number(m.other_income)
        const distribution = Number(m.distribution)
        const operational = Number(m.operational)
        return { month: m.month, donation, other, distribution, operational, income: donation + other, expense: distribution + operational }
      }),
    [summary.data],
  )
  const total = rows.reduce(
    (a, r) => ({
      donation: a.donation + r.donation,
      other: a.other + r.other,
      distribution: a.distribution + r.distribution,
      operational: a.operational + r.operational,
    }),
    { donation: 0, other: 0, distribution: 0, operational: 0 },
  )
  const income = total.donation + total.other
  const expense = total.distribution + total.operational

  if (summary.loading) return <LoadingState />
  if (summary.error) return <ErrorState error={summary.error} onRetry={summary.reload} />

  return (
    <>
      <dl className="grid gap-px overflow-hidden rounded-xl border border-nila-100 bg-nila-100 sm:grid-cols-3">
        <div className="bg-white p-5">
          <dt className="text-sm text-slate-500">Total pemasukan {year}</dt>
          <dd className="tabular mt-1 text-2xl font-extrabold text-nila-900">{formatRupiah(income)}</dd>
          <dd className="mt-1 text-xs text-slate-500">Donasi terverifikasi {formatRupiahShort(total.donation)} dan pemasukan lain {formatRupiahShort(total.other)}</dd>
        </div>
        <div className="bg-white p-5">
          <dt className="text-sm text-slate-500">Total pengeluaran {year}</dt>
          <dd className="tabular mt-1 text-2xl font-extrabold text-nila-900">{formatRupiah(expense)}</dd>
          <dd className="mt-1 text-xs text-slate-500">Penyaluran {formatRupiahShort(total.distribution)} dan operasional {formatRupiahShort(total.operational)}</dd>
        </div>
        <div className="bg-white p-5">
          <dt className="text-sm text-slate-500">Selisih tahun {year}</dt>
          <dd className={`tabular mt-1 text-2xl font-extrabold ${income - expense >= 0 ? 'text-daun-700' : 'text-red-700'}`}>{formatRupiah(income - expense)}</dd>
          <dd className="mt-1 text-xs text-slate-500">Dana yang belum disalurkan pada tahun ini</dd>
        </div>
      </dl>

      <section className="panel mt-8 p-5">
        <h2 className="text-lg">Arus dana per bulan</h2>
        <div className="mt-4">
          <MonthlyChart rows={rows} />
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="table-base tabular">
            <caption className="sr-only">Rekap pemasukan dan pengeluaran per bulan tahun {year}</caption>
            <thead>
              <tr>
                <th scope="col">Bulan</th>
                <th scope="col" className="text-right">Donasi</th>
                <th scope="col" className="text-right">Pemasukan lain</th>
                <th scope="col" className="text-right">Penyaluran</th>
                <th scope="col" className="text-right">Operasional</th>
                <th scope="col" className="text-right">Selisih</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month}>
                  <th scope="row" className="!border-b !border-nila-50 !bg-white px-3 py-2.5 font-medium text-nila-900">{MONTHS[r.month - 1]}</th>
                  <td className="text-right">{formatRupiah(r.donation)}</td>
                  <td className="text-right">{formatRupiah(r.other)}</td>
                  <td className="text-right">{formatRupiah(r.distribution)}</td>
                  <td className="text-right">{formatRupiah(r.operational)}</td>
                  <td className={`text-right font-semibold ${r.income - r.expense < 0 ? 'text-red-700' : 'text-nila-900'}`}>{formatRupiah(r.income - r.expense)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg">Rincian penyaluran dan biaya</h2>
        <p className="mt-1 text-sm text-slate-500">Nama penerima manfaat tidak ditampilkan untuk melindungi privasi mereka.</p>
        <div className="mt-4">
          {entries.loading ? (
            <LoadingState />
          ) : entries.error ? (
            <ErrorState error={entries.error} onRetry={entries.reload} />
          ) : entries.data.length === 0 ? (
            <EmptyState title={`Belum ada catatan kas untuk tahun ${year}`} />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-nila-100">
              <table className="table-base">
                <thead>
                  <tr>
                    <th scope="col">Tanggal</th>
                    <th scope="col">Jenis</th>
                    <th scope="col">Keterangan</th>
                    <th scope="col" className="text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.data.map((e) => (
                    <tr key={e.id}>
                      <td className="whitespace-nowrap text-slate-600">{formatDate(e.entry_date, { month: 'short' })}</td>
                      <td className="whitespace-nowrap">{FINANCE_TYPES[e.entry_type]}</td>
                      <td>
                        <p className="font-medium text-nila-900">{e.category}</p>
                        {(e.programs?.title || e.description) && (
                          <p className="text-xs text-slate-500">{[e.programs?.title, e.description].filter(Boolean).join('. ')}</p>
                        )}
                      </td>
                      <td className={`tabular whitespace-nowrap text-right font-semibold ${e.entry_type === 'income' ? 'text-daun-700' : 'text-nila-900'}`}>
                        {e.entry_type === 'income' ? '+' : '−'}{formatRupiah(e.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function Documents() {
  const state = useAsync(listPublishedReports, [])
  if (state.loading || state.error || !state.data.length) return null
  return (
    <section className="mt-12">
      <h2 className="text-lg">Dokumen laporan resmi</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {state.data.map((r) => (
          <li key={r.id} className="panel flex gap-4 p-4">
            <FileText className="h-6 w-6 shrink-0 text-nila-600" aria-hidden />
            <div className="flex-1">
              <p className="font-semibold text-nila-900">{r.title}</p>
              <p className="text-sm text-slate-500">{r.period_label}</p>
              {r.summary && <p className="mt-2 text-sm text-slate-600">{r.summary}</p>}
              {r.file_url && (
                <a href={r.file_url} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-3">
                  Unduh dokumen
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function FinancialReport() {
  useDocumentTitle('Laporan keuangan')
  const years = useAsync(getFinanceYears, [])
  const [year, setYear] = useState(null)

  useEffect(() => {
    if (years.data?.length && !year) setYear(years.data[0])
  }, [years.data, year])

  return (
    <>
      <PageHeader
        title="Laporan keuangan"
        aside={
          years.data?.length ? (
            <label className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-nila-900">Tahun</span>
              <select className="input w-28" value={year ?? ''} onChange={(e) => setYear(Number(e.target.value))}>
                {years.data.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>
          ) : null
        }
      >
        Semua angka diambil langsung dari database yayasan: donasi yang sudah diverifikasi, pemasukan lain, penyaluran, dan biaya operasional.
      </PageHeader>
      <div className="container-page py-10">
        {years.loading ? (
          <LoadingState />
        ) : years.error ? (
          <ErrorState error={years.error} onRetry={years.reload} />
        ) : year ? (
          <YearReport year={year} />
        ) : null}
        <Documents />
      </div>
    </>
  )
}
