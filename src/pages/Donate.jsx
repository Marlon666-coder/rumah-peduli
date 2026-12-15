import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import CopyButton from '@/components/CopyButton'
import PageHeader from '@/components/PageHeader'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { bankAccounts, programs } from '@/data/content'
import { site } from '@/config/site'

export default function Donate() {
  useDocumentTitle('Donasi')
  const [params] = useSearchParams()
  const active = programs.filter((p) => p.status === 'active')
  const [slug, setSlug] = useState(active.some((p) => p.slug === params.get('program')) ? params.get('program') : '')
  const program = active.find((p) => p.slug === slug)

  const message = `Assalamu'alaikum, saya ingin konfirmasi donasi untuk ${program ? `program "${program.title}"` : 'Yayasan Rumah Peduli'}.\n\nNama:\nNominal:\nTanggal transfer:\nBank pengirim:\n\n(bukti transfer terlampir)`
  const waLink = site.contact.whatsapp ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}` : ''

  return (
    <>
      <PageHeader title="Berdonasi">
        Transfer ke rekening resmi yayasan, lalu kirim bukti transfer lewat WhatsApp agar donasi Anda dicatat.
      </PageHeader>

      <div className="container-page grid max-w-5xl gap-10 py-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-10">
          <section>
            <h2 className="text-lg">1. Pilih program</h2>
            <select className="input mt-3 max-w-md" value={slug} onChange={(e) => setSlug(e.target.value)} aria-label="Program">
              <option value="">Kebutuhan umum yayasan</option>
              {active.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
          </section>

          <section>
            <h2 className="text-lg">2. Transfer ke salah satu rekening</h2>
            <ul className="mt-3 space-y-3">
              {bankAccounts.map((b) => (
                <li key={b.number} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-nila-100 p-4">
                  <div>
                    <p className="text-sm text-slate-500">{b.bank}</p>
                    <p className="tabular text-xl font-bold text-nila-900">{b.number}</p>
                    <p className="text-sm text-slate-600">a.n. {b.holder}</p>
                  </div>
                  <CopyButton value={b.number.replace(/\D/g, '')} label="Salin nomor" />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">Pastikan nama penerima tertulis {site.legalName}. Yayasan tidak pernah meminta transfer ke rekening pribadi.</p>
          </section>

          <section>
            <h2 className="text-lg">3. Kirim bukti transfer</h2>
            <p className="mt-2 max-w-prose text-sm text-slate-600">
              Kirim foto bukti transfer beserta nama dan nominal. Pengurus akan mencatat donasi Anda ke laporan keuangan bulan berjalan.
            </p>
            {waLink ? (
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 px-6 py-3 text-base">
                <MessageCircle className="h-5 w-5" aria-hidden /> Konfirmasi lewat WhatsApp
              </a>
            ) : (
              <p className="mt-4 rounded-lg border border-kunyit-200 bg-kunyit-50 p-4 text-sm text-kunyit-700">
                Nomor WhatsApp yayasan belum diisi. Isi <code>contact.whatsapp</code> di <code>src/config/site.js</code>.
              </p>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-2xl bg-nila-900 p-6 text-white lg:sticky lg:top-24">
          <p className="text-sm text-nila-200">Anda berdonasi untuk</p>
          <p className="mt-1 text-lg font-bold">{program ? program.title : 'Kebutuhan umum yayasan'}</p>
          {program?.summary && <p className="mt-3 text-sm text-nila-100">{program.summary}</p>}
          <p className="mt-6 text-xs text-nila-300">Setiap donasi dicatat dan dilaporkan secara terbuka di halaman laporan keuangan.</p>
        </aside>
      </div>
    </>
  )
}
