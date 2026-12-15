import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Banknote, BookOpen, Camera, HandCoins, HeartHandshake, LayoutDashboard, Landmark, LogOut, Menu, Newspaper, X, ExternalLink,
} from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import { useAuth } from '@/context/AuthContext'

const NAV = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/donasi', label: 'Donasi', icon: HandCoins },
  { to: '/admin/program', label: 'Program', icon: HeartHandshake },
  { to: '/admin/penerima', label: 'Penerima manfaat', icon: BookOpen },
  { to: '/admin/keuangan', label: 'Keuangan', icon: Banknote },
  { to: '/admin/berita', label: 'Berita & artikel', icon: Newspaper },
  { to: '/admin/dokumentasi', label: 'Dokumentasi', icon: Camera },
  { to: '/admin/rekening', label: 'Rekening bank', icon: Landmark },
]

function Sidebar({ onNavigate }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const logout = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }
  return (
    <div className="flex h-full flex-col bg-nila-950 text-nila-100">
      <Link to="/admin" className="flex items-center gap-2.5 px-5 py-5" onClick={onNavigate}>
        <LogoMark className="h-8 w-8" />
        <span className="leading-tight">
          <span className="block text-sm font-extrabold text-white">Rumah Peduli</span>
          <span className="block text-xs text-nila-300">Dashboard pengurus</span>
        </span>
      </Link>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Menu admin">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-nila-800 text-white' : 'text-nila-200 hover:bg-nila-900 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4 w-4" aria-hidden />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-nila-900 p-4 text-sm">
        <Link to="/" className="flex items-center gap-2 text-nila-200 hover:text-white">
          <ExternalLink className="h-4 w-4" aria-hidden /> Lihat website
        </Link>
        <p className="mt-3 truncate text-xs text-nila-300" title={user?.email}>{user?.email}</p>
        <button onClick={logout} className="mt-2 flex items-center gap-2 text-nila-200 hover:text-white">
          <LogOut className="h-4 w-4" aria-hidden /> Keluar
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="min-h-screen bg-kapas lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between bg-nila-950 px-4 py-3 lg:hidden">
        <Link to="/admin" className="flex items-center gap-2 text-sm font-bold text-white">
          <LogoMark className="h-7 w-7" /> Dashboard
        </Link>
        <button onClick={() => setOpen(true)} className="rounded-md p-2 text-white" aria-label="Buka menu admin">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu admin">
          <div className="absolute inset-0 bg-nila-950/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-md p-1.5 text-nila-200" aria-label="Tutup menu">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  )
}
