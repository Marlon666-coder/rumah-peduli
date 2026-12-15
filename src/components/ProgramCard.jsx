import { Link } from 'react-router-dom'
import { ArrowUpRight, Users } from 'lucide-react'
import ProgressBar from './ProgressBar'
import ProgramCover from './ProgramCover'
import { formatRupiah, formatNumber, percent } from '@/lib/format'
import { PROGRAM_CATEGORIES } from '@/lib/constants'

export default function ProgramCard({ program }) {
  const done = program.status === 'completed'
  return (
    <article className="group flex h-full flex-col rounded-[2rem] bg-white p-3 ring-1 ring-nila-100 transition-shadow duration-300 hover:shadow-xl hover:shadow-nila-900/10">
      <Link to={`/program/${program.slug}`} className="relative block aspect-[16/11] overflow-hidden rounded-[1.6rem]" tabIndex={-1} aria-hidden>
        <ProgramCover program={program} illustrationClass="group-hover:-translate-y-2 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-nila-900 backdrop-blur">
          {PROGRAM_CATEGORIES[program.category] || 'Program'}
        </span>
        {done && <span className="absolute right-3 top-3 rounded-full bg-daun-600 px-3 py-1 text-xs font-semibold text-white">Selesai</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-xl leading-snug">
          <Link to={`/program/${program.slug}`} className="inline-flex items-start gap-1 hover:text-nila-600">
            {program.title}
            <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
          </Link>
        </h3>
        {program.summary && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{program.summary}</p>}

        <div className="mt-auto pt-6">
          <ProgressBar collected={program.collected} target={program.target} tone={done ? 'daun' : 'kunyit'} />
          <div className="mt-3 flex items-end justify-between gap-3 text-sm">
            <div>
              <p className="tabular font-bold text-nila-900">{formatRupiah(program.collected)}</p>
              <p className="text-xs text-slate-500">
                {program.target > 0 ? `${percent(program.collected, program.target)}% dari ${formatRupiah(program.target)}` : 'Tanpa batas target'}
              </p>
            </div>
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Users className="h-3.5 w-3.5" aria-hidden />
              {formatNumber(program.donors)} donatur
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}
