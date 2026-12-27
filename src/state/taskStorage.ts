import type { Task } from '../components/Pertemuan 13/TaskItem';
import {
    DataSensitivity,
    getAppData,
    saveAppData,
} from '../security/data-store';

const STORAGE_KEY_PREFIX = 'focusmate_tasks_';
const pendingWrites = new Map<string, Promise<void>>();

function getStorageKey(userId: string) {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

export async function loadTasks(userId: string): Promise<Task[]> {
  const key = getStorageKey(userId);
  const raw = await getAppData(key, DataSensitivity.PUBLIC);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((task): task is Record<string, unknown> => task !== null && typeof task === 'object')
      .filter((task) =>
        (typeof task.id === 'string' || typeof task.id === 'number') &&
        typeof task.title === 'string' &&
        typeof task.done === 'boolean',
      )
      .map((task) => ({
        id: String(task.id),
        title: task.title as string,
        done: task.done as boolean,
        dueAt: typeof task.dueAt === 'string' ? task.dueAt : undefined,
        reminderId: typeof task.reminderId === 'string' ? task.reminderId : null,
      }));
  } catch {
    return [];
  }
}

export function saveTasks(userId: string, tasks: Task[]): Promise<void> {
  const key = getStorageKey(userId);
  const previousWrite = pendingWrites.get(key) ?? Promise.resolve();
  const nextWrite = previousWrite
    .catch(() => undefined)
    .then(() => saveAppData(key, JSON.stringify(tasks), DataSensitivity.PUBLIC));

  pendingWrites.set(key, nextWrite);
  void nextWrite.finally(() => {
    if (pendingWrites.get(key) === nextWrite) pendingWrites.delete(key);
  });

  return nextWrite;
}
