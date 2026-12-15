import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && /^https?:\/\//.test(supabaseUrl),
)

/**
 * Klien Supabase. Bernilai `null` jika environment variable belum diisi,
 * sehingga UI dapat menampilkan pesan konfigurasi, bukan data palsu.
 * Hanya anon/publishable key yang dipakai di sini. Keamanan data dijaga
 * oleh Row Level Security di database.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // HashRouter memakai "#", jadi deteksi token di URL dimatikan.
        detectSessionInUrl: false,
        storageKey: 'rumah-peduli-auth',
      },
    })
  : null

export class ConfigError extends Error {
  constructor() {
    super(
      'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY, lalu build ulang.',
    )
    this.name = 'ConfigError'
  }
}

export function db() {
  if (!supabase) throw new ConfigError()
  return supabase
}

/** Ubah error Supabase/Postgres menjadi pesan yang mudah dipahami. */
export function toMessage(error) {
  if (!error) return 'Terjadi kesalahan yang tidak diketahui.'
  if (typeof error === 'string') return error
  const msg = error.message || String(error)
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.'
  }
  if (/Invalid login credentials/i.test(msg)) return 'Email atau kata sandi salah.'
  if (/Email not confirmed/i.test(msg)) return 'Email belum dikonfirmasi. Konfirmasi lewat Supabase Dashboard.'
  if (/row-level security/i.test(msg)) return 'Akses ditolak. Akun ini tidak memiliki izin untuk tindakan tersebut.'
  if (/duplicate key value.*slug/i.test(msg)) return 'Slug sudah dipakai. Gunakan slug lain.'
  if (/violates foreign key/i.test(msg)) return 'Data masih dipakai oleh data lain sehingga tidak bisa dihapus.'
  if (/The object exceeded the maximum allowed size|Payload too large/i.test(msg)) {
    return 'Ukuran file terlalu besar.'
  }
  if (/mime type .* is not supported/i.test(msg)) return 'Jenis file tidak didukung.'
  return msg
}

/** Lempar error bila respons Supabase gagal, kembalikan data bila berhasil. */
export function unwrap({ data, error }) {
  if (error) throw new Error(toMessage(error))
  return data
}
