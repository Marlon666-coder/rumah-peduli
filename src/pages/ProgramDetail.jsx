import { Link, useParams } from 'react-router-dom'
import { CalendarDays, Users } from 'lucide-react'
import ProgressBar from '@/components/ProgressBar'
import ProgramCover from '@/components/ProgramCover'
import EmptyState from '@/components/EmptyState'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { daysLeft, formatNumber, formatRupiah, percent } from '@/lib/format'
import { PROGRAM_CATEGORIES } from '@/lib/constants'
import { programs } from '@/data/content'

export default function ProgramDetail() {
  const { slug } = useParams()
  const p = programs.find((x) => x.slug === slug)
  useDocumentTitle(p?.title || 'Program tidak ditemukan')

  if (!p) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Program tidak ditemukan" action={<Link to="/program" className="btn-dark">Lihat semua program</Link>}>
          Program mungkin sudah dihapus atau alamatnya salah.
        </EmptyState>
      </div>
    )
  }

  const left = daysLeft(p.endDate)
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
          <h1 className="text-4xl leading-[1.05] md:text-6xl">{p.title}</h1>
          {p.summary && <p className="mt-3 text-lg text-slate-600">{p.summary}</p>}
          <div className="mt-6 aspect-[16/9] overflow-hidden rounded-[2rem] bg-nila-100">
            <ProgramCover program={p} />
          </div>
          <div className="prose-rp mt-8">
            {(p.description || []).map((para, i) => <p key={i}>{para}</p>)}
            {p.uses?.length > 0 && (
              <>
                <h2>Penggunaan dana</h2>
                <ul>{p.uses.map((u) => <li key={u}>{u}</li>)}</ul>
              </>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[2rem] bg-white p-6 ring-1 ring-nila-100">
            <p className="tabular text-2xl font-extrabold text-nila-900">{formatRupiah(p.collected)}</p>
            <p className="text-sm text-slate-500">{p.target > 0 ? `terkumpul dari target ${formatRupiah(p.target)}` : 'terkumpul'}</p>
            <div className="mt-4">
              <ProgressBar collected={p.collected} target={p.target} size="lg" tone={active ? 'kunyit' : 'daun'} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <p className="flex items-center gap-2 text-slate-600">
                <Users className="h-4 w-4" aria-hidden /> {formatNumber(p.donors)} donatur
              </p>
              <p className="flex items-center justify-end gap-2 text-slate-600">
                <CalendarDays className="h-4 w-4" aria-hidden />
                {!active ? 'Program selesai' : left === null ? 'Tanpa batas waktu' : left >= 0 ? `${left} hari lagi` : 'Masa galang berakhir'}
              </p>
            </div>
            {p.target > 0 && <p className="mt-3 text-xs text-slate-500">{percent(p.collected, p.target)}% dari target tercapai</p>}
            {active ? (
              <Link to={`/donasi?program=${p.slug}`} className="btn-primary mt-5 w-full rounded-full py-3 text-base">Donasi untuk program ini</Link>
            ) : (
              <p className="mt-5 rounded-lg bg-daun-50 p-3 text-sm text-daun-700">Program ini sudah selesai. Terima kasih kepada semua donatur.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
