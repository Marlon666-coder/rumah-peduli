import { Link, useParams } from 'react-router-dom'
import Markdown from '@/components/Markdown'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getPostBySlug } from '@/services/posts'
import { formatDate } from '@/lib/format'
import { POST_CATEGORIES } from '@/lib/constants'

export default function NewsDetail() {
  const { slug } = useParams()
  const state = useAsync(() => getPostBySlug(slug), [slug])
  useDocumentTitle(state.data?.title || 'Kabar')

  if (state.loading) return <LoadingState className="min-h-[50vh]" />
  if (state.error) return <div className="container-page py-12"><ErrorState error={state.error} onRetry={state.reload} /></div>
  const post = state.data
  if (!post) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Tulisan tidak ditemukan" action={<Link to="/berita" className="btn-dark">Lihat semua kabar</Link>} />
      </div>
    )
  }

  return (
    <article className="container-page max-w-3xl py-10">
      <Link to="/berita" className="text-sm text-slate-500 hover:text-nila-700">Kabar & artikel</Link>
      <p className="mt-6 text-sm font-semibold text-nila-600">
        {POST_CATEGORIES[post.category]}, {formatDate(post.published_at)}
      </p>
      <h1 className="mt-2 text-3xl leading-tight md:text-[2.6rem]">{post.title}</h1>
      {post.excerpt && <p className="mt-4 text-lg text-slate-600">{post.excerpt}</p>}
      {post.cover_url && <img src={post.cover_url} alt="" className="mt-8 w-full rounded-2xl object-cover" />}
      <div className="mt-8">
        <Markdown>{post.content}</Markdown>
      </div>
      <div className="mt-12 rounded-2xl bg-nila-900 p-6 text-white sm:flex sm:items-center sm:justify-between">
        <p className="max-w-md text-nila-100">Ingin ikut membantu? Donasi Anda dicatat dan dilaporkan secara terbuka.</p>
        <Link to="/donasi" className="btn-primary mt-4 sm:mt-0">Donasi sekarang</Link>
      </div>
    </article>
  )
}
