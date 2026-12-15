import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export default function CopyButton({ value, label = 'Salin' }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value))
    } catch {
      const ta = document.createElement('textarea')
      ta.value = String(value)
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button type="button" onClick={copy} className="btn-outline btn-sm shrink-0" aria-live="polite">
      {copied ? <Check className="h-3.5 w-3.5 text-daun-600" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {copied ? 'Tersalin' : label}
    </button>
  )
}
