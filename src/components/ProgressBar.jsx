import { percent } from '@/lib/format'
import { useInView } from './Reveal'

export default function ProgressBar({ collected, target, size = 'md', tone = 'kunyit', track = 'bg-nila-100' }) {
  const [ref, inView] = useInView({ threshold: 0.3 })
  const p = percent(collected, target)
  const h = size === 'lg' ? 'h-3' : size === 'sm' ? 'h-1.5' : 'h-2'
  const fill = tone === 'daun' ? 'bg-daun-600' : tone === 'nila' ? 'bg-nila-700' : 'bg-kunyit-500'
  return (
    <div
      ref={ref}
      className={`w-full overflow-hidden rounded-full ${track} ${h}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={p}
      aria-label={`Terkumpul ${p} persen dari target`}
    >
      <div
        className={`h-full rounded-full ${fill} transition-[width] duration-[1400ms] ease-out`}
        style={{ width: inView ? `${Math.max(p, p > 0 ? 2 : 0)}%` : '0%' }}
      />
    </div>
  )
}
