'use client';

import { useEffect } from 'react';

/**
 * Prevents background page scrolling while a full-screen gate or modal is active.
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [locked]);
}
