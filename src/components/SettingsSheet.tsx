import { useState } from "react";
import { updateGame } from "../db";
import type { Game, GameSettings } from "../game";
import SettingsFields from "./SettingsFields";
import Sheet from "./Sheet";

type SettingsSheetProps = { game: Game; onClose: () => void };

export default function SettingsSheet({ game, onClose }: SettingsSheetProps) {
  const [settings, setSettings] = useState<GameSettings>({
    name: game.name,
    startScore: game.startScore,
    mode: game.mode,
    buttons: game.buttons,
  });

  async function handleSave() {
    await updateGame(game.id, (g) => {
      Object.assign(g, settings, { name: settings.name.trim() });
    });
    onClose();
  }

  return (
    <Sheet title="Modifier la partie" onClose={onClose}>
      <form action={handleSave}>
        <SettingsFields settings={settings} onChange={setSettings} />
        <button className="primary">Enregistrer</button>
      </form>
    </Sheet>
  );
}
