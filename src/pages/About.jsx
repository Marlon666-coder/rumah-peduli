import { Link } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { site } from '@/config/site'

export default function About() {
  useDocumentTitle('Tentang kami')
  const { about, contact, legal } = site
  return (
    <>
      <PageHeader title={`Tentang ${site.legalName}`}>{site.description}</PageHeader>
      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="text-2xl">Visi</h2>
          <p className="mt-3 max-w-prose text-lg leading-relaxed text-slate-700">{about.vision}</p>

          <h2 className="mt-10 text-2xl">Misi</h2>
          <ul className="mt-4 max-w-prose space-y-3">
            {about.missions.map((m) => (
              <li key={m} className="flex gap-3 text-slate-700">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-kunyit-500" aria-hidden />
                {m}
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-2xl">Cara kami menjaga amanah</h2>
          <div className="mt-4 max-w-prose space-y-3 text-slate-700">
            <p>Donasi hanya dihitung setelah pengurus mencocokkan dana yang masuk dengan mutasi rekening. Setiap pengeluaran, baik penyaluran maupun biaya operasional, dicatat dan ditampilkan di halaman laporan keuangan.</p>
            <p>Data pribadi penerima manfaat, yang sebagian besar adalah anak-anak, hanya dapat diakses pengurus dan tidak pernah ditampilkan ke publik.</p>
          </div>
          <Link to="/laporan" className="btn-dark mt-6">Lihat laporan keuangan</Link>
        </div>

        <aside className="panel h-fit p-6">
          <h2 className="text-lg">Kontak & legalitas</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {contact.address && <div><dt className="text-slate-500">Alamat</dt><dd className="text-nila-900">{contact.address}</dd></div>}
            {contact.phone && <div><dt className="text-slate-500">Telepon</dt><dd className="text-nila-900">{contact.phone}</dd></div>}
            {contact.email && <div><dt className="text-slate-500">Email</dt><dd className="text-nila-900">{contact.email}</dd></div>}
            {legal.deed && <div><dt className="text-slate-500">Akta pendirian</dt><dd className="text-nila-900">{legal.deed}</dd></div>}
            {legal.skKemenkumham && <div><dt className="text-slate-500">SK Kemenkumham</dt><dd className="text-nila-900">{legal.skKemenkumham}</dd></div>}
          </dl>
          {contact.whatsapp && (
            <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 w-full">
              Hubungi lewat WhatsApp
            </a>
          )}
        </aside>
      </div>
    </>
  )
}
