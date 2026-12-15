import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from './Logo'
import Kawung from './Kawung'
import { site } from '@/config/site'

export default function Footer() {
  const { contact, social, legal } = site
  const socials = Object.entries(social).filter(([, url]) => url)
  return (
    <footer className="relative overflow-hidden bg-nila-950 text-nila-200">
      <Kawung className="pointer-events-none absolute inset-0 text-nila-900" size={64} />
      <div className="container-page relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-nila-200">{site.description}</p>
          {(legal.deed || legal.skKemenkumham) && (
            <p className="mt-4 text-xs text-nila-300">
              {legal.deed}
              {legal.deed && legal.skKemenkumham && <br />}
              {legal.skKemenkumham}
            </p>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Jelajahi</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/program">Program santunan</Link></li>
            <li><Link className="hover:text-white" to="/donasi">Berdonasi</Link></li>
            <li><Link className="hover:text-white" to="/konfirmasi">Cek status donasi</Link></li>
            <li><Link className="hover:text-white" to="/laporan">Laporan keuangan</Link></li>
            <li><Link className="hover:text-white" to="/berita">Kabar &amp; artikel</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Hubungi kami</p>
          <ul className="mt-3 space-y-3 text-sm">
            {contact.address && (
              <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{contact.address}</li>
            )}
            {contact.phone && (
              <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{contact.phone}</li>
            )}
            {contact.email && (
              <li className="flex gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <a className="hover:text-white" href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
            )}
            {contact.whatsapp && (
              <li>
                <a className="btn-primary btn-sm" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  Chat WhatsApp
                </a>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-white">{name}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="relative border-t border-nila-900">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-nila-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName}</p>
          <Link to="/admin" className="hover:text-white">Masuk pengurus</Link>
        </div>
      </div>
    </footer>
  )
}
