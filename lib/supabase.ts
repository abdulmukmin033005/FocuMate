import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../src/security/apiConfig';
import {
    DataSensitivity,
    getAppData,
    removeAppData,
    saveAppData,
} from '../src/security/data-store';

// Storage adapter: session Supabase disimpan lewat SecureStore
// (dengan fallback yang sudah ada di data-store.ts).
const secureStorage = {
  getItem: async (key: string) => {
    if (Platform.OS === 'web') {
      // Expo Router can render on the server, where browser storage is unavailable.
      if (typeof window === 'undefined') return null;
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }

    return getAppData(key, DataSensitivity.SENSITIVE);
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(key, value);
      return;
    }

    await saveAppData(key, value, DataSensitivity.SENSITIVE);
  },
  removeItem: async (key: string) => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(key);
      return;
    }

    await removeAppData(key, DataSensitivity.SENSITIVE);
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: secureStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
