import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useMemo, useState } from "react";

/* eslint-disable react-hooks/set-state-in-effect */

const DEFAULT_DURATION = 25 * 60;

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function useFocusTimer(duration: number = DEFAULT_DURATION) {
  const [secondsLeft, setSecondsLeft] = useState(duration);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (secondsLeft === 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [secondsLeft]);

  const start = useCallback(() => {
    setSecondsLeft((s) => (s === 0 ? duration : s));
    setRunning(true);
  }, [duration]);

  const pause = useCallback(() => setRunning(false), []);

  const reset = useCallback(() => {
    setRunning(false);
    setSecondsLeft(duration);
  }, [duration]);

  const label = useMemo(() => {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${pad(m)}:${pad(s)}`;
  }, [secondsLeft]);

  return { secondsLeft, label, running, start, pause, reset };
}