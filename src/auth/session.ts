import { DataSensitivity, getAppData, removeAppData, saveAppData } from "../security/data-store";
import { deleteToken, getToken } from "../security/tokenStorage";

const AUTH_STORAGE_KEY = "focusmate_auth_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; 

type AuthSession = {
  email: string;
  loggedInAt: string;
};

export async function saveAuthSession(email: string) {
  const session: AuthSession = {
    email: email.trim(),
    loggedInAt: new Date().toISOString(),
  };

  await saveAppData(
    AUTH_STORAGE_KEY,
    JSON.stringify(session),
    DataSensitivity.SENSITIVE,
  );
}

export async function getAuthSession(): Promise<AuthSession | null> {
  try {
    const rawSession = await getAppData(
      AUTH_STORAGE_KEY,
      DataSensitivity.SENSITIVE,
    );

    if (!rawSession) {
      return null;
    }

    const parsedSession = JSON.parse(rawSession) as Partial<AuthSession>;

    if (!parsedSession.email || !parsedSession.loggedInAt) {
      await clearAuthSession();
      return null;
    }

    const loginTime = new Date(parsedSession.loggedInAt).getTime();
    const now = Date.now();

    if (Number.isNaN(loginTime) || now - loginTime > SESSION_TTL_MS) {
      await clearAuthSession();
      return null;
    }

    const token = await getToken();
    if (!token) {
      await clearAuthSession();
      return null;
    }

    return {
      email: parsedSession.email,
      loggedInAt: parsedSession.loggedInAt,
    };
  } catch {
    await clearAuthSession();
    return null;
  }
}

export async function isAuthenticated() {
  return !!(await getAuthSession());
}

export async function clearAuthSession() {
  await Promise.all([
    removeAppData(AUTH_STORAGE_KEY, DataSensitivity.SENSITIVE),
    deleteToken(),
  ]);
}

export async function getCurrentUserEmail() {
  const session = await getAuthSession();
  return session?.email ?? null;
}
