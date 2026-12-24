import { useEffect, useState } from 'react';
import { useText } from '../i18n/language';

const ENTER = 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5';
const LEAVE = 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5';

/** Hidden where the browser has no full screen for pages, such as on iPhones. */
export function FullscreenButton() {
  const text = useText();
  const [isFull, setIsFull] = useState(document.fullscreenElement !== null);

  useEffect(() => {
    const update = () => setIsFull(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  if (!document.fullscreenEnabled) return null;

  const toggle = () => {
    const change = isFull
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    change.catch(() => undefined);
  };

  return (
    <button
      id="fullscreen"
      className="chip icon"
      onClick={toggle}
      aria-label={isFull ? text.leaveFullscreen : text.fullscreen}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d={isFull ? LEAVE : ENTER}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
