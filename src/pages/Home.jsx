import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react'
import Kawung from '@/components/Kawung'
import Illustration, { TONES } from '@/components/Illustration'
import ProgramCard from '@/components/ProgramCard'
import PostCard from '@/components/PostCard'
import DonateForm from '@/components/DonateForm'
import Marquee from '@/components/Marquee'
import Reveal from '@/components/Reveal'
import CountUp from '@/components/CountUp'
import Accordion from '@/components/Accordion'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { formatDate, formatRupiahShort } from '@/lib/format'
import { faq, hero, pillars, posts, programs, stats, stories } from '@/data/content'
import { site } from '@/config/site'

const activePrograms = programs.filter((p) => p.status === 'active')
const latestPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)

/** Teks dengan **tebal** sederhana */
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') ? <strong key={i} className="font-bold text-nila-900">{part.slice(2, -2)}</strong> : part,
  )
}

function HeroArt() {
  return (
    <div className="relative mx-auto aspect-[5/6] w-full max-w-[30rem]" aria-hidden>
      <div className="absolute -left-6 top-6 h-28 w-28 overflow-hidden rounded-full bg-daun-100 text-daun-600/40 sm:h-36 sm:w-36">
        <Kawung className="h-full w-full animate-spinslow motion-reduce:animate-none" size={36} />
      </div>
      <div className="absolute bottom-0 left-0 h-[68%] w-[47%] animate-rise rounded-t-full bg-kunyit-400 [animation-delay:.25s]" />
      <div className="absolute bottom-0 right-0 h-[86%] w-[47%] animate-rise rounded-t-full bg-jambu-200 [animation-delay:.4s]" />
      <div className="absolute bottom-0 left-[3%] h-[80%] w-[41%] animate-rise [animation-delay:.6s]">
        <Illustration name="full-ibu" loading="eager" className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 animate-bob motion-reduce:animate-none" />
      </div>
      <div className="absolute bottom-0 right-[2%] h-[95%] w-[43%] animate-rise [animation-delay:.75s]">
        <Illustration name="full-pemuda" loading="eager" className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 animate-bob [animation-delay:-3s] motion-reduce:animate-none" />
      </div>
      <div className="absolute -bottom-4 right-[-4%] animate-rise rounded-2xl bg-white px-4 py-3 shadow-xl shadow-nila-950/30 [animation-delay:1s] sm:right-[-10%]">
        <p className="text-xs text-slate-500">Sudah disalurkan</p>
        <p className="tabular font-display text-xl font-extrabold text-nila-900">{formatRupiahShort(stats.distributed)}</p>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-nila-950 text-white">
      <Kawung className="pointer-events-none absolute inset-0 text-nila-900" size={80} />
      <div className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-nila-700/40 blur-3xl" aria-hidden />
      <div className="container-page relative grid items-center gap-12 pb-16 pt-12 md:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:pb-24">
        <div>
          <h1 className="animate-rise font-display text-[2.6rem] leading-[1.02] text-white sm:text-6xl lg:text-[4.4rem]">{hero.title}</h1>
          <p className="mt-6 max-w-xl animate-rise text-lg leading-relaxed text-nila-200 [animation-delay:.15s]">{hero.subtitle}</p>

          <div className="mx-auto my-10 max-w-[17rem] sm:max-w-sm lg:hidden"><HeroArt /></div>

          <div className="mt-8 max-w-md animate-rise rounded-3xl bg-white p-5 text-ink shadow-2xl shadow-black/30 [animation-delay:.3s] sm:p-6">
            <p className="mb-4 font-display text-lg font-bold text-nila-900">Mulai berdonasi</p>
            <DonateForm />
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-daun-600" aria-hidden /> Transfer ke rekening resmi yayasan, konfirmasi lewat WhatsApp.
            </p>
          </div>
        </div>
        <div className="hidden lg:block"><HeroArt /></div>
      </div>
    </section>
  )
}

