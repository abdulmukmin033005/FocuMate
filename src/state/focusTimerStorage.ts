import { DataSensitivity, getAppData, saveAppData } from "../security/data-store";

const KEY_PREFIX = "focusmate_focus_duration_";
export const DEFAULT_FOCUS_MINUTES = 25;
export const MIN_FOCUS_MINUTES = 5;
export const MAX_FOCUS_MINUTES = 180;
export const FOCUS_MINUTE_STEP = 5;

export async function loadFocusDuration(userId: string): Promise<number> {
  try {
    const raw = await getAppData(`${KEY_PREFIX}${userId}`, DataSensitivity.PUBLIC);
    if (!raw) return DEFAULT_FOCUS_MINUTES;

    const minutes = Number(raw);
    if (
      !Number.isInteger(minutes) ||
      minutes < MIN_FOCUS_MINUTES ||
      minutes > MAX_FOCUS_MINUTES ||
      minutes % FOCUS_MINUTE_STEP !== 0
    ) {
      return DEFAULT_FOCUS_MINUTES;
    }

    return minutes;
  } catch {
    return DEFAULT_FOCUS_MINUTES;
  }
}

export async function saveFocusDuration(userId: string, minutes: number): Promise<void> {
  if (
    !Number.isInteger(minutes) ||
    minutes < MIN_FOCUS_MINUTES ||
    minutes > MAX_FOCUS_MINUTES ||
    minutes % FOCUS_MINUTE_STEP !== 0
  ) {
    throw new Error("Durasi fokus harus kelipatan 5 menit antara 5 dan 180 menit.");
  }

  await saveAppData(`${KEY_PREFIX}${userId}`, String(minutes), DataSensitivity.PUBLIC);
}
