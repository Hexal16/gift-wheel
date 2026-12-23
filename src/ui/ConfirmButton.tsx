import { useState } from 'react';
import { useText } from '../i18n/language';

interface Props {
  label: string;
  question: string;
  onConfirm: () => void;
}

export function ConfirmButton({ label, question, onConfirm }: Props) {
  const text = useText();
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button className="quiet" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <div className="confirm" role="alert">
      <span>{question}</span>
      <button
        className="danger"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        {text.yes}
      </button>
      <button onClick={() => setAsking(false)}>{text.no}</button>
    </div>
  );
}
