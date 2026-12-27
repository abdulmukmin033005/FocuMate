// Helper pencatat performa untuk demo "sebelum vs sesudah" (Task 01 & 02).
// Hanya aktif saat mode development (__DEV__).

type Entry = { count: number; totalMs: number };

const store: Record<string, Entry> = {};

/** Catat satu kali render untuk komponen bernama `name`. */
export function logRender(name: string): void {
  if (!__DEV__) return;
  const entry = (store[name] ??= { count: 0, totalMs: 0 });
  entry.count += 1;
}

/** Ukur durasi sebuah fungsi (ms) dan simpan ke log. */
export function measure<T>(label: string, fn: () => T): T {
  const start = performance.now();
  const result = fn();
  const elapsed = performance.now() - start;

  if (__DEV__) {
    const entry = (store[label] ??= { count: 0, totalMs: 0 });
    entry.count += 1;
    entry.totalMs += elapsed;
    console.log(`[perf] ${label}: ${elapsed.toFixed(2)} ms`);
  }
  return result;
}

/** Kosongkan semua catatan, panggil sebelum memulai skenario uji. */
export function resetPerfLog(): void {
  for (const key of Object.keys(store)) delete store[key];
}

/** Cetak ringkasan ke console. Salin hasilnya ke PERFORMANCE_REPORT.md. */
export function printPerfSummary(label: string): void {
  if (!__DEV__) return;
  const rows = Object.entries(store).map(([name, e]) => ({
    komponen: name,
    jumlah: e.count,
    "total ms": Number(e.totalMs.toFixed(2)),
    "rata-rata ms": e.count ? Number((e.totalMs / e.count).toFixed(2)) : 0,
  }));
  console.log(`===== PERF SUMMARY: ${label} =====`);
  console.table(rows);
}