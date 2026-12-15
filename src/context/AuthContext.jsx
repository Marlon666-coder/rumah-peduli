import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, toMessage } from '@/lib/supabase'

const AuthContext = createContext(null)

async function checkAdmin() {
  if (!supabase) return false
  const { data, error } = await supabase.rpc('is_admin')
  if (error) return false
  return data === true
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return undefined
    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      setSession(data.session)
      setIsAdmin(data.session ? await checkAdmin() : false)
      if (active) setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      if (!newSession) setIsAdmin(false)
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        // Ditunda agar tidak memanggil Supabase di dalam callback auth.
        setTimeout(async () => {
          const admin = await checkAdmin()
          if (active) setIsAdmin(admin)
        }, 0)
      }
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email, password) => {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi.')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(toMessage(error))
    const admin = await checkAdmin()
    if (!admin) {
      await supabase.auth.signOut()
      throw new Error('Akun ini bukan admin. Tambahkan akun ke tabel admins (lihat README).')
    }
    setSession(data.session)
    setIsAdmin(true)
    return data.session
  }, [])

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut()
    setSession(null)
    setIsAdmin(false)
  }, [])

  const value = useMemo(
    () => ({ session, user: session?.user ?? null, isAdmin, loading, signIn, signOut }),
    [session, isAdmin, loading, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
