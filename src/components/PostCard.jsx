import { Link } from 'react-router-dom'
import Kawung from './Kawung'
import Illustration, { TONES } from './Illustration'
import { formatDate } from '@/lib/format'
import { asset } from '@/lib/asset'
import { POST_CATEGORIES } from '@/lib/constants'

export default function PostCard({ post }) {
  return (
    <article>
      <Link to={`/berita/${post.slug}`} className="group block">
        <div className={`relative aspect-[3/2] overflow-hidden rounded-[1.6rem] ${post.image ? 'bg-nila-100' : TONES[post.tone] || 'bg-nila-800'}`}>
          {post.image ? (
            <img src={asset(post.image)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <>
              <Kawung className="absolute inset-0 text-white/30" size={40} />
              {post.illustration && (
                <Illustration name={post.illustration} className="absolute bottom-0 left-1/2 h-[88%] w-auto -translate-x-1/2 transition-transform duration-500 group-hover:-translate-y-1.5" />
              )}
            </>
          )}
        </div>
        <p className="mt-5 text-xs font-semibold text-nila-600">{POST_CATEGORIES[post.category]}, {formatDate(post.date)}</p>
        <h3 className="mt-1.5 text-xl leading-snug transition-colors group-hover:text-nila-600">{post.title}</h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>}
      </Link>
    </article>
  )
}
