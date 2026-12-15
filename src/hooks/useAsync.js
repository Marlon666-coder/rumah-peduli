import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Menjalankan fungsi async (mis. query Supabase) dan menyimpan status
 * loading / error / data. `reload()` menjalankan ulang query.
 */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const fnRef = useRef(fn)
  fnRef.current = fn
  const callId = useRef(0)

  const run = useCallback(async () => {
    const id = ++callId.current
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await fnRef.current()
      if (id === callId.current) setState({ data, error: null, loading: false })
    } catch (error) {
      if (id === callId.current) setState({ data: null, error, loading: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    run()
  }, [run])

  const setData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }))
  }, [])

  return { ...state, reload: run, setData }
}
