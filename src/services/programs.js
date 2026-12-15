import { db, unwrap } from '@/lib/supabase'

const PUBLIC_FIELDS =
  'id, slug, title, category, summary, cover_url, target_amount, collected_amount, donor_count, status, is_featured, start_date, end_date, created_at'

export async function listPublicPrograms({ category, status, limit } = {}) {
  let q = db()
    .from('programs')
    .select(PUBLIC_FIELDS)
    .in('status', status ? [status] : ['active', 'completed'])
    .order('status', { ascending: true }) // active sebelum completed
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
  if (category) q = q.eq('category', category)
  if (limit) q = q.limit(limit)
  return unwrap(await q)
}

export async function getFeaturedProgram() {
  const rows = unwrap(
    await db()
      .from('programs')
      .select(PUBLIC_FIELDS)
      .eq('status', 'active')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1),
  )
  return rows[0] || null
}

export async function getProgramBySlug(slug) {
  return unwrap(await db().from('programs').select('*').eq('slug', slug).maybeSingle())
}

export async function listActiveProgramOptions() {
  return unwrap(
    await db().from('programs').select('id, slug, title').eq('status', 'active').order('title'),
  )
}

// ---------- Admin ----------
export async function adminListPrograms() {
  return unwrap(await db().from('programs').select('*').order('created_at', { ascending: false }))
}

export async function adminProgramOptions() {
  return unwrap(await db().from('programs').select('id, title, status').order('title'))
}

export async function saveProgram(values, id) {
  const payload = {
    slug: values.slug,
    title: values.title,
    category: values.category,
    summary: values.summary || '',
    description: values.description || '',
    cover_url: values.cover_url || null,
    target_amount: Number(values.target_amount) || 0,
    status: values.status,
    is_featured: Boolean(values.is_featured),
    start_date: values.start_date || null,
    end_date: values.end_date || null,
  }
  const client = db()
  if (id) return unwrap(await client.from('programs').update(payload).eq('id', id).select().single())
  return unwrap(await client.from('programs').insert(payload).select().single())
}

export async function deleteProgram(id) {
  unwrap(await db().from('programs').delete().eq('id', id))
}
