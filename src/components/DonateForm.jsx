import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { formatRupiah, parseAmount } from '@/lib/format'
import { programs } from '@/data/content'

export const PRESETS = [50000, 100000, 250000, 500000]
export const MIN_AMOUNT = 10000

/**
 * Pilihan nominal, frekuensi, dan program. Tidak memproses pembayaran:
 * tombolnya membuka halaman donasi berisi rekening dan konfirmasi WhatsApp.
 */
export default function DonateForm({ initial = {}, onChange, variant = 'card', submitLabel }) {
  const navigate = useNavigate()
  const active = programs.filter((p) => p.status === 'active')
  const [frequency, setFrequency] = useState(initial.frequency === 'bulanan' ? 'bulanan' : 'sekali')
  const [amount, setAmount] = useState(initial.amount || 100000)
  const [custom, setCustom] = useState(initial.amount && !PRESETS.includes(initial.amount) ? initial.amount.toLocaleString('id-ID') : '')
  const [program, setProgram] = useState(active.some((p) => p.slug === initial.program) ? initial.program : '')
  const tooSmall = amount < MIN_AMOUNT

  const update = (next) => {
    const v = { frequency, amount, program, ...next }
    onChange?.(v)
  }

  const go = (e) => {
    e.preventDefault()
    if (tooSmall) return
    if (onChange) return
    const q = new URLSearchParams({ nominal: String(amount), frekuensi: frequency })
    if (program) q.set('program', program)
    navigate(`/donasi?${q}`)
  }

  const dark = variant === 'card'

  return (
    <form onSubmit={go} className="space-y-4">
      <div className={`grid grid-cols-2 rounded-full p-1 text-sm font-semibold ${dark ? 'bg-nila-100' : 'bg-nila-50 ring-1 ring-nila-100'}`} role="radiogroup" aria-label="Frekuensi donasi">
        {[['sekali', 'Sekali'], ['bulanan', 'Rutin bulanan']].map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={frequency === k}
            onClick={() => { setFrequency(k); update({ frequency: k }) }}
            className={`rounded-full px-3 py-2 transition-colors ${frequency === k ? 'bg-nila-900 text-white shadow' : 'text-nila-700 hover:text-nila-900'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Nominal donasi">
        {PRESETS.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={amount === n && !custom}
            aria-label={formatRupiah(n)}
            onClick={() => { setAmount(n); setCustom(''); update({ amount: n }) }}
            className={`tabular rounded-xl border-2 px-2 py-2.5 text-sm font-bold transition-all ${
              amount === n && !custom
                ? 'border-nila-900 bg-nila-900 text-white'
                : 'border-nila-100 bg-white text-nila-900 hover:-translate-y-0.5 hover:border-nila-300'
            }`}
          >
            Rp{n >= 1000000 ? `${n / 1000000} jt` : `${n / 1000} rb`}
          </button>
        ))}
      </div>

      <label className="relative block">
        <span className="sr-only">Nominal lain</span>
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm font-semibold text-slate-500">Rp</span>
        <input
          className="input tabular rounded-xl py-3 pl-11"
          inputMode="numeric"
          placeholder="Nominal lain"
          value={custom}
          onChange={(e) => {
            const n = parseAmount(e.target.value)
            setCustom(n ? n.toLocaleString('id-ID') : '')
            const next = n || PRESETS[1]
            setAmount(next)
            update({ amount: next })
          }}
        />
      </label>

      <label className="block">
        <span className="sr-only">Program</span>
        <select className="input rounded-xl py-3" value={program} onChange={(e) => { setProgram(e.target.value); update({ program: e.target.value }) }}>
          <option value="">Untuk kebutuhan paling mendesak</option>
          {active.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
        </select>
      </label>

      {tooSmall && <p className="text-xs font-medium text-red-700">Nominal minimal {formatRupiah(MIN_AMOUNT)}.</p>}

      {!onChange && (
        <button type="submit" disabled={tooSmall} className="btn-primary group w-full rounded-xl py-3.5 text-base">
          {submitLabel || `Donasi ${formatRupiah(amount)}${frequency === 'bulanan' ? ' / bulan' : ''}`}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </button>
      )}
    </form>
  )
}
