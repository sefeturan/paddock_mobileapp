import { useEffect, useState } from 'react';

/** Current time in ms, updated every `intervalMs`. Drives countdowns and session statuses. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

export function countdownParts(targetIso: string | null, now: number): CountdownParts {
  if (!targetIso) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const diff = Math.max(0, Date.parse(targetIso) - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    done: diff === 0,
  };
}
