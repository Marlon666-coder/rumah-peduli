import { useId } from 'react'

/**
 * Motif kawung (empat buah kolang-kaling yang menyilang), motif batik
 * klasik Jawa. Dipakai sebagai tekstur latar pada area utama.
 */
export default function Kawung({ className = '', color = 'currentColor', size = 56, opacity = 1 }) {
  const id = useId().replace(/:/g, '')
  const s = size
  const c = s / 2
  const rx = s * 0.2
  const ry = s * 0.11
  const off = s * 0.17
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={`kawung-${id}`} width={s} height={s} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color} strokeWidth="1.2" opacity={opacity}>
            <ellipse cx={c - off} cy={c - off} rx={rx} ry={ry} transform={`rotate(45 ${c - off} ${c - off})`} />
            <ellipse cx={c + off} cy={c - off} rx={rx} ry={ry} transform={`rotate(-45 ${c + off} ${c - off})`} />
            <ellipse cx={c - off} cy={c + off} rx={rx} ry={ry} transform={`rotate(-45 ${c - off} ${c + off})`} />
            <ellipse cx={c + off} cy={c + off} rx={rx} ry={ry} transform={`rotate(45 ${c + off} ${c + off})`} />
            <circle cx={c} cy={c} r={s * 0.035} fill={color} stroke="none" />
            <circle cx="0" cy="0" r={s * 0.05} />
            <circle cx={s} cy="0" r={s * 0.05} />
            <circle cx="0" cy={s} r={s * 0.05} />
            <circle cx={s} cy={s} r={s * 0.05} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#kawung-${id})`} />
    </svg>
  )
}
