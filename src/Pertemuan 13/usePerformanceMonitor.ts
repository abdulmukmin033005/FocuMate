/* eslint-disable react-hooks/refs */
import { useEffect, useRef, useState } from "react";
import { logRender } from "./perfLog";

/**
 * Menghitung berapa kali sebuah komponen dirender.
 * Pakai di komponen yang dicurigai re-render berlebihan.
 *
 *   useRenderCount("TaskItem:12");
 */
export function useRenderCount(name: string): void {
  const count = useRef(0);

  useEffect(() => {
    count.current += 1;
    logRender(name);
    if (__DEV__) console.log(`[render] ${name} -> ${count.current}`);
  }, [name]);
}

/**
 * Mencatat mount/unmount layar. Berguna untuk membuktikan cleanup berjalan:
 * jika log "unmount" muncul tetapi timer/listener masih bekerja, ada memory leak.
 */
export function useMountLog(name: string): void {
  useEffect(() => {
    if (__DEV__) console.log(`[mount]   ${name}`);
    return () => {
      if (__DEV__) console.log(`[unmount] ${name}`);
    };
  }, [name]);
}

/**
 * Estimasi FPS dari JS thread memakai requestAnimationFrame.
 * Nilai ini pelengkap, bukan pengganti Perf Monitor / Android Studio Profiler.
 * Cleanup: cancelAnimationFrame saat komponen unmount atau enabled = false.
 */
export function useFpsMonitor(enabled: boolean = true): number {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    let frames = 0;
    let last = Date.now();
    let rafId = 0;

    const tick = () => {
      frames += 1;
      const now = Date.now();
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [enabled]);

  return fps;
}