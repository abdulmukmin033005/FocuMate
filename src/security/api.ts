import { supabase } from '../../lib/supabase';
import { API_URL, SUPABASE_ANON_KEY, SUPABASE_URL } from './apiConfig';

/** Dilempar saat token hilang / ditolak server (401). Layar harus kembali ke login. */
export class SessionExpiredError extends Error {
  constructor(message = 'Sesi berakhir. Silakan login kembali.') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}

/**
 * "Secure interceptor": semua request ke protected API lewat fungsi ini,
 * sehingga header Authorization: Bearer <token> ditambahkan otomatis.
 * Token diambil dari session Supabase (sudah di-refresh otomatis jika perlu).
 */
export async function secureRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) {
    throw new SessionExpiredError('Token tidak ditemukan. Silakan login.');
  }

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  headers.set('Authorization', `Bearer ${token}`);

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    headers.set('apikey', SUPABASE_ANON_KEY);
  }

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL || API_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Permintaan API terlalu lama. Coba lagi.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 401) {
    // Token ditolak server: hapus session lokal. Event SIGNED_OUT akan
    // membuat guard di _layout.tsx mengembalikan pengguna ke halaman login.
    await supabase.auth.signOut({ scope: 'local' });
    throw new SessionExpiredError();
  }

  if (!response.ok) {
    let message = `Request gagal: ${response.status}`;

    try {
      const errorBody = (await response.json()) as {
        message?: string;
        msg?: string;
        error_description?: string;
      };
      message = errorBody.message ?? errorBody.msg ?? errorBody.error_description ?? message;
    } catch {
      // Biarkan pesan berbasis status jika respons bukan JSON.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    return (await response.text()) as T;
  }

  return (await response.json()) as T;
}