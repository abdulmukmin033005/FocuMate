import { API_URL, SUPABASE_ANON_KEY, SUPABASE_URL } from '../security/apiConfig';
import { saveToken } from '../security/tokenStorage';
import type { AuthResponse, LoginPayload } from './authTypes';

type SupabaseAuthData = {
  access_token?: string;
  token_type?: string;
  user?: {
    id: string;
    email?: string;
    user_metadata?: { name?: string };
  };
  message?: string;
  msg?: string;
  error_description?: string;
};

async function readJson(response: Response) {
  try {
    return await response.json() as SupabaseAuthData;
  } catch {
    return {} as SupabaseAuthData;
  }
}

function getErrorMessage(data: SupabaseAuthData, fallback: string) {
  return data.msg ?? data.message ?? data.error_description ?? fallback;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    let response: Response;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      try {
        response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Permintaan login ke Supabase terlalu lama. Coba lagi.');
      }
      throw new Error('Tidak dapat terhubung ke Supabase.');
    }

    const data = await readJson(response);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, 'Email atau password salah'));
    }

    if (!data.access_token || !data.user) {
      throw new Error('Supabase tidak mengirim access token atau data user');
    }

    await saveToken(data.access_token);

    return {
      access_token: data.access_token,
      token_type: data.token_type ?? 'Bearer',
      user: {
        id: data.user.id,
        name: data.user.user_metadata?.name,
        email: data.user.email ?? payload.email,
      },
    };
  }

  if (!API_URL || API_URL.includes('alamat-api-kamu.com')) {
    throw new Error('API URL belum dikonfigurasi. Isi EXPO_PUBLIC_API_URL.');
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Periksa API URL dan koneksi internet.');
  }

  const data = await readJson(response) as unknown as AuthResponse;

  if (!response.ok) {
    throw new Error(getErrorMessage(data as unknown as SupabaseAuthData, 'Email atau password salah'));
  }

  if (!data.access_token || !data.user) {
    throw new Error('Server tidak mengirim access token atau data user');
  }

  await saveToken(data.access_token);
  return data;
}

export async function register(payload: LoginPayload): Promise<AuthResponse> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Konfigurasi Supabase belum tersedia');
  }

  let response: Response;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Pendaftaran ke Supabase terlalu lama. Coba lagi.');
    }
    throw new Error('Tidak dapat terhubung ke Supabase.');
  }

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(getErrorMessage(data, 'Pendaftaran gagal'));
  }

  if (data.access_token && data.user) {
    await saveToken(data.access_token);
    return {
      access_token: data.access_token,
      token_type: data.token_type ?? 'Bearer',
      user: {
        id: data.user.id,
        name: data.user.user_metadata?.name,
        email: data.user.email ?? payload.email,
      },
    };
  }

  return {
    message: 'Pendaftaran berhasil. Konfirmasi email jika Supabase meminta verifikasi.',
    user: {
      id: payload.email,
      email: payload.email,
    },
  };
}

export async function resendConfirmationEmail(email: string): Promise<void> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Konfigurasi Supabase belum tersedia');
  }

  let response: Response;

  try {
    response = await fetch(`${SUPABASE_URL}/auth/v1/resend`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        type: 'signup',
        email,
      }),
    });
  } catch {
    throw new Error('Tidak dapat mengirim ulang email konfirmasi.');
  }

  if (!response.ok) {
    const data = await readJson(response);
    throw new Error(getErrorMessage(data, 'Gagal mengirim ulang email konfirmasi'));
  }
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Konfigurasi Supabase belum tersedia');
  }

  let response: Response;

  try {
    response = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email }),
    });
  } catch {
    throw new Error('Tidak dapat mengirim email reset password.');
  }

  if (!response.ok) {
    const data = await readJson(response);
    throw new Error(getErrorMessage(data, 'Gagal mengirim email reset password'));
  }
}