import { HashRouter, Route, Routes } from 'react-router-dom'
import PublicLayout from '@/layouts/PublicLayout'
import ScrollToTop from '@/components/ScrollToTop'

import Home from '@/pages/Home'
import Programs from '@/pages/Programs'
import ProgramDetail from '@/pages/ProgramDetail'
import Donate from '@/pages/Donate'
import FinancialReport from '@/pages/FinancialReport'
import News from '@/pages/News'
import NewsDetail from '@/pages/NewsDetail'
import Gallery from '@/pages/Gallery'
import About from '@/pages/About'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    // HashRouter: URL berbentuk /rumah-peduli/#/program sehingga refresh
    // halaman tidak menghasilkan 404 di GitHub Pages.
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="program" element={<Programs />} />
          <Route path="program/:slug" element={<ProgramDetail />} />
          <Route path="donasi" element={<Donate />} />
          <Route path="laporan" element={<FinancialReport />} />
          <Route path="berita" element={<News />} />
          <Route path="berita/:slug" element={<NewsDetail />} />
          <Route path="galeri" element={<Gallery />} />
          <Route path="tentang" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
