import type { GameSettings, InputMode } from "../game";
import NumberField from "./NumberField";

const modes: { value: InputMode; label: string }[] = [
  { value: "buttons", label: "Boutons" },
  { value: "free", label: "Saisie libre" },
];

type SettingsFieldsProps = {
  settings: GameSettings;
  onChange: (settings: GameSettings) => void;
};

export default function SettingsFields({
  settings,
  onChange,
}: SettingsFieldsProps) {
  const set = (change: Partial<GameSettings>) =>
    onChange({ ...settings, ...change });

  return (
    <>
      <label className="field">
        <span>Nom de la partie</span>
        <input
          value={settings.name}
          placeholder="Partie"
          maxLength={40}
          onChange={(event) => set({ name: event.target.value })}
        />
      </label>
      <NumberField
        label="Score de départ"
        value={settings.startScore}
        onChange={(startScore) => set({ startScore })}
      />
      <fieldset className="segmented">
        <legend>Saisie des points</legend>
        {modes.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="mode"
              checked={settings.mode === value}
              onChange={() => set({ mode: value })}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {settings.mode === "buttons" && (
        <fieldset className="button-values">
          <legend>Valeurs des boutons</legend>
          {settings.buttons.map((button, index) => (
            <NumberField
              key={index}
              label={`Bouton ${index + 1}`}
              hideLabel
              value={button}
              onChange={(value) =>
                set({ buttons: settings.buttons.with(index, value) })
              }
            />
          ))}
        </fieldset>
      )}
    </>
  );
}
