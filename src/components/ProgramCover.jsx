import Kawung from './Kawung'
import Illustration, { TONES } from './Illustration'
import { asset } from '@/lib/asset'

/** Sampul program: foto bila ada, selain itu ilustrasi di atas warna latar. */
export default function ProgramCover({ program, className = '', illustrationClass = '' }) {
  if (program?.image) {
    return <img src={asset(program.image)} alt={program.title} loading="lazy" className={`h-full w-full object-cover ${className}`} />
  }
  return (
    <div className={`relative h-full w-full overflow-hidden ${TONES[program?.tone] || 'bg-nila-800'} ${className}`}>
      <Kawung className="absolute inset-0 text-white/30" size={42} />
      {program?.illustration && (
        <Illustration
          name={program.illustration}
          alt=""
          className={`absolute bottom-0 left-1/2 h-[88%] w-auto -translate-x-1/2 transition-transform duration-500 ${illustrationClass}`}
        />
      )}
    </div>
  )
}
