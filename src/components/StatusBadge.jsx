const STYLES = {
  pending: 'bg-kunyit-100 text-kunyit-700',
  verified: 'bg-daun-100 text-daun-700',
  rejected: 'bg-red-100 text-red-700',
  active: 'bg-daun-100 text-daun-700',
  draft: 'bg-slate-100 text-slate-600',
  completed: 'bg-nila-100 text-nila-700',
  published: 'bg-daun-100 text-daun-700',
  inactive: 'bg-slate-100 text-slate-600',
  graduated: 'bg-nila-100 text-nila-700',
}

export default function StatusBadge({ status, children }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${STYLES[status] || 'bg-slate-100 text-slate-600'}`}>
      {children}
    </span>
  )
}
