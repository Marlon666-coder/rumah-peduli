import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import ProgressBar from './ProgressBar'
import ProgramCover from './ProgramCover'
import { formatRupiah, formatNumber, percent } from '@/lib/format'
import { PROGRAM_CATEGORIES } from '@/lib/constants'

export default function ProgramCard({ program }) {
  const done = program.status === 'completed'
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-nila-100 bg-white">
      <Link to={`/program/${program.slug}`} className="block aspect-[16/10] overflow-hidden bg-nila-100">
        <ProgramCover program={program} className="transition-transform duration-500 group-hover:scale-[1.02]" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-nila-600">
          {PROGRAM_CATEGORIES[program.category] || 'Program'}
          {done && <span className="ml-2 rounded bg-daun-100 px-1.5 py-0.5 text-daun-700">Selesai</span>}
        </p>
        <h3 className="mt-1.5 text-lg leading-snug">
          <Link to={`/program/${program.slug}`} className="hover:text-nila-600">
            {program.title}
          </Link>
        </h3>
        {program.summary && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{program.summary}</p>}

        <div className="mt-auto pt-5">
          <ProgressBar collected={program.collected_amount} target={program.target_amount} tone={done ? 'daun' : 'kunyit'} />
          <div className="mt-2.5 flex items-end justify-between gap-3 text-sm">
            <div>
              <p className="tabular font-bold text-nila-900">{formatRupiah(program.collected_amount)}</p>
              <p className="text-xs text-slate-500">
                {program.target_amount > 0
                  ? `${percent(program.collected_amount, program.target_amount)}% dari ${formatRupiah(program.target_amount)}`
                  : 'Tanpa batas target'}
              </p>
            </div>
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Users className="h-3.5 w-3.5" aria-hidden />
              {formatNumber(program.donor_count)} donatur
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}
