import { useText } from '../i18n/language';

interface Props {
  label: string;
  value: number;
  max?: number;
  onChange: (value: number) => void;
}

export function Stepper({ label, value, max = Infinity, onChange }: Props) {
  const text = useText();
  return (
    <div className="stepper" role="group" aria-label={label}>
      <span>{label}</span>
      <button
        aria-label={text.fewer(label)}
        disabled={value <= 0}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output>{value}</output>
      <button
        aria-label={text.more(label)}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
