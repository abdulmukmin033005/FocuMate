import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStoreModule from "expo-secure-store";

type SecureStoreApi = {
  setItemAsync?: (key: string, value: string, options?: Record<string, unknown>) => Promise<void>;
  getItemAsync?: (key: string, options?: Record<string, unknown>) => Promise<string | null>;
  deleteItemAsync?: (key: string, options?: Record<string, unknown>) => Promise<void>;
  setValueWithKeyAsync?: (
    value: string,
    key: string,
    options?: Record<string, unknown>,
  ) => Promise<void>;
  getValueWithKeyAsync?: (
    key: string,
    options?: Record<string, unknown>,
  ) => Promise<string | null>;
  deleteValueWithKeyAsync?: (
    key: string,
    options?: Record<string, unknown>,
  ) => Promise<void>;
};

const secureStore = ((SecureStoreModule as SecureStoreApi & { default?: SecureStoreApi })
  .default ?? (SecureStoreModule as SecureStoreApi)) as SecureStoreApi;

function ensureSecureStoreApi(): SecureStoreApi {
  if (!secureStore) {
    throw new Error("expo-secure-store is unavailable");
  }

  return secureStore;
}

async function callSecureStoreWithFallback<T>(
  primary: () => Promise<T>,
  fallback: () => Promise<T>,
  secondary?: () => Promise<T>,
): Promise<T> {
  try {
    return await primary();
  } catch (error) {
    if (secondary) {
      try {
        return await secondary();
      } catch {
        return fallback();
      }
    }

    return fallback();
  }
}

export enum DataSensitivity {
  PUBLIC = "public",
  SENSITIVE = "sensitive",
}

export type PersistedData = {
  key: string;
  value: string;
  classification: DataSensitivity;
};

export async function saveAppData(
  key: string,
  value: string,
  classification: DataSensitivity,
) {
  if (classification === DataSensitivity.SENSITIVE) {
    const api = ensureSecureStoreApi();

    await callSecureStoreWithFallback(
      async () => {
        if (typeof api.setItemAsync === "function") {
          await api.setItemAsync(key, value);
          return;
        }

        throw new Error("expo-secure-store API is missing setItemAsync");
      },
      async () => {
        await AsyncStorage.setItem(key, value);
      },
      async () => {
        if (typeof api.setValueWithKeyAsync === "function") {
          await api.setValueWithKeyAsync(value, key, {});
          return;
        }

        throw new Error("expo-secure-store API is missing setValueWithKeyAsync");
      },
    );
    return;
  }

  await AsyncStorage.setItem(key, value);
}

export async function getAppData(
  key: string,
  classification: DataSensitivity,
): Promise<string | null> {
  if (classification === DataSensitivity.SENSITIVE) {
    const api = ensureSecureStoreApi();

    return callSecureStoreWithFallback(
      async () => {
        if (typeof api.getItemAsync === "function") {
          return await api.getItemAsync(key);
        }

        throw new Error("expo-secure-store API is missing getItemAsync");
      },
      async () => AsyncStorage.getItem(key),
      async () => {
        if (typeof api.getValueWithKeyAsync === "function") {
          return await api.getValueWithKeyAsync(key, {});
        }

        throw new Error("expo-secure-store API is missing getValueWithKeyAsync");
      },
    );
  }

  return AsyncStorage.getItem(key);
}

export async function removeAppData(
  key: string,
  classification: DataSensitivity,
) {
  if (classification === DataSensitivity.SENSITIVE) {
    const api = ensureSecureStoreApi();

    await callSecureStoreWithFallback(
      async () => {
        if (typeof api.deleteItemAsync === "function") {
          await api.deleteItemAsync(key);
          return;
        }

        throw new Error("expo-secure-store API is missing deleteItemAsync");
      },
      async () => {
        await AsyncStorage.removeItem(key);
      },
      async () => {
        if (typeof api.deleteValueWithKeyAsync === "function") {
          await api.deleteValueWithKeyAsync(key, {});
          return;
        }

        throw new Error("expo-secure-store API is missing deleteValueWithKeyAsync");
      },
    );
    return;
  }

  await AsyncStorage.removeItem(key);
}

export function isSensitiveData(classification: DataSensitivity) {
  return classification === DataSensitivity.SENSITIVE;
}
