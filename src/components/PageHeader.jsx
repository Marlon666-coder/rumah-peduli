import Kawung from './Kawung'

export default function PageHeader({ title, children, aside }) {
  return (
    <section className="relative overflow-hidden border-b border-nila-100 bg-kapas">
      <Kawung className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 text-nila-200 md:block" size={48} />
      <div className="container-page relative flex flex-col gap-4 py-12 md:flex-row md:items-end md:justify-between md:py-20">
        <div className="max-w-2xl">
          <h1 className="animate-rise text-4xl leading-[1.05] md:text-6xl">{title}</h1>
          {children && <p className="mt-4 animate-rise text-lg leading-relaxed text-slate-600 [animation-delay:.1s]">{children}</p>}
        </div>
        {aside}
      </div>
    </section>
  )
}
