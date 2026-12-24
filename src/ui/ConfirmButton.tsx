import { useEffect, useRef, useState } from 'react';
import { useText } from '../i18n/language';

interface Props {
  label: string;
  question: string;
  onConfirm: () => void;
}

export function ConfirmButton({ label, question, onConfirm }: Props) {
  const [asking, setAsking] = useState(false);
  const stopAsking = () => setAsking(false);
  return (
    <>
      <button className="quiet" onClick={() => setAsking(true)}>
        {label}
      </button>
      {asking && <Question question={question} onConfirm={onConfirm} onClose={stopAsking} />}
    </>
  );
}

interface QuestionProps {
  question: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Covers the screen, so nothing else can be tapped until the question is answered. */
function Question({ question, onConfirm, onClose }: QuestionProps) {
  const text = useText();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => dialog.current!.showModal(), []);

  return (
    <dialog
      ref={dialog}
      className="confirm"
      aria-label={question}
      onClose={(event) => {
        event.stopPropagation();
        onClose();
      }}
    >
      <p>{question}</p>
      <div className="row">
        <button onClick={() => dialog.current!.close()}>{text.no}</button>
        <button
          className="danger"
          onClick={() => {
            dialog.current!.close();
            onConfirm();
          }}
        >
          {text.yes}
        </button>
      </div>
    </dialog>
  );
}
