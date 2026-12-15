// Supabase Edge Function: membuat transaksi Midtrans Snap untuk donasi.
//
// Dipanggil dari browser setelah donasi dibuat lewat RPC create_donation.
// MIDTRANS_SERVER_KEY hanya tersimpan sebagai secret Supabase, tidak pernah
// dikirim ke browser.
//
// Secret yang dibutuhkan (supabase secrets set ...):
//   MIDTRANS_SERVER_KEY       Server key dari dashboard Midtrans
//   MIDTRANS_IS_PRODUCTION    "true" untuk produksi, selain itu sandbox
//   SITE_URL                  (opsional) contoh https://user.github.io/rumah-peduli/
//                             untuk membatasi alamat redirect setelah bayar
// SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY tersedia otomatis di Edge Functions.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'

const REF_RE = /^RP\d{6}-[A-Z0-9]{8}$/

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY')
  if (!serverKey) return json({ error: 'Pembayaran online belum dikonfigurasi (MIDTRANS_SERVER_KEY kosong).' }, 500)
  const isProduction = Deno.env.get('MIDTRANS_IS_PRODUCTION') === 'true'
  const siteUrl = Deno.env.get('SITE_URL') || ''

  let body: { reference_code?: string; finish_url?: string }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Body harus JSON.' }, 400)
  }

  const ref = String(body.reference_code || '').trim().toUpperCase()
  if (!REF_RE.test(ref)) return json({ error: 'Kode referensi tidak valid.' }, 400)

  let finishUrl = typeof body.finish_url === 'string' ? body.finish_url : ''
  if (finishUrl && siteUrl && !finishUrl.startsWith(siteUrl)) finishUrl = ''
  if (finishUrl && !/^https?:\/\//.test(finishUrl)) finishUrl = ''

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  })

  const { data: donation, error } = await admin
    .from('donations')
    .select('id, reference_code, amount, donor_name, donor_email, donor_phone, status, payment_method, gateway_payload, program_id, programs(title)')
    .eq('reference_code', ref)
    .maybeSingle()

  if (error) return json({ error: 'Gagal membaca data donasi.' }, 500)
  if (!donation) return json({ error: 'Donasi tidak ditemukan.' }, 404)
  if (donation.payment_method !== 'midtrans') return json({ error: 'Donasi ini memakai transfer manual.' }, 400)
  if (donation.status !== 'pending') return json({ error: 'Donasi sudah diproses.' }, 400)

  // Pakai ulang transaksi yang sudah dibuat sebelumnya
  const existing = donation.gateway_payload as { token?: string; redirect_url?: string } | null
  if (existing?.redirect_url) return json({ token: existing.token, redirect_url: existing.redirect_url })

  // deno-lint-ignore no-explicit-any
  const programTitle = (donation as any).programs?.title || 'Program'
  const payload: Record<string, unknown> = {
    transaction_details: { order_id: donation.reference_code, gross_amount: Number(donation.amount) },
    item_details: [
      {
        id: donation.program_id || 'donasi',
        price: Number(donation.amount),
        quantity: 1,
        name: `Donasi ${programTitle}`.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: String(donation.donor_name).slice(0, 50),
      ...(donation.donor_email ? { email: donation.donor_email } : {}),
      ...(donation.donor_phone ? { phone: donation.donor_phone } : {}),
    },
  }
  if (finishUrl) payload.callbacks = { finish: finishUrl }

  const snapUrl = isProduction
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions'

  const res = await fetch(snapUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Basic ${btoa(`${serverKey}:`)}`,
    },
    body: JSON.stringify(payload),
  })
  const result = await res.json().catch(() => ({}))
  if (!res.ok || !result.redirect_url) {
    console.error('Midtrans error', res.status, result)
    return json({ error: 'Midtrans menolak permintaan pembayaran. Coba lagi atau gunakan transfer bank.' }, 502)
  }

  await admin
    .from('donations')
    .update({ gateway_token: result.token, gateway_payload: { token: result.token, redirect_url: result.redirect_url } })
    .eq('id', donation.id)

  return json({ token: result.token, redirect_url: result.redirect_url })
})
