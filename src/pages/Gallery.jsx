import { useState } from 'react'
import PageHeader from '@/components/PageHeader'
import Modal from '@/components/Modal'
import Kawung from '@/components/Kawung'
import EmptyState from '@/components/EmptyState'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatDate } from '@/lib/format'
import { asset } from '@/lib/asset'
import { gallery } from '@/data/content'

function Photo({ item, className = '' }) {
  if (item.image) return <img src={asset(item.image)} alt={item.title} loading="lazy" className={`w-full object-cover ${className}`} />
  return (
    <div className={`relative w-full bg-nila-800 text-nila-600 ${className}`}>
      <Kawung className="absolute inset-0" size={40} />
    </div>
  )
}

export default function Gallery() {
  useDocumentTitle('Dokumentasi kegiatan')
  const [active, setActive] = useState(null)

  return (
    <>
      <PageHeader title="Dokumentasi kegiatan">Foto penyaluran santunan dan kegiatan bersama anak binaan.</PageHeader>
      <div className="container-page py-10">
        {gallery.length === 0 ? (
          <EmptyState title="Belum ada foto dokumentasi" />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((d, i) => (
              <li key={i}>
                <button onClick={() => setActive(d)} className="group block w-full overflow-hidden rounded-lg bg-nila-50 text-left">
                  <Photo item={d} className="aspect-[4/3] transition-opacity group-hover:opacity-90" />
                  <span className="block p-2.5 text-xs">
                    <span className="block font-semibold text-nila-900">{d.title}</span>
                    {d.date && <span className="text-slate-500">{formatDate(d.date)}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active?.title || ''} size="lg">
        {active && (
          <figure>
            <Photo item={active} className="aspect-[4/3] rounded-lg" />
            {active.caption && <figcaption className="mt-3 text-sm text-slate-600">{active.caption}</figcaption>}
          </figure>
        )}
      </Modal>
    </>
  )
}
