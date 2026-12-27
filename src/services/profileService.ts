import { secureRequest } from '../security/api';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../security/apiConfig';

export interface Profile {
  id: string;
  email: string;
  created_at?: string;
  last_sign_in_at?: string;
}

type ProfileResponse = Profile | { user: Profile };

/** Protected endpoint: hanya menjawab 200 jika token valid. */
export async function getProfile(): Promise<Profile> {
  const data = await secureRequest<ProfileResponse>('/auth/v1/user', {
    method: 'GET',
  });

  return 'user' in data ? data.user : data;
}

export async function testAuthenticatedRequest() {
  try {
    const data = await getProfile();

    console.log('Authenticated request berhasil:', data);

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('Authenticated request gagal:', error);

    return {
      success: false,
      message: error instanceof Error ? error.message : 'Terjadi kesalahan',
    };
  }
}

export type UnauthenticatedTestResult = {
  rejected: boolean;
  status: number;
  message: string;
};

/**
 * Tes request TANPA token pengguna (tanpa header Authorization).
 * Server yang terlindungi harus menolaknya (401/403).
 */
export async function testUnauthenticatedRequest(): Promise<UnauthenticatedTestResult> {
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Accept: 'application/json',
      },
    });

    console.log('Request tanpa token -> status', response.status);

    return {
      rejected: !response.ok,
      status: response.status,
      message: response.ok
        ? 'Server menerima request tanpa token (endpoint TIDAK terlindungi).'
        : `Server menolak request tanpa token (${response.status}).`,
    };
  } catch {
    return {
      rejected: false,
      status: 0,
      message: 'Tidak dapat menghubungi server.',
    };
  }
}