import { db, unwrap, toMessage } from '@/lib/supabase'
import { uploadDonationProof } from './storage'

export async function createDonation(values) {
  const rows = unwrap(
    await db().rpc('create_donation', {
      p_program_id: values.program_id,
      p_donor_name: values.donor_name,
      p_donor_email: values.donor_email || null,
      p_donor_phone: values.donor_phone || null,
      p_is_anonymous: Boolean(values.is_anonymous),
      p_message: values.message || null,
      p_amount: Number(values.amount),
      p_payment_method: values.payment_method,
      p_bank_account_id: values.payment_method === 'manual_transfer' ? values.bank_account_id : null,
    }),
  )
  if (!rows?.length) throw new Error('Donasi gagal dibuat. Coba lagi.')
  return rows[0]
}

export async function getDonationStatus(referenceCode) {
  const rows = unwrap(await db().rpc('get_donation_status', { p_reference_code: referenceCode }))
  return rows?.[0] || null
}

export async function submitPaymentProof(referenceCode, file, senderName, senderBank) {
  const path = await uploadDonationProof(referenceCode, file)
  unwrap(
    await db().rpc('submit_payment_proof', {
      p_reference_code: referenceCode,
      p_proof_path: path,
      p_sender_name: senderName,
      p_sender_bank: senderBank || null,
    }),
  )
  return path
}

export async function getRecentDonors(programId = null, limit = 10) {
  return unwrap(await db().rpc('get_recent_donors', { p_program_id: programId, p_limit: limit }))
}

/**
 * Meminta Edge Function membuat transaksi Midtrans Snap.
 * Server key Midtrans hanya ada di Edge Function, tidak di browser.
 */
export async function startMidtransPayment(referenceCode) {
  const finishUrl = `${window.location.origin}${window.location.pathname}#/donasi/status/${referenceCode}`
  const { data, error } = await db().functions.invoke('midtrans-create-transaction', {
    body: { reference_code: referenceCode, finish_url: finishUrl },
  })
  if (error) {
    let detail = ''
    try {
      detail = (await error.context?.json?.())?.error || ''
    } catch {
      /* abaikan */
    }
    throw new Error(detail || toMessage(error))
  }
  if (!data?.redirect_url) throw new Error(data?.error || 'Gagal membuat transaksi pembayaran.')
  return data
}

// ---------- Admin ----------
export async function adminListDonations({ status, search, page = 1, pageSize = 20 } = {}) {
  let q = db()
    .from('donations')
    .select('*, programs(title, slug), bank_accounts(bank_name, account_number)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1)
  if (status) q = q.eq('status', status)
  if (search) {
    const s = search.replace(/[%,()]/g, '').trim()
    if (s) q = q.or(`reference_code.ilike.%${s}%,donor_name.ilike.%${s}%,sender_name.ilike.%${s}%`)
  }
  const { data, error, count } = await q
  if (error) throw new Error(toMessage(error))
  return { rows: data, count: count ?? 0 }
}

export async function adminUpdateDonationStatus(id, { status, received_amount, admin_note }) {
  const payload = { status, admin_note: admin_note || null }
  if (status === 'verified' && received_amount) payload.received_amount = Number(received_amount)
  return unwrap(await db().from('donations').update(payload).eq('id', id).select().single())
}

export async function adminDeleteDonation(id) {
  unwrap(await db().from('donations').delete().eq('id', id))
}

export async function adminDonationCounts() {
  const client = db()
  const count = async (status) => {
    const { count: c, error } = await client
      .from('donations')
      .select('id', { count: 'exact', head: true })
      .eq('status', status)
    if (error) throw new Error(toMessage(error))
    return c ?? 0
  }
  const [pending, verified, rejected] = await Promise.all([count('pending'), count('verified'), count('rejected')])
  return { pending, verified, rejected }
}
