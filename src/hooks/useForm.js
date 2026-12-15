import { useCallback, useState } from 'react'

/** State formulir sederhana: values, setter per field, dan error per field. */
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})

  const set = useCallback(
    (key) => (e) => {
      const value = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e
      setValues((v) => ({ ...v, [key]: value }))
      setErrors((er) => (er[key] ? { ...er, [key]: undefined } : er))
    },
    [],
  )

  const reset = useCallback((next) => {
    setValues(next)
    setErrors({})
  }, [])

  return { values, setValues, set, errors, setErrors, reset }
}
