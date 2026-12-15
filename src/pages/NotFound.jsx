import { Link } from 'react-router-dom'
import Kawung from '@/components/Kawung'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Halaman tidak ditemukan')
  return (
    <section className="relative overflow-hidden">
      <Kawung className="pointer-events-none absolute inset-0 text-nila-100" size={64} />
      <div className="container-page relative flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <p className="tabular text-6xl font-extrabold text-nila-200">404</p>
        <h1 className="mt-4 text-2xl">Halaman tidak ditemukan</h1>
        <p className="mt-2 max-w-md text-slate-600">Alamat yang Anda buka tidak ada atau sudah dipindahkan.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/" className="btn-dark">Ke beranda</Link>
          <Link to="/program" className="btn-outline">Lihat program</Link>
        </div>
      </div>
    </section>
  )
}
