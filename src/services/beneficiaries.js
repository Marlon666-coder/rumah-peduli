import { db, unwrap } from '@/lib/supabase'

export async function adminListBeneficiaries({ status, category, search } = {}) {
  let q = db()
    .from('beneficiaries')
    .select('*, programs(title)')
    .order('full_name', { ascending: true })
  if (status) q = q.eq('status', status)
  if (category) q = q.eq('category', category)
  if (search) {
    const s = search.replace(/[%,()]/g, '').trim()
    if (s) q = q.or(`full_name.ilike.%${s}%,guardian_name.ilike.%${s}%,address.ilike.%${s}%`)
  }
  return unwrap(await q)
}

export async function adminBeneficiaryOptions() {
  return unwrap(
    await db().from('beneficiaries').select('id, full_name').eq('status', 'active').order('full_name'),
  )
}

export async function saveBeneficiary(values, id) {
  const payload = {
    full_name: values.full_name,
    category: values.category,
    gender: values.gender || null,
    birth_date: values.birth_date || null,
    guardian_name: values.guardian_name || null,
    phone: values.phone || null,
    address: values.address || null,
    school: values.school || null,
    notes: values.notes || null,
    program_id: values.program_id || null,
    status: values.status,
    joined_at: values.joined_at || undefined,
  }
  const client = db()
  if (id) return unwrap(await client.from('beneficiaries').update(payload).eq('id', id).select().single())
  return unwrap(await client.from('beneficiaries').insert(payload).select().single())
}

export async function deleteBeneficiary(id) {
  unwrap(await db().from('beneficiaries').delete().eq('id', id))
}
