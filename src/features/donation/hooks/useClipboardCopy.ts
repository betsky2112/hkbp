'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { copyTextToClipboard } from '@/lib/formatters';

interface UseClipboardCopyResult {
  copiedId: string | null;
  copyValue: (id: string, value: string) => Promise<boolean>;
}

/**
 * Reusable clipboard copy hook with automatic visual reset and unmount timer cleanup.
 */
export function useClipboardCopy(resetMs = 2400): UseClipboardCopyResult {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyValue = useCallback(
    async (id: string, value: string): Promise<boolean> => {
      const ok = await copyTextToClipboard(value);
      if (ok) {
        setCopiedId(id);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopiedId((curr) => (curr === id ? null : curr));
        }, resetMs);
      }
      return ok;
    },
    [resetMs],
  );

  return { copiedId, copyValue };
}
