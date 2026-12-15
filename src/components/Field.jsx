import { useId, cloneElement, isValidElement } from 'react'

/** Label + input + petunjuk + pesan error, dengan atribut aksesibilitas. */
export default function Field({ label, hint, error, required, children, className = '' }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const control = isValidElement(children)
    ? cloneElement(children, {
        id: children.props.id || id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required: children.props.required ?? required,
      })
    : children
  return (
    <div className={className}>
      {label && (
        <label htmlFor={isValidElement(children) ? children.props.id || id : undefined} className="label">
          {label}
          {required && <span className="ml-0.5 text-red-600" aria-hidden>*</span>}
        </label>
      )}
      {control}
      {hint && !error && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="error-text">
          {error}
        </p>
      )}
    </div>
  )
}
