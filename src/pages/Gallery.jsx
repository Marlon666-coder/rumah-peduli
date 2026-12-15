import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import Modal from '@/components/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { listPublicDocs } from '@/services/documentation'
import { formatDate } from '@/lib/format'

export default function Gallery() {
  useDocumentTitle('Dokumentasi kegiatan')
  const state = useAsync(() => listPublicDocs(), [])
  const [active, setActive] = useState(null)

  return (
    <>
      <PageHeader title="Dokumentasi kegiatan">Foto penyaluran santunan dan kegiatan bersama anak binaan.</PageHeader>
      <div className="container-page py-10">
        {state.loading ? (
          <LoadingState />
        ) : state.error ? (
          <ErrorState error={state.error} onRetry={state.reload} />
        ) : state.data.length === 0 ? (
          <EmptyState title="Belum ada foto dokumentasi">Foto kegiatan akan diunggah pengurus setelah penyaluran.</EmptyState>
        ) : (
          <ul className="columns-2 gap-3 sm:columns-3 lg:columns-4">
            {state.data.map((d) => (
              <li key={d.id} className="mb-3 break-inside-avoid">
                <button onClick={() => setActive(d)} className="group block w-full overflow-hidden rounded-lg bg-nila-50 text-left">
                  <img src={d.image_url} alt={d.title} loading="lazy" className="w-full transition-opacity group-hover:opacity-90" />
                  <span className="block p-2.5 text-xs">
                    <span className="block font-semibold text-nila-900">{d.title}</span>
                    {d.taken_at && <span className="text-slate-500">{formatDate(d.taken_at)}</span>}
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
            <img src={active.image_url} alt={active.title} className="w-full rounded-lg" />
            <figcaption className="mt-3 text-sm text-slate-600">
              {active.caption}
              {active.programs?.slug && (
                <Link to={`/program/${active.programs.slug}`} className="mt-2 block font-semibold text-nila-600" onClick={() => setActive(null)}>
                  Program: {active.programs.title}
                </Link>
              )}
            </figcaption>
          </figure>
        )}
      </Modal>
    </>
  )
}
