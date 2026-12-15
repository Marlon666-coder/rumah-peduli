/** Teks berjalan tanpa henti. Berhenti saat diarahkan kursor. */
export default function Marquee({ items, className = '' }) {
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden}>
      {items.map((t, i) => (
        <li key={i} className="flex items-center gap-10 whitespace-nowrap">
          <span>{t}</span>
          <svg viewBox="0 0 20 20" className="h-6 w-6" aria-hidden>
            <g fill="currentColor"><circle cx="10" cy="10" r="1.6" />
              <ellipse cx="6.5" cy="6.5" rx="4.2" ry="2.3" transform="rotate(45 6.5 6.5)" />
              <ellipse cx="13.5" cy="6.5" rx="4.2" ry="2.3" transform="rotate(-45 13.5 6.5)" />
              <ellipse cx="6.5" cy="13.5" rx="4.2" ry="2.3" transform="rotate(-45 6.5 13.5)" />
              <ellipse cx="13.5" cy="13.5" rx="4.2" ry="2.3" transform="rotate(45 13.5 13.5)" />
            </g>
          </svg>
        </li>
      ))}
    </ul>
  )
  return (
    <div className={`group flex overflow-hidden ${className}`}>
      <div className="flex animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
