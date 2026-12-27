import { useState } from "react";

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hideLabel?: boolean;
};

export default function NumberField({
  label,
  value,
  onChange,
  hideLabel,
}: NumberFieldProps) {
  // Keeps partial input such as "-" or "" while typing
  const [text, setText] = useState(String(value));

  return (
    <label className="field">
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
      <input
        type="number"
        step="1"
        value={text}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setText(event.target.value);
          onChange(Math.trunc(Number(event.target.value)) || 0);
        }}
        onBlur={() => setText(String(value))}
      />
    </label>
  );
}
