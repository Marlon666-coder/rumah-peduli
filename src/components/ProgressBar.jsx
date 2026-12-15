import { percent } from '@/lib/format'

export default function ProgressBar({ collected, target, size = 'md', tone = 'kunyit' }) {
  const p = percent(collected, target)
  const h = size === 'lg' ? 'h-3' : size === 'sm' ? 'h-1.5' : 'h-2'
  const fill = tone === 'daun' ? 'bg-daun-600' : 'bg-kunyit-500'
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-nila-100 ${h}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={p}
      aria-label={`Terkumpul ${p} persen dari target`}
    >
      <div className={`h-full rounded-full ${fill} transition-[width] duration-700`} style={{ width: `${Math.max(p, p > 0 ? 2 : 0)}%` }} />
    </div>
  )
}
