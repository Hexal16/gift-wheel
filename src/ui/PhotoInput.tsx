import { type ChangeEvent, useState } from 'react';
import { useText } from '../i18n/language';
import { shrinkPhoto } from './shrinkPhoto';

interface Props {
  label: string;
  onChoose: (photo: string) => void;
}

export function PhotoInput({ label, onChoose }: Props) {
  const text = useText();
  const [failed, setFailed] = useState(false);

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      onChoose(await shrinkPhoto(file));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <label className="file">
      {label}
      <input type="file" accept="image/*" onChange={choose} />
      {failed && <small className="error">{text.photoFailed}</small>}
    </label>
  );
}
