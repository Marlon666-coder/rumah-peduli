import { Link } from 'react-router-dom'
import { ArrowRight, FileSearch, HandCoins, Upload, BadgeCheck } from 'lucide-react'
import Kawung from '@/components/Kawung'
import ProgramCard from '@/components/ProgramCard'
import ProgressBar from '@/components/ProgressBar'
import ProgramCover from '@/components/ProgramCover'
import { ConfigNotice, EmptyState, ErrorState, LoadingState } from '@/components/States'
import { useAsync } from '@/hooks/useAsync'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getFeaturedProgram, listPublicPrograms } from '@/services/programs'
import { getPublicStats } from '@/services/finance'
import { listPublishedPosts } from '@/services/posts'
import { formatDate, formatNumber, formatRupiah } from '@/lib/format'
import { isSupabaseConfigured } from '@/lib/supabase'
import { POST_CATEGORIES } from '@/lib/constants'
import { site } from '@/config/site'

function FeaturedProgram() {
  const state = useAsync(getFeaturedProgram, [])
  if (state.loading) return <div className="h-[22rem] animate-pulse rounded-2xl bg-nila-800" aria-hidden />
  if (state.error) return <ErrorState error={state.error} onRetry={state.reload} />
  const p = state.data
  if (!p) {
    return (
      <div className="rounded-2xl bg-white p-6 text-sm text-slate-600">
        <p className="font-semibold text-nila-900">Belum ada program yang dibuka</p>
        <p className="mt-1">Program santunan akan tampil di sini setelah pengurus mengaktifkannya dari dashboard admin.</p>
      </div>
    )
  }
  const remaining = Math.max(0, Number(p.target_amount) - Number(p.collected_amount))
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-2xl shadow-nila-950/40">
      <div className="aspect-[16/9] bg-nila-100">
        <ProgramCover program={p} />
      </div>
      <div className="p-6">
        <p className="text-xs font-semibold text-nila-600">Sedang menggalang dana</p>
        <h2 className="mt-1 text-xl leading-snug">{p.title}</h2>
        <div className="mt-4">
          <ProgressBar collected={p.collected_amount} target={p.target_amount} size="lg" />
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Terkumpul</dt>
            <dd className="tabular font-bold text-nila-900">{formatRupiah(p.collected_amount)}</dd>
          </div>
          <div className="text-right">
            <dt className="text-xs text-slate-500">{p.target_amount > 0 ? 'Masih dibutuhkan' : 'Donatur'}</dt>
            <dd className="tabular font-bold text-nila-900">
              {p.target_amount > 0 ? formatRupiah(remaining) : formatNumber(p.donor_count)}
            </dd>
          </div>
        </dl>
        <div className="mt-5 flex gap-2">
          <Link to={`/donasi/${p.slug}`} className="btn-primary flex-1">
            Donasi untuk program ini
          </Link>
          <Link to={`/program/${p.slug}`} className="btn-outline">
            Detail
          </Link>
        </div>
      </div>
    </article>
  )
}

