import { useState } from 'react'
import PageHeader from '@/components/PageHeader'
import Modal from '@/components/Modal'
import Kawung from '@/components/Kawung'
import Reveal from '@/components/Reveal'
import EmptyState from '@/components/EmptyState'
import Illustration, { TONES } from '@/components/Illustration'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatDate } from '@/lib/format'
import { asset } from '@/lib/asset'
import { gallery } from '@/data/content'

const HEIGHTS = ['h-72', 'h-96', 'h-80', 'h-[22rem]']

function Photo({ item, className = '' }) {
  if (item.image) return <img src={asset(item.image)} alt={item.title} loading="lazy" className={`w-full object-cover ${className}`} />
  return (
    <div className={`relative w-full overflow-hidden ${TONES[item.tone] || 'bg-nila-800'} ${className}`}>
      <Kawung className="absolute inset-0 text-white/30" size={40} />
      {item.illustration && (
        <Illustration name={item.illustration} alt="" className="absolute bottom-0 left-1/2 h-[88%] w-auto max-w-none -translate-x-1/2 transition-transform duration-500 group-hover:-translate-y-2" />
      )}
    </div>
  )
}

export default function Gallery() {
  useDocumentTitle('Dokumentasi kegiatan')
  const [active, setActive] = useState(null)

  return (
    <>
      <PageHeader title="Dokumentasi kegiatan">Penyaluran santunan, kunjungan relawan, dan kegiatan bersama anak binaan.</PageHeader>
      <div className="container-page py-12">
        {gallery.length === 0 ? (
          <EmptyState title="Belum ada dokumentasi" />
        ) : (
          <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {gallery.map((d, i) => (
              <Reveal as="li" key={i} delay={(i % 3) * 90} className="mb-5 break-inside-avoid">
                <button onClick={() => setActive(d)} className="group block w-full text-left">
                  <Photo item={d} className={`${HEIGHTS[i % HEIGHTS.length]} rounded-[1.6rem]`} />
                  <span className="mt-3 block">
                    <span className="block font-bold text-nila-900 group-hover:text-nila-600">{d.title}</span>
                    {d.date && <span className="text-sm text-slate-500">{formatDate(d.date)}</span>}
                  </span>
                </button>
              </Reveal>
            ))}
          </ul>
        )}
      </div>

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active?.title || ''} size="lg">
        {active && (
          <figure>
            <Photo item={active} className="h-[28rem] rounded-2xl" />
            {active.caption && <figcaption className="mt-3 text-sm text-slate-600">{active.caption}</figcaption>}
          </figure>
        )}
      </Modal>
    </>
  )
}
