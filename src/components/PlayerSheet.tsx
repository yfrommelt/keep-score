import { useState } from "react";
import { newPlayer, updateGame } from "../db";
import { firstFreeColor, type Game, type Player } from "../game";
import ColorPicker from "./ColorPicker";
import Icon from "./Icon";
import NumberField from "./NumberField";
import Sheet from "./Sheet";

type PlayerSheetProps = {
  game: Game;
  /** Omit to add a new player. */
  player?: Player;
  onClose: () => void;
};

export default function PlayerSheet({
  game,
  player,
  onClose,
}: PlayerSheetProps) {
  const [name, setName] = useState(player?.name ?? "");
  const [color, setColor] = useState(
    player?.color ?? firstFreeColor(game.players.map((p) => p.color)),
  );
  const [rounds, setRounds] = useState(() =>
    (player?.scores ?? []).map((score, key) => ({ key, score })),
  );
  const defaultName = `Joueur ${game.players.length + 1}`;

  async function handleSave() {
    await updateGame(game.id, (g) => {
      const scores = rounds.map((round) => round.score);
      if (player) {
        const target = g.players.find((p) => p.id === player.id);
        if (target) {
          Object.assign(target, {
            name: name.trim() || player.name,
            color,
            scores,
          });
        }
      } else {
        g.players.push(newPlayer({ name: name.trim() || defaultName, color }));
      }
    });
    onClose();
  }

  async function handleRemove(target: Player) {
    if (!confirm(`Retirer ${target.name} et ses points de la partie ?`)) {
      return;
    }
    await updateGame(game.id, (g) => {
      g.players = g.players.filter((p) => p.id !== target.id);
    });
    onClose();
  }

  return (
    <Sheet
      title={player ? "Modifier le joueur" : "Ajouter un joueur"}
      onClose={onClose}
    >
      <form action={handleSave}>
        <label className="field">
          <span>Nom</span>
          <input
            value={name}
            placeholder={player?.name ?? defaultName}
            maxLength={24}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <ColorPicker value={color} onChange={setColor} />
        {rounds.length > 0 && (
          <fieldset className="rounds-edit">
            <legend className="sr-only">Coups</legend>
            {rounds.map((round, index) => (
              <div key={round.key}>
                <NumberField
                  label={`Coup ${index + 1}`}
                  value={round.score}
                  onChange={(score) =>
                    setRounds(rounds.with(index, { ...round, score }))
                  }
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Supprimer le coup ${index + 1}`}
                  onClick={() => setRounds(rounds.toSpliced(index, 1))}
                >
                  <Icon name="close" />
                </button>
              </div>
            ))}
          </fieldset>
        )}
        <button className="primary">Enregistrer</button>
        {player && game.players.length > 1 && (
          <button
            type="button"
            className="danger"
            onClick={() => handleRemove(player)}
          >
            Retirer de la partie
          </button>
        )}
      </form>
    </Sheet>
  );
}
