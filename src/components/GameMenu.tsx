import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteGame, replayGame } from "../db";
import { MAX_PLAYERS, type Game } from "../game";
import Icon from "./Icon";
import PlayerSheet from "./PlayerSheet";
import SettingsSheet from "./SettingsSheet";
import Sheet from "./Sheet";

type GameMenuProps = {
  game: Game;
  /** True on the game page, false in the history. */
  inGame?: boolean;
};

export default function GameMenu({ game, inGame = false }: GameMenuProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState<"menu" | "settings" | "player">();
  const close = () => setOpen(undefined);

  async function handleReplay() {
    const id = await replayGame(game);
    close();
    navigate(`/partie/${id}`, { replace: inGame });
  }

  async function handleDelete() {
    if (!confirm("Supprimer définitivement cette partie ?")) {
      return;
    }
    if (inGame) {
      navigate("/", { replace: true });
    }
    await deleteGame(game.id);
  }

  return (
    <>
      <button
        className="icon-button"
        aria-label="Options de la partie"
        onClick={() => setOpen("menu")}
      >
        <Icon name="more" />
      </button>
      {open === "menu" && (
        <Sheet title={game.name || "Partie"} onClose={close}>
          <div className="menu">
            <button onClick={() => setOpen("settings")}>
              <Icon name="edit" />
              Modifier la partie
            </button>
            {inGame && game.players.length < MAX_PLAYERS && (
              <button onClick={() => setOpen("player")}>
                <Icon name="plus" />
                Ajouter un joueur
              </button>
            )}
            <button onClick={handleReplay}>
              <Icon name="replay" />
              Rejouer avec les mêmes joueurs
            </button>
            <button className="danger" onClick={handleDelete}>
              <Icon name="trash" />
              Supprimer la partie
            </button>
          </div>
        </Sheet>
      )}
      {open === "settings" && <SettingsSheet game={game} onClose={close} />}
      {open === "player" && <PlayerSheet game={game} onClose={close} />}
    </>
  );
}
