import { useState } from 'react';
import { isMuted, setMuted } from '../audio/sounds';
import { type Language, useLanguage } from '../i18n/language';
import { FullscreenButton } from './FullscreenButton';

const LANGUAGES: Language[] = ['lv', 'en'];

interface Props {
  saved: boolean;
  disabled: boolean;
  onEdit: () => void;
}

export function Header({ saved, disabled, onEdit }: Props) {
  const { language, text, setLanguage } = useLanguage();
  const [muted, showMuted] = useState(isMuted);

  const toggleSound = () => {
    setMuted(!muted);
    showMuted(!muted);
  };

  return (
    <header className="header">
      <h1>{text.title}</h1>
      {!saved && <p role="alert">{text.notSaved}</p>}
      <div className="languages" role="group" aria-label={text.language}>
        {LANGUAGES.map((option) => (
          <button
            key={option}
            id={`language-${option}`}
            aria-pressed={option === language}
            onClick={() => setLanguage(option)}
          >
            {option.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        id="sound"
        className="chip icon"
        onClick={toggleSound}
        aria-label={text.sound}
        aria-pressed={!muted}
      >
        <SpeakerIcon muted={muted} />
      </button>
      <FullscreenButton />
      <button id="edit" className="chip strong" disabled={disabled} onClick={onEdit}>
        {text.editGifts}
      </button>
    </header>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M3 9v6h4l5 4.5v-15L7 9z" fill="currentColor" />
      <path
        d={muted ? 'M16 9l6 6M22 9l-6 6' : 'M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
