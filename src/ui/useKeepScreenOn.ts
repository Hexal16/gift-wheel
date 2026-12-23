import { useEffect } from 'react';

export function useKeepScreenOn() {
  useEffect(() => {
    const request = () => {
      if (document.visibilityState === 'visible') {
        navigator.wakeLock?.request('screen').catch(() => undefined);
      }
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => document.removeEventListener('visibilitychange', request);
  }, []);
}
