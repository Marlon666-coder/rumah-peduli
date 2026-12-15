// Supabase Edge Function: menerima notifikasi pembayaran dari Midtrans
// (HTTP Notification / Payment Notification URL) lalu memperbarui status donasi.
//
// Keaslian notifikasi diperiksa dengan signature_key:
//   SHA512(order_id + status_code + gross_amount + ServerKey)
//
// Deploy TANPA verifikasi JWT karena dipanggil oleh server Midtrans:
//   supabase functions deploy midtrans-webhook --no-verify-jwt

import { createClient } from 'npm:@supabase/supabase-js@2'

async function sha512Hex(text: string) {
  const buf = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

function mapStatus(transactionStatus: string, fraudStatus?: string): 'pending' | 'verified' | 'rejected' {
  switch (transactionStatus) {
    case 'settlement':
      return 'verified'
    case 'capture':
      return fraudStatus === 'accept' || !fraudStatus ? 'verified' : 'pending'
    case 'deny':
    case 'cancel':
    case 'expire':
    case 'failure':
      return 'rejected'
    default:
      return 'pending'
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY')
  if (!serverKey) return new Response('Server key not configured', { status: 500 })

  // deno-lint-ignore no-explicit-any
  let n: any
  try {
    n = await req.json()
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const { order_id, status_code, gross_amount, signature_key, transaction_status, fraud_status } = n || {}
  if (!order_id || !status_code || !gross_amount || !signature_key) {
    return new Response('Missing fields', { status: 400 })
  }

  const expected = await sha512Hex(`${order_id}${status_code}${gross_amount}${serverKey}`)
  if (expected !== signature_key) return new Response('Invalid signature', { status: 403 })

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  })

  const { data: donation } = await admin
    .from('donations')
    .select('id, status, amount, payment_method, gateway_payload')
    .eq('reference_code', order_id)
    .maybeSingle()

  // Balas 200 agar Midtrans tidak mengirim ulang notifikasi untuk order yang bukan milik kita
  if (!donation || donation.payment_method !== 'midtrans') return new Response('ignored', { status: 200 })

  const newStatus = mapStatus(transaction_status, fraud_status)
  // Donasi yang sudah terverifikasi tidak diturunkan statusnya oleh notifikasi terlambat
  if (donation.status === 'verified' && newStatus !== 'verified') return new Response('ok', { status: 200 })

  const update: Record<string, unknown> = {
    gateway_payload: {
      ...(donation.gateway_payload || {}),
      last_notification: {
        transaction_status,
        fraud_status,
        payment_type: n.payment_type,
        transaction_id: n.transaction_id,
        transaction_time: n.transaction_time,
        status_code,
      },
    },
  }
  if (newStatus !== donation.status) {
    update.status = newStatus
    if (newStatus === 'verified') update.received_amount = Math.round(Number(gross_amount))
    if (newStatus === 'rejected') update.admin_note = `Pembayaran ${transaction_status} (Midtrans)`
  }

  const { error } = await admin.from('donations').update(update).eq('id', donation.id)
  if (error) {
    console.error('Update donation failed', error)
    return new Response('DB error', { status: 500 })
  }
  return new Response('ok', { status: 200 })
})
