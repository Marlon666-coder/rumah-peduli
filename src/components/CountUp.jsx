import { useEffect, useState } from 'react'
import { useInView } from './Reveal'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Angka yang berhitung naik saat terlihat di layar. */
export default function CountUp({ value, format = (n) => n.toLocaleString('id-ID'), duration = 1600, className = '' }) {
  const [ref, inView] = useInView({ threshold: 0.4 })
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return undefined
    if (reduced()) {
      setN(value)
      return undefined
    }
    let raf
    const start = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setN(Math.round(value * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration])

  return (
    <span ref={ref} className={`tabular ${className}`} aria-label={format(value)}>
      <span aria-hidden>{format(n)}</span>
    </span>
  )
}
