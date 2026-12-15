import { db, unwrap } from '@/lib/supabase'
import { uploadMedia, removeMedia } from './storage'

export async function listPublicDocs({ programId, limit } = {}) {
  let q = db()
    .from('documentations')
    .select('id, title, caption, image_url, taken_at, program_id, programs(title, slug)')
    .eq('is_published', true)
    .order('taken_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (programId) q = q.eq('program_id', programId)
  if (limit) q = q.limit(limit)
  return unwrap(await q)
}

// ---------- Admin ----------
export async function adminListDocs() {
  return unwrap(
    await db().from('documentations').select('*, programs(title)').order('created_at', { ascending: false }),
  )
}

export async function createDoc(values, file) {
  const { path, url } = await uploadMedia(file, 'dokumentasi')
  try {
    return unwrap(
      await db()
        .from('documentations')
        .insert({
          title: values.title,
          caption: values.caption || null,
          program_id: values.program_id || null,
          taken_at: values.taken_at || null,
          is_published: Boolean(values.is_published),
          image_url: url,
          image_path: path,
        })
        .select()
        .single(),
    )
  } catch (e) {
    await removeMedia(path).catch(() => {})
    throw e
  }
}

export async function updateDoc(id, values) {
  return unwrap(
    await db()
      .from('documentations')
      .update({
        title: values.title,
        caption: values.caption || null,
        program_id: values.program_id || null,
        taken_at: values.taken_at || null,
        is_published: Boolean(values.is_published),
      })
      .eq('id', id)
      .select()
      .single(),
  )
}

export async function deleteDoc(doc) {
  unwrap(await db().from('documentations').delete().eq('id', doc.id))
  await removeMedia(doc.image_path).catch(() => {})
}
