import { palette } from "../game";

type ColorPickerProps = { value: string; onChange: (color: string) => void };

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="colors" role="group" aria-label="Couleur">
      {palette.map((color, index) => (
        <button
          key={color}
          type="button"
          className="color"
          style={{ background: color }}
          aria-label={`Couleur ${index + 1}`}
          aria-pressed={color === value}
          onClick={() => onChange(color)}
        />
      ))}
    </div>
  );
}
