import { Link } from "react-router-dom";
import BottomNav from "../components/BottomNav";
import GameMenu from "../components/GameMenu";
import Icon from "../components/Icon";
import InstallButton from "../components/InstallButton";
import TopBar from "../components/TopBar";
import { sortedPlayers, total } from "../game";
import { useGames, useTheme } from "../hooks";

const themeLabels = { auto: "automatique", light: "clair", dark: "sombre" };

const formatDate = (date: Date) =>
  date.toLocaleDateString("fr", { day: "numeric", month: "short" });

export default function HistoryPage() {
  const games = useGames();
  const { theme, cycleTheme } = useTheme();

  return (
    <>
      <TopBar title="Historique">
        <InstallButton />
        <button
          className="icon-button"
          onClick={cycleTheme}
          aria-label={`Thème ${themeLabels[theme]}`}
          title={`Thème ${themeLabels[theme]}`}
        >
          <Icon name={theme} />
        </button>
      </TopBar>
      <main className="page">
        {games?.length === 0 && (
          <div className="empty">
            <p>Aucune partie pour le moment.</p>
            <Link className="primary" to="/nouvelle">
              Créer une partie
            </Link>
          </div>
        )}
        <div className="history">
          {games?.map((game) => (
            <article key={game.id} className="game-card">
              <header>
                <h2>
                  <Link to={`/partie/${game.id}`}>{game.name || "Partie"}</Link>
                </h2>
                <time dateTime={game.createdAt.toISOString()}>
                  {formatDate(game.createdAt)}
                </time>
                <GameMenu game={game} />
              </header>
              <ul>
                {sortedPlayers(game).map((player) => (
                  <li key={player.id}>
                    <i className="dot" style={{ background: player.color }} />
                    <span>{player.name}</span>
                    <b>{total(game, player)}</b>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </main>
      <BottomNav />
    </>
  );
}
