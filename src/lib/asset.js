/**
 * Alamat file di folder `public/` dengan prefix nama repository,
 * agar gambar tetap tampil di https://USERNAME.github.io/rumah-peduli/
 * Contoh: asset('images/foto.jpg') -> '/rumah-peduli/images/foto.jpg'
 */
export function asset(path) {
  if (!path) return ''
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '')
}
