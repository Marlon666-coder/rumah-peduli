import { site } from '@/config/site'

export function LogoMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#1E2A5A" />
      {/* atap rumah */}
      <path d="M8 19 20 9l12 10" fill="none" stroke="#E8A317" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* bunga kawung di dalam rumah */}
      <g fill="#F6F7FB">
        <ellipse cx="16.6" cy="22.6" rx="3.6" ry="2" transform="rotate(45 16.6 22.6)" />
        <ellipse cx="23.4" cy="22.6" rx="3.6" ry="2" transform="rotate(-45 23.4 22.6)" />
        <ellipse cx="16.6" cy="29.4" rx="3.6" ry="2" transform="rotate(-45 16.6 29.4)" />
        <ellipse cx="23.4" cy="29.4" rx="3.6" ry="2" transform="rotate(45 23.4 29.4)" />
      </g>
      <circle cx="20" cy="26" r="1.2" fill="#E8A317" />
    </svg>
  )
}

export default function Logo({ light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className={`block text-[1.05rem] font-extrabold tracking-tight ${light ? 'text-white' : 'text-nila-900'}`}>
          {site.name}
        </span>
        <span className={`mt-0.5 block text-[0.7rem] font-medium ${light ? 'text-nila-200' : 'text-slate-500'}`}>
          Yayasan sosial &amp; santunan
        </span>
      </span>
    </span>
  )
}
