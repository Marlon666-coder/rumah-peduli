import { useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import PostCard from '@/components/PostCard'
import Reveal from '@/components/Reveal'
import EmptyState from '@/components/EmptyState'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { POST_CATEGORIES } from '@/lib/constants'
import { posts } from '@/data/content'

export default function News() {
  useDocumentTitle('Kabar & artikel')
  const [params, setParams] = useSearchParams()
  const category = params.get('kategori') || ''
  const list = posts.filter((p) => !category || p.category === category).sort((a, b) => b.date.localeCompare(a.date))

  const tab = (key, label) => (
    <button
      key={key || 'semua'}
      onClick={() => setParams(key ? { kategori: key } : {}, { replace: true })}
      aria-pressed={category === key}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${category === key ? 'bg-nila-900 text-white' : 'text-slate-600 ring-1 ring-nila-200 hover:text-nila-900'}`}
    >
      {label}
    </button>
  )

  return (
    <>
      <PageHeader title="Kabar & artikel">Cerita penyaluran, kegiatan anak binaan, dan tulisan dari pengurus yayasan.</PageHeader>
      <div className="container-page py-12">
        <div className="flex flex-wrap gap-2">
          {tab('', 'Semua')}
          {Object.entries(POST_CATEGORIES).map(([k, v]) => tab(k, v))}
        </div>
        <div className="mt-10">
          {list.length === 0 ? (
            <EmptyState title="Belum ada tulisan">Kabar terbaru akan tampil di sini.</EmptyState>
          ) : (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((post, i) => <Reveal key={post.slug} delay={(i % 3) * 100}><PostCard post={post} /></Reveal>)}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