function TransparencyStrip() {
  const state = useAsync(getPublicStats, [])
  if (!isSupabaseConfigured) return null
  if (state.error) return null
  const s = state.data
  const items = [
    { label: 'Donasi terverifikasi terkumpul', value: s ? formatRupiah(s.total_collected) : '…' },
    { label: 'Sudah disalurkan', value: s ? formatRupiah(s.total_distributed) : '…' },
    { label: 'Penerima manfaat aktif', value: s ? `${formatNumber(s.active_beneficiaries)} orang` : '…' },
    { label: 'Donasi tercatat', value: s ? formatNumber(s.donor_count) : '…' },
  ]
  return (
    <section className="border-b border-nila-100 bg-white">
      <div className="container-page py-8">
        <dl className="grid grid-cols-2 gap-y-6 lg:grid-cols-4 lg:divide-x lg:divide-nila-100">
          {items.map((it) => (
            <div key={it.label} className="lg:px-6 lg:first:pl-0">
              <dt className="text-sm text-slate-500">{it.label}</dt>
              <dd className="tabular mt-1 text-xl font-extrabold text-nila-900 sm:text-2xl">{it.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-xs text-slate-500">
          Angka dihitung langsung dari database: hanya donasi yang sudah dicocokkan pengurus dengan mutasi rekening.{' '}
          <Link to="/laporan" className="font-semibold text-nila-600 underline underline-offset-2">
            Lihat rincian laporan
          </Link>
        </p>
      </div>
    </section>
  )
}

const STEPS = [
  { icon: HandCoins, title: 'Pilih program dan nominal', text: 'Isi formulir donasi. Anda akan mendapat kode referensi dan nominal transfer dengan tiga digit kode unik.' },
  { icon: FileSearch, title: 'Transfer ke rekening yayasan', text: 'Transfer tepat sesuai nominal yang tertera agar donasi mudah dicocokkan dengan mutasi rekening.' },
  { icon: Upload, title: 'Unggah bukti transfer', text: 'Kirim foto atau PDF bukti transfer dari halaman status donasi Anda.' },
  { icon: BadgeCheck, title: 'Pengurus memverifikasi', text: 'Setelah dana diterima, donasi Anda masuk ke total program dan laporan keuangan.' },
]

function ProgramsSection() {
  const state = useAsync(() => listPublicPrograms({ status: 'active', limit: 6 }), [])
  return (
    <section className="container-page py-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <h2 className="text-2xl md:text-3xl">Program yang sedang berjalan</h2>
          <p className="mt-2 text-slate-600">Pilih program yang ingin Anda dukung. Setiap program punya target dan laporan penyalurannya sendiri.</p>
        </div>
        <Link to="/program" className="btn-outline self-start sm:self-auto">
          Semua program <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className="mt-8">
        {state.loading ? (
          <LoadingState />
        ) : state.error ? (
          <ErrorState error={state.error} onRetry={state.reload} />
        ) : state.data.length === 0 ? (
          <EmptyState title="Belum ada program aktif">Program akan tampil di sini setelah diaktifkan oleh pengurus.</EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {state.data.map((p) => (
              <ProgramCard key={p.id} program={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function NewsSection() {
  const state = useAsync(() => listPublishedPosts({ limit: 3 }), [])
  if (state.loading || state.error || !state.data?.length) return null
  return (
    <section className="container-page py-16">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl md:text-3xl">Kabar terbaru</h2>
        <Link to="/berita" className="text-sm font-semibold text-nila-600 hover:text-nila-800">
          Semua kabar
        </Link>
      </div>
      <ul className="mt-6 divide-y divide-nila-100 border-y border-nila-100">
        {state.data.map((post) => (
          <li key={post.id}>
            <Link to={`/berita/${post.slug}`} className="group grid gap-1 py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <p className="text-sm text-slate-500">
                {formatDate(post.published_at)}
                <span className="block text-xs text-nila-600">{POST_CATEGORIES[post.category]}</span>
              </p>
              <div>
                <h3 className="text-lg group-hover:text-nila-600">{post.title}</h3>
                {post.excerpt && <p className="mt-1 text-sm text-slate-600">{post.excerpt}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Home() {
  useDocumentTitle(null)
  return (
    <>
      <section className="relative overflow-hidden bg-nila-900 text-white">
        <Kawung className="pointer-events-none absolute inset-0 text-nila-700" size={72} opacity={0.55} />
        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-nila-950 via-nila-900/95 to-nila-900/40" aria-hidden />
        <div className="container-page relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className="text-4xl leading-[1.08] text-white sm:text-5xl lg:text-[3.6rem]">{site.tagline}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-nila-100">
              Kami menyalurkan santunan rutin, beasiswa, dan bahan pokok. Setiap donasi dicocokkan dengan mutasi rekening
              sebelum dihitung, dan laporannya bisa Anda baca kapan saja.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/donasi" className="btn-primary px-6 py-3 text-base">
                Donasi sekarang
              </Link>
              <Link to="/laporan" className="btn border border-nila-500 px-6 py-3 text-base text-white hover:bg-nila-800">
                Baca laporan keuangan
              </Link>
            </div>
          </div>
          <div className="w-full max-w-md justify-self-center lg:justify-self-end">
            {isSupabaseConfigured ? <FeaturedProgram /> : <ConfigNotice />}
          </div>
        </div>
      </section>

      <TransparencyStrip />
      <ProgramsSection />

      <section className="bg-kapas">
        <div className="container-page py-16">
          <h2 className="text-2xl md:text-3xl">Alur donasi transfer bank</h2>
          <p className="mt-2 max-w-xl text-slate-600">
            Empat langkah dari formulir sampai donasi Anda tercatat di laporan.
          </p>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-nila-800 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <s.icon className="h-5 w-5 text-kunyit-600" aria-hidden />
                </div>
                <h3 className="mt-4 text-base">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/donasi" className="btn-dark">Mulai berdonasi</Link>
            <Link to="/konfirmasi" className="btn-outline">Saya sudah transfer</Link>
          </div>
        </div>
      </section>

      <NewsSection />
    </>
  )
}

