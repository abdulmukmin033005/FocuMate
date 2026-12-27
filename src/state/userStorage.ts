import {
    DataSensitivity,
    getAppData,
    removeAppData,
    saveAppData,
} from '../security/data-store';

const KEY = 'user_prefs';

export type UserPrefs = {
  displayName: string;
  theme: 'light' | 'dark';
  motivationText: string;
};

export const DEFAULT_PREFS: UserPrefs = {
  displayName: '',
  theme: 'light',
  motivationText: 'Mulai dari satu langkah kecil. Konsistensi akan membawamu lebih jauh.',
};

export async function loadUserPrefs(): Promise<UserPrefs> {
  try {
    const raw = await getAppData(KEY, DataSensitivity.PUBLIC);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS; 
  }
}

export async function saveUserPrefs(prefs: UserPrefs) {
  await saveAppData(KEY, JSON.stringify(prefs), DataSensitivity.PUBLIC);
}

export async function clearUserPrefs() {
  await removeAppData(KEY, DataSensitivity.PUBLIC);
}