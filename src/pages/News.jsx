import { Link, useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import Kawung from '@/components/Kawung'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { listPublishedPosts } from '@/services/posts'
import { formatDate } from '@/lib/format'
import { POST_CATEGORIES } from '@/lib/constants'

export default function News() {
  useDocumentTitle('Kabar & artikel')
  const [params, setParams] = useSearchParams()
  const category = params.get('kategori') || ''
  const state = useAsync(() => listPublishedPosts({ category: category || undefined }), [category])

  const tab = (key, label) => (
    <button
      key={key || 'semua'}
      onClick={() => setParams(key ? { kategori: key } : {}, { replace: true })}
      aria-pressed={category === key}
      className={`border-b-2 px-1 pb-2 text-sm font-semibold ${category === key ? 'border-kunyit-500 text-nila-900' : 'border-transparent text-slate-500 hover:text-nila-800'}`}
    >
      {label}
    </button>
  )

  return (
    <>
      <PageHeader title="Kabar & artikel">Cerita penyaluran, kegiatan anak binaan, dan tulisan dari pengurus yayasan.</PageHeader>
      <div className="container-page py-10">
        <div className="flex gap-6 border-b border-nila-100">
          {tab('', 'Semua')}
          {Object.entries(POST_CATEGORIES).map(([k, v]) => tab(k, v))}
        </div>
        <div className="mt-8">
          {state.loading ? (
            <LoadingState />
          ) : state.error ? (
            <ErrorState error={state.error} onRetry={state.reload} />
          ) : state.data.length === 0 ? (
            <EmptyState title="Belum ada tulisan">Kabar terbaru akan tampil di sini.</EmptyState>
          ) : (
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {state.data.map((post) => (
                <article key={post.id}>
                  <Link to={`/berita/${post.slug}`} className="group block">
                    <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-nila-800">
                      {post.cover_url ? (
                        <img src={post.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                      ) : (
                        <Kawung className="absolute inset-0 text-nila-600" size={40} />
                      )}
                    </div>
                    <p className="mt-4 text-xs font-semibold text-nila-600">
                      {POST_CATEGORIES[post.category]}, {formatDate(post.published_at)}
                    </p>
                    <h2 className="mt-1 text-lg leading-snug group-hover:text-nila-600">{post.title}</h2>
                    {post.excerpt && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{post.excerpt}</p>}
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
