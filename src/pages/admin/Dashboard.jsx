import { Link } from 'react-router-dom'
import { CheckCircle2, Circle } from 'lucide-react'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import StatusBadge from '@/components/StatusBadge'
import { ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { adminDonationCounts, adminListDonations } from '@/services/donations'
import { getPublicStats } from '@/services/finance'
import { adminListBankAccounts } from '@/services/bankAccounts'
import { adminListPrograms } from '@/services/programs'
import { formatDateTime, formatNumber, formatRupiah } from '@/lib/format'
import { DONATION_STATUS } from '@/lib/constants'

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const state = useAsync(async () => {
    const [stats, counts, pending, banks, programs] = await Promise.all([
      getPublicStats(),
      adminDonationCounts(),
      adminListDonations({ status: 'pending', pageSize: 6 }),
      adminListBankAccounts(),
      adminListPrograms(),
    ])
    return { stats, counts, pending: pending.rows, banks, programs }
  }, [])

  if (state.loading) return <LoadingState />
  if (state.error) return <ErrorState error={state.error} onRetry={state.reload} />
  const { stats, counts, pending, banks, programs } = state.data

  const setup = [
    { done: banks.some((b) => b.is_active), label: 'Tambahkan rekening bank aktif', to: '/admin/rekening' },
    { done: programs.some((p) => p.status === 'active'), label: 'Aktifkan minimal satu program', to: '/admin/program' },
    { done: programs.some((p) => p.cover_url), label: 'Unggah foto sampul program', to: '/admin/program' },
  ]
  const setupDone = setup.every((s) => s.done)

  const cards = [
    { label: 'Menunggu verifikasi', value: formatNumber(counts.pending), to: '/admin/donasi', highlight: counts.pending > 0 },
    { label: 'Total terkumpul (terverifikasi)', value: formatRupiah(stats?.total_collected) },
    { label: 'Total tersalurkan', value: formatRupiah(stats?.total_distributed) },
    { label: 'Penerima manfaat aktif', value: formatNumber(stats?.active_beneficiaries), to: '/admin/penerima' },
  ]

  return (
    <>
      <AdminPageHeader title="Ringkasan" description="Kondisi donasi dan penyaluran saat ini." />

      {!setupDone && (
        <section className="panel mb-6 p-5">
          <h2 className="text-base">Persiapan sebelum menerima donasi</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {setup.map((s) => (
              <li key={s.label} className="flex items-center gap-2">
                {s.done ? <CheckCircle2 className="h-4 w-4 text-daun-600" aria-hidden /> : <Circle className="h-4 w-4 text-slate-300" aria-hidden />}
                {s.done ? <span className="text-slate-500 line-through">{s.label}</span> : <Link to={s.to} className="font-medium text-nila-700 underline underline-offset-2">{s.label}</Link>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const body = (
            <>
              <p className="text-sm text-slate-500">{c.label}</p>
              <p className={`tabular mt-1 text-2xl font-extrabold ${c.highlight ? 'text-kunyit-700' : 'text-nila-900'}`}>{c.value}</p>
            </>
          )
          return c.to ? (
            <Link key={c.label} to={c.to} className={`panel block p-5 hover:border-nila-300 ${c.highlight ? 'border-kunyit-400' : ''}`}>{body}</Link>
          ) : (
            <div key={c.label} className="panel p-5">{body}</div>
          )
        })}
      </div>

      <section className="panel mt-6">
        <div className="flex items-center justify-between border-b border-nila-100 px-5 py-4">
          <h2 className="text-base">Donasi menunggu verifikasi</h2>
          <Link to="/admin/donasi" className="text-sm font-semibold text-nila-600">Kelola donasi</Link>
        </div>
        {pending.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">Tidak ada donasi yang menunggu verifikasi.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Waktu</th><th>Kode</th><th>Donatur</th><th className="text-right">Transfer</th><th>Bukti</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((d) => (
                  <tr key={d.id}>
                    <td className="whitespace-nowrap text-slate-600">{formatDateTime(d.created_at)}</td>
                    <td className="tabular whitespace-nowrap font-medium"><Link className="text-nila-700 hover:underline" to={`/admin/donasi?ref=${d.reference_code}`}>{d.reference_code}</Link></td>
                    <td>{d.donor_name}</td>
                    <td className="tabular whitespace-nowrap text-right">{formatRupiah(d.transfer_amount)}</td>
                    <td>{d.proof_path ? 'Ada' : <span className="text-slate-400">Belum</span>}</td>
                    <td><StatusBadge status={d.status}>{DONATION_STATUS[d.status]}</StatusBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
