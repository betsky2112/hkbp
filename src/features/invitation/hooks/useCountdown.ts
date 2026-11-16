'use client';

import { useEffect, useState } from 'react';
import {
  calculateTimeRemaining,
  type CountdownRemaining,
} from '@/lib/formatters';

const INITIAL_COUNTDOWN: CountdownRemaining = {
  totalMs: 0,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  isPast: false,
};

interface UseCountdownResult {
  countdown: CountdownRemaining;
  mounted: boolean;
}

/**
 * Hydrates a real-time countdown strictly on the client to prevent SSR hydration mismatch.
 */
export function useCountdown(targetIsoDate: string): UseCountdownResult {
  const [countdown, setCountdown] = useState<CountdownRemaining>(INITIAL_COUNTDOWN);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const update = (): void => {
      setCountdown(calculateTimeRemaining(targetIsoDate, Date.now()));
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [targetIsoDate]);

  return { countdown, mounted };
}
