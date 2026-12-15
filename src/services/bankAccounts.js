import { db, unwrap } from '@/lib/supabase'

export async function listActiveBankAccounts() {
  return unwrap(
    await db()
      .from('bank_accounts')
      .select('id, bank_name, account_number, account_holder')
      .eq('is_active', true)
      .order('sort_order')
      .order('bank_name'),
  )
}

// ---------- Admin ----------
export async function adminListBankAccounts() {
  return unwrap(await db().from('bank_accounts').select('*').order('sort_order').order('bank_name'))
}

export async function saveBankAccount(values, id) {
  const payload = {
    bank_name: values.bank_name,
    account_number: values.account_number,
    account_holder: values.account_holder,
    is_active: Boolean(values.is_active),
    sort_order: Number(values.sort_order) || 0,
  }
  const client = db()
  if (id) return unwrap(await client.from('bank_accounts').update(payload).eq('id', id).select().single())
  return unwrap(await client.from('bank_accounts').insert(payload).select().single())
}

export async function deleteBankAccount(id) {
  unwrap(await db().from('bank_accounts').delete().eq('id', id))
}
