import { db, unwrap } from '@/lib/supabase'

export async function getPublicStats() {
  const rows = unwrap(await db().rpc('get_public_stats'))
  return rows?.[0] || null
}

export async function getFinanceSummary(year) {
  return unwrap(await db().rpc('get_finance_summary', { p_year: year }))
}

export async function getFinanceYears() {
  const rows = unwrap(await db().rpc('get_finance_years'))
  return rows.map((r) => r.year)
}

export async function listPublicEntries(year) {
  return unwrap(
    await db()
      .from('finance_entries')
      .select('id, entry_type, category, amount, entry_date, description, programs(title)')
      .gte('entry_date', `${year}-01-01`)
      .lte('entry_date', `${year}-12-31`)
      .order('entry_date', { ascending: false }),
  )
}

export async function listPublishedReports() {
  return unwrap(
    await db()
      .from('financial_reports')
      .select('*')
      .eq('is_published', true)
      .order('period_start', { ascending: false, nullsFirst: false }),
  )
}

// ---------- Admin ----------
export async function adminListEntries({ year, type } = {}) {
  let q = db()
    .from('finance_entries')
    .select('*, programs(title), beneficiaries(full_name)')
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false })
  if (year) q = q.gte('entry_date', `${year}-01-01`).lte('entry_date', `${year}-12-31`)
  if (type) q = q.eq('entry_type', type)
  return unwrap(await q)
}

export async function saveEntry(values, id) {
  const payload = {
    entry_type: values.entry_type,
    category: values.category,
    amount: Number(values.amount),
    entry_date: values.entry_date,
    description: values.description || null,
    program_id: values.program_id || null,
    beneficiary_id: values.beneficiary_id || null,
    is_public: Boolean(values.is_public),
  }
  const client = db()
  if (id) return unwrap(await client.from('finance_entries').update(payload).eq('id', id).select().single())
  return unwrap(await client.from('finance_entries').insert(payload).select().single())
}

export async function deleteEntry(id) {
  unwrap(await db().from('finance_entries').delete().eq('id', id))
}

export async function adminListReports() {
  return unwrap(await db().from('financial_reports').select('*').order('created_at', { ascending: false }))
}

export async function saveReport(values, id) {
  const payload = {
    title: values.title,
    period_label: values.period_label,
    period_start: values.period_start || null,
    period_end: values.period_end || null,
    summary: values.summary || null,
    file_url: values.file_url || null,
    file_path: values.file_path || null,
    is_published: Boolean(values.is_published),
    published_at: values.is_published ? values.published_at || new Date().toISOString() : null,
  }
  const client = db()
  if (id) return unwrap(await client.from('financial_reports').update(payload).eq('id', id).select().single())
  return unwrap(await client.from('financial_reports').insert(payload).select().single())
}

export async function deleteReport(id) {
  unwrap(await db().from('financial_reports').delete().eq('id', id))
}
