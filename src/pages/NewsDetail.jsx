import { Link, useParams } from 'react-router-dom'
import EmptyState from '@/components/EmptyState'
import Kawung from '@/components/Kawung'
import Illustration, { TONES } from '@/components/Illustration'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatDate } from '@/lib/format'
import { asset } from '@/lib/asset'
import { POST_CATEGORIES } from '@/lib/constants'
import { posts } from '@/data/content'

export default function NewsDetail() {
  const { slug } = useParams()
  const post = posts.find((p) => p.slug === slug)
  useDocumentTitle(post?.title || 'Tulisan tidak ditemukan')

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
      <p className="mt-6 text-sm font-semibold text-nila-600">{POST_CATEGORIES[post.category]}, {formatDate(post.date)}</p>
      <h1 className="mt-2 text-4xl leading-[1.05] md:text-6xl">{post.title}</h1>
      {post.excerpt && <p className="mt-4 text-lg text-slate-600">{post.excerpt}</p>}
      {post.image ? (
        <img src={asset(post.image)} alt="" className="mt-8 w-full rounded-[2rem] object-cover" />
      ) : post.illustration ? (
        <div className={`relative mt-8 h-72 overflow-hidden rounded-[2rem] md:h-96 ${TONES[post.tone] || TONES.kunyit}`}>
          <Kawung className="absolute inset-0 text-white/30" size={48} />
          <Illustration name={post.illustration} className="absolute bottom-0 left-1/2 h-[90%] w-auto -translate-x-1/2" />
        </div>
      ) : null}
      <div className="prose-rp mt-8">
        {(post.body || []).map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <div className="mt-12 rounded-2xl bg-nila-900 p-6 text-white sm:flex sm:items-center sm:justify-between">
        <p className="max-w-md text-nila-100">Ingin ikut membantu? Donasi Anda dicatat dan dilaporkan secara terbuka.</p>
        <Link to="/donasi" className="btn-primary mt-4 sm:mt-0">Donasi sekarang</Link>
      </div>
    </article>
  )
}
