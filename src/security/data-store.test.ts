import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    setItem: vi.fn(),
    getItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));
vi.mock("expo-secure-store", () => {
  const native = {
    setValueWithKeyAsync: vi.fn(),
    getValueWithKeyAsync: vi.fn(),
    deleteValueWithKeyAsync: vi.fn(),
  };

  return {
    __esModule: true,
    default: native,
    ...native,
  };
});

import { DataSensitivity, getAppData, removeAppData, saveAppData } from "./data-store";

describe("data-store secure storage compatibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("removes sensitive data when expo-secure-store is exposed via default export", async () => {
    const deleteValueWithKeyAsync = vi.fn();
    const secureStore = await import("expo-secure-store");
    const target = "default" in secureStore ? secureStore.default : secureStore;

    (target as any).deleteValueWithKeyAsync = deleteValueWithKeyAsync;

    await expect(removeAppData("auth-token", DataSensitivity.SENSITIVE)).resolves.toBeUndefined();
    expect(deleteValueWithKeyAsync).toHaveBeenCalledWith("auth-token", {});
  });

  it("stores and reads sensitive data through normalized secure-store API", async () => {
    const secureStore = await import("expo-secure-store");
    const target = "default" in secureStore ? secureStore.default : secureStore;
    const setValueWithKeyAsync = vi.fn().mockResolvedValue(undefined);
    const getValueWithKeyAsync = vi.fn().mockResolvedValue("secret");
    (target as any).setValueWithKeyAsync = setValueWithKeyAsync;
    (target as any).getValueWithKeyAsync = getValueWithKeyAsync;

    await saveAppData("session", "secret", DataSensitivity.SENSITIVE);
    await expect(getAppData("session", DataSensitivity.SENSITIVE)).resolves.toBe("secret");

    expect(setValueWithKeyAsync).toHaveBeenCalledWith("secret", "session", {});
    expect(getValueWithKeyAsync).toHaveBeenCalledWith("session", {});
  });

  it("falls back to async storage when secure-store call throws", async () => {
    const secureStore = await import("expo-secure-store");
    const target = "default" in secureStore ? secureStore.default : secureStore;
    const asyncStorage = (await import("@react-native-async-storage/async-storage")).default as any;

    (target as any).deleteItemAsync = vi.fn().mockRejectedValue(new Error("native secure store failure"));
    (target as any).deleteValueWithKeyAsync = vi.fn().mockRejectedValue(new Error("native secure store failure"));
    asyncStorage.removeItem = vi.fn().mockResolvedValue(undefined);

    await expect(removeAppData("session", DataSensitivity.SENSITIVE)).resolves.toBeUndefined();
    expect(asyncStorage.removeItem).toHaveBeenCalledWith("session");
  });
});
