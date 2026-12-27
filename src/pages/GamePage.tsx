import { useCallback, useLayoutEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GameMenu from "../components/GameMenu";
import Icon from "../components/Icon";
import MissingGame from "../components/MissingGame";
import PlayerCard from "../components/PlayerCard";
import TopBar from "../components/TopBar";
import { updateGame } from "../db";
import { nextSort, sortedPlayers } from "../game";
import { useGame, useWakeLock } from "../hooks";

const sorts = {
  none: { icon: "sortNone", label: "Tri : ordre de la table" },
  desc: { icon: "sortDesc", label: "Tri : plus haut score en premier" },
  asc: { icon: "sortAsc", label: "Tri : plus bas score en premier" },
} as const;

export default function GamePage() {
  const game = useGame(Number(useParams().id));
  useWakeLock();

  // Cards only move once every open round is closed, never under the finger
  const [openRounds, setOpenRounds] = useState(0);
  const [order, setOrder] = useState<string[]>([]);
  const handleRoundOpen = useCallback(() => setOpenRounds((n) => n + 1), []);
  const handleRoundClose = useCallback(() => setOpenRounds((n) => n - 1), []);

  useLayoutEffect(() => {
    if (game && openRounds === 0) {
      setOrder(sortedPlayers(game).map((player) => player.id));
    }
  }, [game, openRounds]);

  if (game === undefined) {
    return null;
  }
  if (game === null) {
    return <MissingGame />;
  }

  const rank = (id: string) => {
    const index = order.indexOf(id);
    return index === -1 ? order.length : index;
  };
  const players = [...game.players].sort((a, b) => rank(a.id) - rank(b.id));
  const sort = sorts[game.sort];

  return (
    <div className="game-page">
      <TopBar title={game.name || "Partie"} backTo="/">
        <button
          className="icon-button"
          aria-label={sort.label}
          title={sort.label}
          onClick={() =>
            updateGame(game.id, (g) => {
              g.sort = nextSort(g.sort);
            })
          }
        >
          <Icon name={sort.icon} />
        </button>
        <Link className="icon-button" to="graphique" aria-label="Graphique">
          <Icon name="chart" />
        </Link>
        <GameMenu game={game} inGame />
      </TopBar>
      <main className={players.length <= 2 ? "cards few" : "cards"}>
        {players.map((player) => (
          <PlayerCard
            key={player.id}
            game={game}
            player={player}
            onRoundOpen={handleRoundOpen}
            onRoundClose={handleRoundClose}
          />
        ))}
      </main>
    </div>
  );
}
