import Kawung from './Kawung'

export default function PageHeader({ title, children, aside }) {
  return (
    <section className="relative overflow-hidden border-b border-nila-100 bg-kapas">
      <Kawung className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 text-nila-200 md:block" size={48} />
      <div className="container-page relative flex flex-col gap-4 py-10 md:flex-row md:items-end md:justify-between md:py-14">
        <div className="max-w-2xl">
          <h1 className="text-3xl md:text-4xl">{title}</h1>
          {children && <p className="mt-3 text-base leading-relaxed text-slate-600">{children}</p>}
        </div>
        {aside}
      </div>
    </section>
  )
}
