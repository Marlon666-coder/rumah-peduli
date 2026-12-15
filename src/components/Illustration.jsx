// Ilustrasi orang bergaya gambar tangan (dibuat dari Open Peeps, lisensi CC0).
// File SVG ada di src/assets/illustrations/. Panggil dengan nama file tanpa .svg.
const files = import.meta.glob('../assets/illustrations/*.svg', { eager: true, query: '?url', import: 'default' })

const urls = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.svg', ''), url]),
)

export const ILLUSTRATIONS = Object.keys(urls)

export default function Illustration({ name, alt = '', className = '', ...rest }) {
  const src = urls[name]
  if (!src) return null
  return <img src={src} alt={alt} className={className} draggable={false} loading="lazy" decoding="async" {...rest} />
}

/** Warna latar ilustrasi. Dipakai di content.js lewat properti `tone`. */
export const TONES = {
  kunyit: 'bg-kunyit-400',
  jambu: 'bg-jambu-200',
  daun: 'bg-daun-100',
  nila: 'bg-nila-200',
  langit: 'bg-[#CFE3F2]',
}
