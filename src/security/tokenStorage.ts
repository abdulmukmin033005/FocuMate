import { DataSensitivity, getAppData, removeAppData, saveAppData } from './data-store';

const TOKEN_KEY = 'access_token';

export async function saveToken(token: string) {
  if (!token) {
    throw new Error('Access token tidak boleh kosong');
  }

  await saveAppData(TOKEN_KEY, token, DataSensitivity.SENSITIVE);
}

export async function getToken() {
  return getAppData(TOKEN_KEY, DataSensitivity.SENSITIVE);
}

export async function deleteToken() {
  await removeAppData(TOKEN_KEY, DataSensitivity.SENSITIVE);
}

export async function hasToken() {
  const token = await getToken();
  return Boolean(token);
}