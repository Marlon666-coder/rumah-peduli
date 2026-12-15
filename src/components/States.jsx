import { AlertTriangle, Loader2, Settings2 } from 'lucide-react'
import { ConfigError } from '@/lib/supabase'

export function LoadingState({ label = 'Memuat data…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 py-16 text-sm text-slate-500 ${className}`} role="status">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      {label}
    </div>
  )
}

export function ConfigNotice({ compact = false }) {
  return (
    <div className={`rounded-xl border border-kunyit-200 bg-kunyit-50 text-sm text-kunyit-700 ${compact ? 'p-4' : 'p-6'}`}>
      <div className="flex items-start gap-3">
        <Settings2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold text-nila-900">Database belum terhubung</p>
          <p className="mt-1 text-slate-700">
            Website belum dihubungkan ke Supabase, jadi data belum bisa ditampilkan. Isi{' '}
            <code className="rounded bg-white px-1">VITE_SUPABASE_URL</code> dan{' '}
            <code className="rounded bg-white px-1">VITE_SUPABASE_ANON_KEY</code> di file <code>.env</code> (lokal) atau di
            GitHub Secrets (online), lalu build ulang. Panduan lengkap ada di README.
          </p>
        </div>
      </div>
    </div>
  )
}

export function ErrorState({ error, onRetry, className = '' }) {
  if (error instanceof ConfigError) return <ConfigNotice />
  return (
    <div className={`rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 ${className}`} role="alert">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div className="flex-1">
          <p className="font-semibold">Data gagal dimuat</p>
          <p className="mt-1">{error?.message || String(error)}</p>
          {onRetry && (
            <button onClick={onRetry} className="btn-outline btn-sm mt-3">
              Muat ulang
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function EmptyState({ title, children, action, className = '' }) {
  return (
    <div className={`rounded-xl border border-dashed border-nila-200 px-6 py-12 text-center ${className}`}>
      <p className="font-semibold text-nila-900">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/** Render loading / error / konten dalam satu komponen. */
export function AsyncBoundary({ state, children, loadingLabel }) {
  if (state.loading && !state.data) return <LoadingState label={loadingLabel} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.reload} />
  return children(state.data)
}