function Pillars() {
  return (
    <section className="container-page py-20 md:py-28">
      <Reveal className="max-w-2xl">
        <h2 className="text-3xl leading-tight md:text-5xl">Kenapa berdonasi lewat Rumah Peduli</h2>
        <p className="mt-4 text-lg text-slate-600">Kami menjaga donasi Anda dengan cara yang sederhana: langsung, terbuka, dan didampingi sampai tuntas.</p>
      </Reveal>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((p, i) => (
          <Reveal key={p.title} delay={i * 110} className="group">
            <div className={`relative h-60 overflow-hidden rounded-[2rem] ${TONES[p.tone] || TONES.kunyit}`}>
              <Kawung className="absolute inset-0 text-white/30" size={44} />
              <Illustration
                name={p.illustration}
                className="absolute bottom-0 left-1/2 h-[88%] w-auto -translate-x-1/2 transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-[1.04]"
              />
            </div>
            <p className="mt-5 font-display text-5xl font-extrabold tracking-tight text-nila-900">{p.figure}</p>
            <h3 className="mt-1 font-sans text-lg font-bold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Impact() {
  const items = [
    { value: stats.collected, label: 'Dana terkumpul', format: (n) => formatRupiahShort(n) },
    { value: stats.distributed, label: 'Sudah disalurkan', format: (n) => formatRupiahShort(n) },
    { value: stats.beneficiaries, label: 'Penerima manfaat aktif' },
    { value: stats.donors, label: 'Donatur' },
  ]
  return (
    <section className="relative overflow-hidden bg-nila-900 text-white">
      <Kawung className="pointer-events-none absolute inset-0 text-nila-800" size={64} />
      <div className="container-page relative py-20 md:py-24">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="max-w-xl text-3xl leading-tight text-white md:text-5xl">Yang sudah kita lakukan bersama</h2>
          <p className="text-sm text-nila-200">
            Data per {formatDate(stats.updatedAt)}.{' '}
            <Link to="/laporan" className="font-semibold text-kunyit-400 underline underline-offset-4 hover:text-kunyit-200">Lihat laporan lengkap</Link>
          </p>
        </Reveal>
        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {items.map((it, i) => (
            <Reveal key={it.label} delay={i * 120} className="border-t border-nila-600 pt-6">
              <dd className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                <CountUp value={it.value} format={it.format} />
              </dd>
              <dt className="mt-2 text-sm text-nila-200">{it.label}</dt>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Stories() {
  const track = useRef(null)
  const scroll = (dir) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('li')
    el.scrollBy({ left: dir * ((card?.offsetWidth || 400) + 24), behavior: 'smooth' })
  }
  return (
    <section className="overflow-hidden bg-kapas py-20 md:py-28">
      <div className="container-page">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="text-3xl leading-tight md:text-5xl">Cerita dari mereka</h2>
            <p className="mt-4 text-lg text-slate-600">Apa arti bantuan rutin bagi keluarga yang kami dampingi, dengan kata-kata mereka sendiri.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => scroll(-1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-nila-200 bg-white text-nila-900 transition hover:bg-nila-900 hover:text-white" aria-label="Cerita sebelumnya">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button onClick={() => scroll(1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-nila-200 bg-white text-nila-900 transition hover:bg-nila-900 hover:text-white" aria-label="Cerita berikutnya">
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </Reveal>
      </div>
      <ul
        ref={track}
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-4 pb-4 sm:px-6 lg:px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
        aria-label="Cerita penerima manfaat"
      >
        {stories.map((s) => (
          <li key={s.name} className="w-[86%] shrink-0 snap-start sm:w-[26rem]">
            <article className="flex h-full flex-col rounded-[2rem] bg-white p-3 shadow-sm ring-1 ring-nila-100">
              <div className={`relative h-64 overflow-hidden rounded-[1.6rem] ${TONES[s.tone] || TONES.kunyit}`}>
                <Kawung className="absolute inset-0 text-white/30" size={40} />
                <Illustration name={s.illustration} alt={`Ilustrasi ${s.name}`} className="absolute bottom-0 left-1/2 h-[90%] w-auto -translate-x-1/2" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-2xl leading-snug">{s.headline}</h3>
                <blockquote className="mt-3 flex-1 leading-relaxed text-slate-600">“<Rich text={s.quote} />”</blockquote>
                <p className="mt-5 border-t border-nila-100 pt-4 text-sm">
                  <span className="font-bold text-nila-900">{s.name}</span>
                  <span className="block text-slate-500">{s.role}, {s.place}</span>
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ProgramsSection() {
  return (
    <section className="container-page py-20 md:py-28">
      <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <h2 className="text-3xl leading-tight md:text-5xl">Program yang sedang berjalan</h2>
          <p className="mt-4 text-lg text-slate-600">Pilih program yang ingin Anda dukung. Setiap program punya target dan laporan penyalurannya sendiri.</p>
        </div>
        <Link to="/program" className="btn-outline self-start rounded-full sm:self-auto">
          Semua program <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </Reveal>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {activePrograms.slice(0, 6).map((p, i) => (
          <Reveal key={p.slug} delay={i * 110}><ProgramCard program={p} /></Reveal>
        ))}
      </div>
    </section>
  )
}

const STEPS = [
  { title: 'Pilih program dan nominal', text: 'Tentukan program yang ingin dibantu, sekali atau rutin setiap bulan.' },
  { title: 'Transfer ke rekening yayasan', text: 'Gunakan rekening resmi atas nama Yayasan Rumah Peduli.' },
  { title: 'Kirim bukti lewat WhatsApp', text: 'Pengurus mencatat donasi Anda dan memasukkannya ke laporan bulan berjalan.' },
]

function Steps() {
  return (
    <section className="bg-nila-50">
      <div className="container-page py-20 md:py-24">
        <Reveal><h2 className="max-w-xl text-3xl leading-tight md:text-5xl">Cara berdonasi</h2></Reveal>
        <ol className="relative mt-12 grid gap-10 md:grid-cols-3">
          <div className="absolute left-5 right-5 top-5 hidden h-px bg-nila-200 md:block" aria-hidden />
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 140} className="relative">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-nila-900 font-display font-bold text-white ring-8 ring-nila-50">{i + 1}</span>
              <h3 className="mt-5 font-sans text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-slate-600">{s.text}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal delay={300}>
          <Link to="/donasi" className="btn-dark mt-12 rounded-full px-6 py-3">Lihat rekening donasi</Link>
        </Reveal>
      </div>
    </section>
  )
}

function News() {
  if (!latestPosts.length) return null
  return (
    <section className="container-page py-20 md:py-28">
      <Reveal className="flex items-end justify-between gap-4">
        <h2 className="text-3xl leading-tight md:text-5xl">Kabar dari lapangan</h2>
        <Link to="/berita" className="shrink-0 text-sm font-semibold text-nila-600 hover:text-nila-900">Semua kabar</Link>
      </Reveal>
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {latestPosts.map((p, i) => (
          <Reveal key={p.slug} delay={i * 110}><PostCard post={p} /></Reveal>
        ))}
      </div>
    </section>
  )
}

function Faq() {
  const wa = site.contact.whatsapp
  return (
    <section className="border-t border-nila-100">
      <div className="container-page grid gap-12 py-20 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <h2 className="text-3xl leading-tight md:text-5xl">Pertanyaan yang sering diajukan</h2>
          <p className="mt-4 text-slate-600">Masih ada yang ingin ditanyakan? Pengurus kami siap menjawab.</p>
          {wa && (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn-outline mt-6 rounded-full">
              <MessageCircle className="h-4 w-4" aria-hidden /> Tanya lewat WhatsApp
            </a>
          )}
        </Reveal>
        <Reveal delay={120}><Accordion items={faq} /></Reveal>
      </div>
    </section>
  )
}

function ClosingCta() {
  return (
    <section className="relative overflow-hidden bg-kunyit-400">
      <Kawung className="pointer-events-none absolute inset-0 text-kunyit-500/60" size={64} />
      <div className="container-page relative grid items-end gap-8 pt-16 md:grid-cols-[1.3fr_0.7fr] md:pt-20">
        <Reveal className="pb-16 md:pb-24">
          <h2 className="max-w-2xl text-4xl leading-[1.05] text-nila-950 md:text-6xl">Bantu satu keluarga melewati bulan ini dengan tenang.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/donasi" className="btn rounded-full bg-nila-950 px-7 py-3.5 text-base text-white hover:bg-nila-800">Donasi sekarang</Link>
            <Link to="/donasi?frekuensi=bulanan" className="btn rounded-full border-2 border-nila-950 px-7 py-3.5 text-base text-nila-950 hover:bg-nila-950 hover:text-white">Jadi donatur bulanan</Link>
          </div>
        </Reveal>
        <Reveal delay={150} className="relative mx-auto h-72 w-full max-w-xs md:h-96">
          <Illustration name="full-rani" className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2" />
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  useDocumentTitle(null)
  return (
    <>
      <Hero />
      <div className="bg-kunyit-400 py-4 font-display text-lg font-bold text-nila-950 md:text-xl">
        <Marquee items={['Santunan bulanan anak yatim', 'Beasiswa sekolah', 'Paket sembako lansia', 'Laporan terbuka setiap bulan', 'Didampingi relawan']} />
      </div>
      <Pillars />
      <Impact />
      <Stories />
      <ProgramsSection />
      <Steps />
      <News />
      <Faq />
      <ClosingCta />
    </>
  )
}
