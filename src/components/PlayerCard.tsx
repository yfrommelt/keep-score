import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { addPoints, undoLast } from "../db";
import { signed, total, type Game, type Player } from "../game";
import Icon from "./Icon";
import Keypad from "./Keypad";
import PlayerSheet from "./PlayerSheet";

/** Taps closer than this are added up into a single round. */
const ROUND_DELAY = 2000;

type PlayerCardProps = {
  game: Game;
  player: Player;
  onRoundOpen: () => void;
  onRoundClose: () => void;
};

export default function PlayerCard({
  game,
  player,
  onRoundOpen,
  onRoundClose,
}: PlayerCardProps) {
  const [pending, setPending] = useState<{ points: number; taps: number }>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [keypadSign, setKeypadSign] = useState<1 | -1>();
  const roundsRef = useRef<HTMLDivElement>(null);

  const score = String(total(game, player));
  const isRoundOpen = pending !== undefined;

  useEffect(() => {
    if (!isRoundOpen) {
      return;
    }
    onRoundOpen();
    return onRoundClose;
  }, [isRoundOpen, onRoundOpen, onRoundClose]);

  useEffect(() => {
    if (!pending) {
      return;
    }
    const timer = setTimeout(() => setPending(undefined), ROUND_DELAY);
    return () => clearTimeout(timer);
  }, [pending]);

  useLayoutEffect(() => {
    if (roundsRef.current) {
      roundsRef.current.scrollLeft = roundsRef.current.scrollWidth;
    }
  }, [player.scores, menuOpen]);

  // Every tap is saved at once: closing the app never loses points
  function handleTap(points: number) {
    void addPoints(game.id, player.id, points, isRoundOpen);
    setPending({
      points: (pending?.points ?? 0) + points,
      taps: (pending?.taps ?? 0) + 1,
    });
  }

  function handleUndo() {
    void undoLast(game.id, player.id);
    setPending(undefined);
    setMenuOpen(false);
  }

  function addRound(points: number) {
    void addPoints(game.id, player.id, points, false);
    setMenuOpen(false);
    setKeypadSign(undefined);
  }

  function openMenu() {
    setPending(undefined);
    setMenuOpen(true);
  }

  const scoreButton = (points: number, index: number) => (
    <button key={index} onClick={() => handleTap(points)}>
      {signed(points)}
    </button>
  );

  return (
    <article
      className={menuOpen ? "player-card menu-open" : "player-card"}
      aria-label={player.name}
      style={
        { "--color": player.color, "--length": score.length } as CSSProperties
      }
    >
      <header>
        <button
          className="player-name"
          onClick={menuOpen ? () => setMenuOpen(false) : openMenu}
          aria-label={menuOpen ? "Fermer le menu" : `Menu de ${player.name}`}
        >
          <span>{player.name}</span>
          {menuOpen ? (
            <Icon name="close" />
          ) : (
            <span className="round-count">{player.scores.length}</span>
          )}
        </button>
      </header>

      {menuOpen ? (
        <div className="card-menu">
          <button
            onClick={() => {
              setMenuOpen(false);
              setEditing(true);
            }}
          >
            <Icon name="edit" />
            Modifier
          </button>
          <button onClick={handleUndo} disabled={player.scores.length === 0}>
            <Icon name="undo" />
            Annuler le dernier coup
          </button>
          <button onClick={() => addRound(0)}>
            <Icon name="zero" />
            Ajouter zéro
          </button>
          {game.mode === "buttons" && (
            <button onClick={() => setKeypadSign(1)}>
              <Icon name="keypad" />
              Saisir un score
            </button>
          )}
        </div>
      ) : (
        <>
          <div className={`score-area ${game.mode}`}>
            {game.mode === "buttons" ? (
              <div className="score-buttons">
                {game.buttons.slice(0, 3).map(scoreButton)}
              </div>
            ) : (
              <button
                aria-label="Retirer des points"
                onClick={() => setKeypadSign(-1)}
              >
                -
              </button>
            )}
            <div className="score" onClick={openMenu}>
              <span data-testid="score">{score}</span>
            </div>
            {game.mode === "buttons" ? (
              <div className="score-buttons">
                {game.buttons
                  .slice(3)
                  .map((points, index) => scoreButton(points, index + 3))}
              </div>
            ) : (
              <button
                aria-label="Ajouter des points"
                onClick={() => setKeypadSign(1)}
              >
                +
              </button>
            )}
          </div>
          <div className="rounds" data-testid="rounds" ref={roundsRef}>
            {player.scores.map((value, index) => (
              <span key={index} className={value < 0 ? "negative" : undefined}>
                {value}
              </span>
            ))}
          </div>
          {pending && (
            <button
              key={pending.taps}
              className="pending"
              data-testid="pending"
              style={{ "--delay": `${ROUND_DELAY}ms` } as CSSProperties}
              aria-label="Annuler le coup en cours"
              onClick={handleUndo}
            >
              {signed(pending.points)}
              <Icon name="close" />
            </button>
          )}
        </>
      )}

      {editing && (
        <PlayerSheet
          game={game}
          player={player}
          onClose={() => setEditing(false)}
        />
      )}
      {keypadSign && (
        <Keypad
          title={player.name}
          sign={keypadSign}
          onSubmit={addRound}
          onClose={() => setKeypadSign(undefined)}
        />
      )}
    </article>
  );
}
