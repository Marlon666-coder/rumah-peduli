import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import Field from '@/components/Field'
import Kawung from '@/components/Kawung'
import { LogoMark } from '@/components/Logo'
import { ConfigNotice, LoadingState } from '@/components/States'
import { useAuth } from '@/context/AuthContext'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { isSupabaseConfigured } from '@/lib/supabase'

export default function Login() {
  useDocumentTitle('Masuk pengurus')
  const { session, isAdmin, loading, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from && location.state.from !== '/admin/login' ? location.state.from : '/admin'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return <LoadingState className="min-h-screen" />
  if (session && isAdmin) return <Navigate to={from} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-nila-950 px-4 py-12">
      <Kawung className="pointer-events-none absolute inset-0 text-nila-900" size={72} />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <LogoMark className="h-10 w-10" />
          <div>
            <h1 className="text-xl">Masuk pengurus</h1>
            <p className="text-sm text-slate-500">Dashboard Yayasan Rumah Peduli</p>
          </div>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-6"><ConfigNotice compact /></div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="Email" required>
              <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Kata sandi" required>
              <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
            <button type="submit" className="btn-dark w-full py-3" disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {busy ? 'Memeriksa…' : 'Masuk'}
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-xs text-slate-500">
          Akun pengurus dibuat oleh pengelola di Supabase. <Link to="/" className="font-semibold text-nila-600">Kembali ke website</Link>
        </p>
      </div>
    </div>
  )
}
