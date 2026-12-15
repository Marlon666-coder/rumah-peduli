import { db, unwrap } from '@/lib/supabase'

export async function listPublishedPosts({ category, limit } = {}) {
  let q = db()
    .from('posts')
    .select('id, slug, title, category, excerpt, cover_url, published_at')
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
  if (category) q = q.eq('category', category)
  if (limit) q = q.limit(limit)
  return unwrap(await q)
}

export async function getPostBySlug(slug) {
  return unwrap(await db().from('posts').select('*').eq('slug', slug).maybeSingle())
}

// ---------- Admin ----------
export async function adminListPosts() {
  return unwrap(await db().from('posts').select('*').order('created_at', { ascending: false }))
}

export async function savePost(values, id) {
  const payload = {
    slug: values.slug,
    title: values.title,
    category: values.category,
    excerpt: values.excerpt || null,
    content: values.content || '',
    cover_url: values.cover_url || null,
    status: values.status,
    published_at:
      values.status === 'published'
        ? values.published_at
          ? new Date(values.published_at).toISOString()
          : new Date().toISOString()
        : null,
  }
  const client = db()
  if (id) return unwrap(await client.from('posts').update(payload).eq('id', id).select().single())
  return unwrap(await client.from('posts').insert(payload).select().single())
}

export async function deletePost(id) {
  unwrap(await db().from('posts').delete().eq('id', id))
}
