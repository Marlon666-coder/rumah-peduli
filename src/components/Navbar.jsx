import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'

const LINKS = [
  { to: '/program', label: 'Program' },
  { to: '/laporan', label: 'Laporan keuangan' },
  { to: '/berita', label: 'Kabar' },
  { to: '/galeri', label: 'Dokumentasi' },
  { to: '/tentang', label: 'Tentang kami' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'text-nila-900 bg-nila-50' : 'text-slate-600 hover:text-nila-900'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-nila-100 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Beranda Rumah Peduli">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link to="/konfirmasi" className="btn-ghost">
            Cek donasi
          </Link>
          <Link to="/donasi" className="btn-primary">
            Donasi sekarang
          </Link>
        </div>

        <button
          className="btn-ghost -mr-2 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t border-nila-100 bg-white lg:hidden" aria-label="Navigasi seluler">
          <div className="container-page flex flex-col gap-1 py-3">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
            <NavLink to="/konfirmasi" className={linkClass}>
              Cek status donasi
            </NavLink>
            <Link to="/donasi" className="btn-primary mt-2">
              Donasi sekarang
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
