import { Outlet } from 'react-router-dom'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function PublicLayout() {
  // Tautan "#konten" biasa akan dibaca HashRouter sebagai rute,
  // jadi fokus dipindahkan lewat JavaScript.
  const skipToContent = () => {
    const main = document.getElementById('konten')
    main?.focus()
    main?.scrollIntoView()
  }
  return (
    <div className="flex min-h-screen flex-col">
      <button
        onClick={skipToContent}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Lewati ke konten
      </button>
      <Navbar />
      <main id="konten" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
