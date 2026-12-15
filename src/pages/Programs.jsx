import { useSearchParams } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import ProgramCard from '@/components/ProgramCard'
import { EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { listPublicPrograms } from '@/services/programs'
import { PROGRAM_CATEGORIES } from '@/lib/constants'

export default function Programs() {
  useDocumentTitle('Program santunan')
  const [params, setParams] = useSearchParams()
  const category = params.get('kategori') || ''
  const status = params.get('status') === 'selesai' ? 'completed' : 'active'
  const state = useAsync(() => listPublicPrograms({ category: category || undefined, status }), [category, status])

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const chip = (active) =>
    `rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
      active ? 'border-nila-800 bg-nila-800 text-white' : 'border-nila-200 bg-white text-slate-600 hover:border-nila-300'
    }`

  return (
    <>
      <PageHeader title="Program santunan">
        Pilih program yang ingin Anda bantu. Total terkumpul hanya menghitung donasi yang sudah diverifikasi pengurus.
      </PageHeader>

      <div className="container-page py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
            <button className={chip(!category)} onClick={() => update('kategori', '')} aria-pressed={!category}>
              Semua
            </button>
            {Object.entries(PROGRAM_CATEGORIES).map(([key, label]) => (
              <button key={key} className={chip(category === key)} onClick={() => update('kategori', key)} aria-pressed={category === key}>
                {label}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-lg border border-nila-200 p-1 text-sm" role="group" aria-label="Status program">
            <button
              className={`rounded-md px-3 py-1.5 font-medium ${status === 'active' ? 'bg-nila-50 text-nila-900' : 'text-slate-500'}`}
              onClick={() => update('status', '')}
              aria-pressed={status === 'active'}
            >
              Berjalan
            </button>
            <button
              className={`rounded-md px-3 py-1.5 font-medium ${status === 'completed' ? 'bg-nila-50 text-nila-900' : 'text-slate-500'}`}
              onClick={() => update('status', 'selesai')}
              aria-pressed={status === 'completed'}
            >
              Selesai
            </button>
          </div>
        </div>

        <div className="mt-8">
          {state.loading ? (
            <LoadingState />
          ) : state.error ? (
            <ErrorState error={state.error} onRetry={state.reload} />
          ) : state.data.length === 0 ? (
            <EmptyState title={status === 'active' ? 'Tidak ada program berjalan di kategori ini' : 'Belum ada program yang selesai'}>
              Coba pilih kategori lain.
            </EmptyState>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {state.data.map((p) => (
                <ProgramCard key={p.id} program={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
