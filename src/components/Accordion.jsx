import { useId, useState } from 'react'
import { Plus } from 'lucide-react'

export default function Accordion({ items }) {
  const [open, setOpen] = useState(0)
  const id = useId()
  return (
    <div className="divide-y divide-nila-100 border-y border-nila-100">
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={it.q}>
            <h3 className="font-sans">
              <button
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-base font-bold text-nila-900 sm:text-lg"
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {it.q}
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-nila-200 transition-transform duration-300 ${isOpen ? 'rotate-45 bg-nila-900 text-white' : ''}`}>
                  <Plus className="h-4 w-4" aria-hidden />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-${i}`}
              role="region"
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden">
                <p className="max-w-prose pb-5 text-slate-600">{it.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
