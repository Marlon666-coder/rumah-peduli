import Kawung from './Kawung'
import { asset } from '@/lib/asset'
import { PROGRAM_CATEGORIES } from '@/lib/constants'

/** Foto sampul program; bila belum ada foto, tampilkan motif kawung. */
export default function ProgramCover({ program, className = '' }) {
  if (program?.image) {
    return (
      <img
        src={asset(program.image)}
        alt={program.title}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }
  return (
    <div className={`relative flex h-full w-full items-end bg-nila-800 text-nila-500 ${className}`}>
      <Kawung className="absolute inset-0" size={44} />
      <span className="relative m-4 rounded-md bg-nila-900/80 px-2 py-1 text-xs font-semibold text-nila-100">
        {PROGRAM_CATEGORIES[program?.category] || 'Program'}
      </span>
    </div>
  )
}
