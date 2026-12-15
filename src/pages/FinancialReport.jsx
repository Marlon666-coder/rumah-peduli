import { useMemo, useState } from 'react'
import { FileText } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import EmptyState from '@/components/EmptyState'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatRupiah, formatRupiahShort } from '@/lib/format'
import { asset } from '@/lib/asset'
import { MONTHS } from '@/lib/constants'
import { finance, reports } from '@/data/content'

const years = Object.keys(finance).map(Number).sort((a, b) => b - a)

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

export default function FinancialReport() {
  useDocumentTitle('Laporan keuangan')
  const [year, setYear] = useState(years[0])
  const data = finance[year]

  const rows = useMemo(
    () =>
      MONTHS.map((_, i) => {
        const income = Number(data?.income?.[i]) || 0
        const distribution = Number(data?.distribution?.[i]) || 0
        const operational = Number(data?.operational?.[i]) || 0
        return { month: i + 1, income, distribution, operational, expense: distribution + operational }
      }),
    [data],
  )
  const total = rows.reduce(
    (a, r) => ({ income: a.income + r.income, distribution: a.distribution + r.distribution, operational: a.operational + r.operational }),
    { income: 0, distribution: 0, operational: 0 },
  )
  const expense = total.distribution + total.operational

  return (
    <>
      <PageHeader
        title="Laporan keuangan"
        aside={
          years.length > 1 ? (
            <label className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-nila-900">Tahun</span>
              <select className="input w-28" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </label>
          ) : null
        }
      >
        Rekap pemasukan, penyaluran, dan biaya operasional yayasan per bulan.
      </PageHeader>

      <div className="container-page py-10">
        {!data ? (
          <EmptyState title="Belum ada data laporan" />
        ) : (
          <>
            <dl className="grid gap-px overflow-hidden rounded-xl border border-nila-100 bg-nila-100 sm:grid-cols-3">
              <div className="bg-white p-5">
                <dt className="text-sm text-slate-500">Total pemasukan {year}</dt>
                <dd className="tabular mt-1 text-2xl font-extrabold text-nila-900">{formatRupiah(total.income)}</dd>
              </div>
              <div className="bg-white p-5">
                <dt className="text-sm text-slate-500">Total pengeluaran {year}</dt>
                <dd className="tabular mt-1 text-2xl font-extrabold text-nila-900">{formatRupiah(expense)}</dd>
                <dd className="mt-1 text-xs text-slate-500">Penyaluran {formatRupiahShort(total.distribution)} dan operasional {formatRupiahShort(total.operational)}</dd>
              </div>
              <div className="bg-white p-5">
                <dt className="text-sm text-slate-500">Selisih tahun {year}</dt>
                <dd className={`tabular mt-1 text-2xl font-extrabold ${total.income - expense >= 0 ? 'text-daun-700' : 'text-red-700'}`}>{formatRupiah(total.income - expense)}</dd>
                <dd className="mt-1 text-xs text-slate-500">Dana yang belum disalurkan pada tahun ini</dd>
              </div>
            </dl>

            <section className="panel mt-8 p-5">
              <h2 className="text-lg">Arus dana per bulan</h2>
              <div className="mt-4"><MonthlyChart rows={rows} /></div>
              <div className="mt-6 overflow-x-auto">
                <table className="table-base tabular">
                  <caption className="sr-only">Rekap per bulan tahun {year}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Bulan</th>
                      <th scope="col" className="text-right">Pemasukan</th>
                      <th scope="col" className="text-right">Penyaluran</th>
                      <th scope="col" className="text-right">Operasional</th>
                      <th scope="col" className="text-right">Selisih</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.month}>
                        <th scope="row" className="!border-b !border-nila-50 !bg-white px-3 py-2.5 font-medium text-nila-900">{MONTHS[r.month - 1]}</th>
                        <td className="text-right">{formatRupiah(r.income)}</td>
                        <td className="text-right">{formatRupiah(r.distribution)}</td>
                        <td className="text-right">{formatRupiah(r.operational)}</td>
                        <td className={`text-right font-semibold ${r.income - r.expense < 0 ? 'text-red-700' : 'text-nila-900'}`}>{formatRupiah(r.income - r.expense)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {reports.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg">Dokumen laporan resmi</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {reports.map((r) => (
                <li key={r.file} className="panel flex gap-4 p-4">
                  <FileText className="h-6 w-6 shrink-0 text-nila-600" aria-hidden />
                  <div className="flex-1">
                    <p className="font-semibold text-nila-900">{r.title}</p>
                    <p className="text-sm text-slate-500">{r.period}</p>
                    <a href={asset(r.file)} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-3">Unduh dokumen</a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
