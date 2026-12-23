interface Props {
  label: string;
  value: number;
  max?: number;
  onChange: (value: number) => void;
}

export function Stepper({ label, value, max = Infinity, onChange }: Props) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <span>{label}</span>
      <button
        aria-label={`Fewer: ${label}`}
        disabled={value <= 0}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output>{value}</output>
      <button
        aria-label={`More: ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
