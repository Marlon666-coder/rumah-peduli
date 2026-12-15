import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import CopyButton from '@/components/CopyButton'
import DonateForm, { MIN_AMOUNT } from '@/components/DonateForm'
import Illustration from '@/components/Illustration'
import Kawung from '@/components/Kawung'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatRupiah, parseAmount } from '@/lib/format'
import { bankAccounts, programs } from '@/data/content'
import { site } from '@/config/site'

export default function Donate() {
  useDocumentTitle('Donasi')
  const [params] = useSearchParams()
  const initialAmount = parseAmount(params.get('nominal')) || 100000
  const [choice, setChoice] = useState({
    amount: initialAmount,
    frequency: params.get('frekuensi') === 'bulanan' ? 'bulanan' : 'sekali',
    program: params.get('program') || '',
  })
  const program = programs.find((p) => p.slug === choice.program && p.status === 'active')
  const monthly = choice.frequency === 'bulanan'
  const valid = choice.amount >= MIN_AMOUNT

  const message = [
    "Assalamu'alaikum, saya ingin konfirmasi donasi.",
    '',
    `Program: ${program ? program.title : 'Kebutuhan paling mendesak'}`,
    `Nominal: ${formatRupiah(choice.amount)}${monthly ? ' (rutin setiap bulan)' : ''}`,
    'Nama:',
    'Tanggal transfer:',
    'Bank pengirim:',
    '',
    '(bukti transfer terlampir)',
  ].join('\n')
  const waLink = site.contact.whatsapp ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}` : ''

  return (
    <>
      <section className="relative overflow-hidden bg-nila-950 text-white">
        <Kawung className="pointer-events-none absolute inset-0 text-nila-900" size={72} />
        <div className="container-page relative flex items-end justify-between gap-8 pt-12">
          <div className="max-w-xl pb-12">
            <h1 className="animate-rise text-4xl text-white md:text-6xl">Berdonasi</h1>
            <p className="mt-4 animate-rise text-lg text-nila-200 [animation-delay:.1s]">
              Tiga langkah: pilih nominal, transfer ke rekening yayasan, lalu kirim bukti lewat WhatsApp.
            </p>
          </div>
          <div className="relative hidden h-56 w-56 shrink-0 md:block">
            <div className="absolute inset-x-4 bottom-0 h-[80%] animate-rise rounded-t-full bg-kunyit-400" />
            <Illustration name="full-nenek" loading="eager" className="absolute bottom-0 left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2 animate-rise [animation-delay:.2s]" />
          </div>
        </div>
      </section>

      <div className="container-page grid max-w-6xl gap-10 py-12 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-12">
          <section>
            <h2 className="flex items-center gap-3 text-2xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-nila-900 font-display text-base text-white">1</span>
              Pilih nominal dan program
            </h2>
            <div className="mt-5 max-w-lg">
              <DonateForm variant="page" initial={choice} onChange={setChoice} />
            </div>
          </section>

          <section>
            <h2 className="flex items-center gap-3 text-2xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-nila-900 font-display text-base text-white">2</span>
              Transfer ke salah satu rekening
            </h2>
            <ul className="mt-5 space-y-3">
              {bankAccounts.map((b) => (
                <li key={b.number} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-nila-100 p-5 transition-colors hover:border-nila-300">
                  <div>
                    <p className="text-sm text-slate-500">{b.bank}</p>
                    <p className="tabular font-display text-2xl font-bold text-nila-900">{b.number}</p>
                    <p className="text-sm text-slate-600">a.n. {b.holder}</p>
                  </div>
                  <CopyButton value={b.number.replace(/\D/g, '')} label="Salin nomor" />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">Pastikan nama penerima tertulis {site.legalName}. Yayasan tidak pernah meminta transfer ke rekening pribadi.</p>
          </section>

          <section>
            <h2 className="flex items-center gap-3 text-2xl">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-nila-900 font-display text-base text-white">3</span>
              Kirim bukti transfer
            </h2>
            <p className="mt-3 max-w-prose text-slate-600">
              Pesan WhatsApp sudah terisi program dan nominal pilihan Anda. Lengkapi nama, lalu lampirkan foto bukti transfer.
            </p>
            {waLink ? (
              <a
                href={valid ? waLink : undefined}
                aria-disabled={!valid}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn-primary mt-5 rounded-full px-7 py-3.5 text-base ${valid ? '' : 'pointer-events-none opacity-50'}`}
              >
                <MessageCircle className="h-5 w-5" aria-hidden /> Konfirmasi lewat WhatsApp
              </a>
            ) : (
              <p className="mt-5 rounded-2xl border border-kunyit-200 bg-kunyit-50 p-4 text-sm text-kunyit-700">
                Nomor WhatsApp yayasan belum diisi. Isi <code>contact.whatsapp</code> di <code>src/config/site.js</code>.
              </p>
            )}
          </section>
        </div>

        <aside className="h-fit overflow-hidden rounded-[2rem] bg-kunyit-400 lg:sticky lg:top-24">
          <div className="p-6">
            <p className="text-sm font-semibold text-nila-900/70">Ringkasan donasi</p>
            <p className="tabular mt-2 font-display text-4xl font-extrabold text-nila-950">{formatRupiah(choice.amount)}</p>
            <p className="text-sm font-semibold text-nila-900">{monthly ? 'setiap bulan' : 'sekali'}</p>
            <div className="mt-5 border-t border-nila-950/15 pt-4">
              <p className="text-sm text-nila-900/70">Untuk</p>
              <p className="font-bold text-nila-950">{program ? program.title : 'Kebutuhan paling mendesak'}</p>
              {program?.summary && <p className="mt-2 text-sm text-nila-900/80">{program.summary}</p>}
            </div>
          </div>
          <div className="relative h-40 bg-kunyit-500/50">
            <Kawung className="absolute inset-0 text-kunyit-600/40" size={36} />
            <Illustration name={program?.illustration || 'donatur-maya'} className="absolute bottom-0 left-1/2 h-[92%] w-auto -translate-x-1/2" />
          </div>
        </aside>
      </div>
    </>
  )
}
