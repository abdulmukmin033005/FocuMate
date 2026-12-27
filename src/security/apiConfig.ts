const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
  ?.trim()
  .replace(/\/$/, '')
  .replace(/\/rest\/v1$/, '')
  ?? '';

export const SUPABASE_URL = supabaseUrl;
export const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

export const API_URL = SUPABASE_URL
  ? SUPABASE_URL
  : process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, '')
    ?? 'https://alamat-api-kamu.com';
