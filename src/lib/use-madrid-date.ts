import * as React from 'react';
import { getMadridDateString } from '@/lib/mwh-prices';

function subscribeToMidnightOrVisibility(callback: () => void): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }
  const onVisibility = (): void => {
    if (document.visibilityState === 'visible') {
      callback();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  const timerId = window.setInterval(callback, 60_000);
  return () => {
    document.removeEventListener('visibilitychange', onVisibility);
    window.clearInterval(timerId);
  };
}

/**
 * Subscribe cleanly to the current `Europe/Madrid` calendar date without hydration mismatch.
 */
export function useMadridReferenceDate(initialReferenceDate: string): string {
  return React.useSyncExternalStore(
    subscribeToMidnightOrVisibility,
    () => getMadridDateString(),
    () => initialReferenceDate,
  );
}
