// Menyimpan kode referensi donasi terakhir di perangkat donatur, supaya
// donatur bisa kembali ke halaman status tanpa mencatat kode secara manual.
const KEY = 'rumah-peduli-donasi'

export function getRecentRefs() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(list) ? list.slice(0, 5) : []
  } catch {
    return []
  }
}

export function rememberRef(ref, programTitle) {
  try {
    const list = getRecentRefs().filter((x) => x.ref !== ref)
    list.unshift({ ref, programTitle, at: new Date().toISOString() })
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 5)))
  } catch {
    /* penyimpanan browser tidak tersedia */
  }
}
