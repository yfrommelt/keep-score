import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import ColorPicker from "../components/ColorPicker";
import Icon from "../components/Icon";
import SettingsFields from "../components/SettingsFields";
import Sheet from "../components/Sheet";
import TopBar from "../components/TopBar";
import { createGame } from "../db";
import {
  defaultSettings,
  firstFreeColor,
  MAX_PLAYERS,
  palette,
  type PlayerIdentity,
} from "../game";
import { useKnownPlayers } from "../hooks";

type Row = PlayerIdentity & { key: number };

export default function NewGamePage() {
  const navigate = useNavigate();
  const known = useKnownPlayers();
  const nextKey = useRef(2);
  const [settings, setSettings] = useState(defaultSettings);
  const [rows, setRows] = useState<Row[]>([
    { key: 0, name: "", color: palette[0] },
    { key: 1, name: "", color: palette[1] },
  ]);
  const [colorRow, setColorRow] = useState<number>();

  const setRow = (index: number, change: Partial<PlayerIdentity>) =>
    setRows(rows.with(index, { ...rows[index], ...change }));

  function handleName(index: number, name: string) {
    const color = known.find((player) => player.name === name)?.color;
    const isFree = rows.every((row, i) => i === index || row.color !== color);
    setRow(index, color && isFree ? { name, color } : { name });
  }

  function handleAdd() {
    const color = firstFreeColor(rows.map((row) => row.color));
    setRows([...rows, { key: nextKey.current++, name: "", color }]);
  }

  async function handleCreate() {
    const id = await createGame({
      ...settings,
      name: settings.name.trim(),
      players: rows.map(({ name, color }, index) => ({
        name: name.trim() || `Joueur ${index + 1}`,
        color,
      })),
    });
    // Asks the browser not to evict saved games when storage runs low
    void navigator.storage?.persist?.();
    navigate(`/partie/${id}`, { replace: true });
  }

  return (
    <>
      <TopBar title="Nouvelle partie" />
      <main className="page">
        <form className="new-game" action={handleCreate}>
          <section>
            <h2>Joueurs</h2>
            {rows.map((row, index) => (
              <div className="player-row" key={row.key}>
                <button
                  type="button"
                  className="color"
                  style={{ background: row.color }}
                  aria-label={`Couleur du joueur ${index + 1}`}
                  onClick={() => setColorRow(index)}
                />
                <input
                  aria-label={`Nom du joueur ${index + 1}`}
                  placeholder={`Joueur ${index + 1}`}
                  value={row.name}
                  maxLength={24}
                  list="known-players"
                  autoComplete="off"
                  onChange={(event) => handleName(index, event.target.value)}
                />
                {rows.length > 1 && (
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Retirer le joueur ${index + 1}`}
                    onClick={() => setRows(rows.toSpliced(index, 1))}
                  >
                    <Icon name="close" />
                  </button>
                )}
              </div>
            ))}
            <datalist id="known-players">
              {known.map(({ name }) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {rows.length < MAX_PLAYERS && (
              <button type="button" className="secondary" onClick={handleAdd}>
                <Icon name="plus" />
                Ajouter un joueur
              </button>
            )}
          </section>
          <section>
            <h2>Paramètres</h2>
            <SettingsFields settings={settings} onChange={setSettings} />
          </section>
          <button className="primary">Commencer la partie</button>
        </form>
      </main>
      <BottomNav />
      {colorRow !== undefined && (
        <Sheet title="Couleur" onClose={() => setColorRow(undefined)}>
          <ColorPicker
            value={rows[colorRow].color}
            onChange={(color) => {
              setRow(colorRow, { color });
              setColorRow(undefined);
            }}
          />
        </Sheet>
      )}
    </>
  );
}
