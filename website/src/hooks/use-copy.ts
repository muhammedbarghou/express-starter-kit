import { useCallback, useEffect, useRef, useState } from 'react';

export type CopyState = 'idle' | 'copied' | 'error';

const fallbackCopy = (text: string): boolean => {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '-9999px';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
};

export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy path (for example when clipboard permission is denied).
    }
  }
  if (typeof document === 'undefined') return false;
  return fallbackCopy(text);
}

/** Copies text and exposes a short-lived "copied" / "error" state for feedback. */
export function useCopy(resetAfterMs = 1800) {
  const [state, setState] = useState<CopyState>('idle');
  const timeout = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timeout.current);
    },
    []
  );

  const copy = useCallback(
    async (text: string): Promise<void> => {
      const ok = await copyText(text);
      setState(ok ? 'copied' : 'error');
      window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => setState('idle'), resetAfterMs);
    },
    [resetAfterMs]
  );

  return { state, copy };
}
