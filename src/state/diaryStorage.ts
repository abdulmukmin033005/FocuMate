import { DataSensitivity, getAppData, saveAppData } from "../security/data-store";

const KEY_PREFIX = "focusmate_daily_diary_";

export type DiaryEntry = {
  date: string;
  highlight: string;
  content: string;
  updatedAt: string;
};

export async function loadDiaryEntries(userId: string): Promise<DiaryEntry[]> {
  try {
    const raw = await getAppData(`${KEY_PREFIX}${userId}`, DataSensitivity.PUBLIC);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((entry): entry is Record<string, unknown> => entry !== null && typeof entry === "object")
      .filter((entry) =>
        typeof entry.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
        typeof entry.highlight === "string" &&
        typeof entry.content === "string" &&
        typeof entry.updatedAt === "string",
      )
      .map((entry) => ({
        date: entry.date as string,
        highlight: entry.highlight as string,
        content: entry.content as string,
        updatedAt: entry.updatedAt as string,
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}

export async function saveDiaryEntries(userId: string, entries: DiaryEntry[]): Promise<void> {
  await saveAppData(`${KEY_PREFIX}${userId}`, JSON.stringify(entries), DataSensitivity.PUBLIC);
}
