import { Link, useParams } from 'react-router-dom'
import { CalendarDays, Users } from 'lucide-react'
import ProgressBar from '@/components/ProgressBar'
import ProgramCover from '@/components/ProgramCover'
import Markdown from '@/components/Markdown'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getProgramBySlug } from '@/services/programs'
import { getRecentDonors } from '@/services/donations'
import { listPublicDocs } from '@/services/documentation'
import { daysLeft, formatDate, formatNumber, formatRupiah, percent } from '@/lib/format'
import { PROGRAM_CATEGORIES } from '@/lib/constants'

function Donors({ programId }) {
  const state = useAsync(() => getRecentDonors(programId, 15), [programId])
  if (state.loading) return <LoadingState label="Memuat donatur…" className="py-6" />
  if (state.error) return <ErrorState error={state.error} onRetry={state.reload} />
  if (!state.data.length) {
    return <p className="text-sm text-slate-500">Belum ada donasi terverifikasi untuk program ini.</p>
  }
  return (
    <ul className="divide-y divide-nila-100">
      {state.data.map((d, i) => (
        <li key={i} className="py-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-semibold text-nila-900">{d.display_name}</p>
            <p className="tabular text-sm font-semibold text-nila-900">{formatRupiah(d.amount)}</p>
          </div>
          {d.message && <p className="mt-1 text-sm text-slate-600">“{d.message}”</p>}
          <p className="mt-1 text-xs text-slate-400">{formatDate(d.verified_at)}</p>
        </li>
      ))}
    </ul>
  )
}

function Documentation({ programId }) {
  const state = useAsync(() => listPublicDocs({ programId, limit: 6 }), [programId])
  if (state.loading || state.error || !state.data.length) return null
  return (
    <section className="mt-12">
      <h2 className="text-xl">Dokumentasi penyaluran</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {state.data.map((d) => (
          <figure key={d.id} className="overflow-hidden rounded-lg bg-nila-50">
            <img src={d.image_url} alt={d.title} loading="lazy" className="aspect-square w-full object-cover" />
            <figcaption className="p-2 text-xs text-slate-600">{d.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export default function ProgramDetail() {
  const { slug } = useParams()
  const state = useAsync(() => getProgramBySlug(slug), [slug])
  useDocumentTitle(state.data?.title || 'Program')

  if (state.loading) return <LoadingState className="min-h-[50vh]" />
  if (state.error) return <div className="container-page py-12"><ErrorState error={state.error} onRetry={state.reload} /></div>
  const p = state.data
  if (!p) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Program tidak ditemukan" action={<Link to="/program" className="btn-dark">Lihat semua program</Link>}>
          Program mungkin sudah dihapus atau alamatnya salah.
        </EmptyState>
      </div>
    )
  }

  const left = daysLeft(p.end_date)
  const active = p.status === 'active'

  return (
    <div className="container-page py-10">
      <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
        <Link to="/program" className="hover:text-nila-700">Program</Link>
        <span className="mx-2" aria-hidden>/</span>
        <span className="text-slate-700">{PROGRAM_CATEGORIES[p.category]}</span>
      </nav>

      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <h1 className="text-3xl md:text-4xl">{p.title}</h1>
          {p.summary && <p className="mt-3 text-lg text-slate-600">{p.summary}</p>}
          <div className="mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-nila-100">
            <ProgramCover program={p} />
          </div>
          <div className="mt-8">
            <Markdown>{p.description}</Markdown>
          </div>
          <Documentation programId={p.id} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="panel p-6">
            <p className="tabular text-2xl font-extrabold text-nila-900">{formatRupiah(p.collected_amount)}</p>
            <p className="text-sm text-slate-500">
              {p.target_amount > 0 ? `terkumpul dari target ${formatRupiah(p.target_amount)}` : 'terkumpul'}
            </p>
            <div className="mt-4">
              <ProgressBar collected={p.collected_amount} target={p.target_amount} size="lg" tone={active ? 'kunyit' : 'daun'} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <p className="flex items-center gap-2 text-slate-600">
                <Users className="h-4 w-4" aria-hidden />
                {formatNumber(p.donor_count)} donatur
              </p>
              <p className="flex items-center justify-end gap-2 text-slate-600">
                <CalendarDays className="h-4 w-4" aria-hidden />
                {!active ? 'Program selesai' : left === null ? 'Tanpa batas waktu' : left >= 0 ? `${left} hari lagi` : 'Masa galang berakhir'}
              </p>
            </div>
            {p.target_amount > 0 && (
              <p className="mt-3 text-xs text-slate-500">{percent(p.collected_amount, p.target_amount)}% dari target tercapai</p>
            )}
            {active ? (
              <Link to={`/donasi/${p.slug}`} className="btn-primary mt-5 w-full py-3 text-base">
                Donasi untuk program ini
              </Link>
            ) : (
              <p className="mt-5 rounded-lg bg-daun-50 p-3 text-sm text-daun-700">Program ini sudah selesai dan tidak lagi menerima donasi.</p>
            )}
          </div>

          <div className="panel mt-6 p-6">
            <h2 className="text-base">Donatur terverifikasi</h2>
            <div className="mt-2">
              <Donors programId={p.id} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
