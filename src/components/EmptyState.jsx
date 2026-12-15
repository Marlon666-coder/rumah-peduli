export default function EmptyState({ title, children, action, className = '' }) {
  return (
    <div className={`rounded-xl border border-dashed border-nila-200 px-6 py-12 text-center ${className}`}>
      <p className="font-semibold text-nila-900">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
