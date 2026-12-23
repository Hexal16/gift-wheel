import { useState } from 'react';
import { isMuted, setMuted } from '../audio/sounds';

interface Props {
  saved: boolean;
  disabled: boolean;
  onEdit: () => void;
}

export function Header({ saved, disabled, onEdit }: Props) {
  const [muted, showMuted] = useState(isMuted);

  const toggleSound = () => {
    setMuted(!muted);
    showMuted(!muted);
  };

  return (
    <header className="header">
      <h1>Gift wheel</h1>
      {!saved && <p role="alert">Not saved. This browser’s storage is full or switched off.</p>}
      <button id="sound" className="chip" onClick={toggleSound} aria-pressed={!muted}>
        {muted ? 'Sound off' : 'Sound on'}
      </button>
      <button id="edit" className="chip strong" disabled={disabled} onClick={onEdit}>
        Edit gifts
      </button>
    </header>
  );
}
