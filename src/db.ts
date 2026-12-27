import Dexie, { type EntityTable } from "dexie";
import type { Game, GameSettings, Player, PlayerIdentity } from "./game";

export const db = new Dexie("keep-score") as Dexie & {
  games: EntityTable<Game, "id">;
};

db.version(1).stores({ games: "++id, updatedAt" });

export function newPlayer({ name, color }: PlayerIdentity): Player {
  const id = Math.random().toString(36).slice(2);
  return { id, name, color, scores: [] };
}

export function createGame({
  players,
  ...settings
}: GameSettings & { players: PlayerIdentity[] }): Promise<number> {
  const now = new Date();
  return db.games.add({
    ...settings,
    sort: "none",
    players: players.map(newPlayer),
    createdAt: now,
    updatedAt: now,
  });
}

export function replayGame(game: Game): Promise<number> {
  const { name, startScore, mode, buttons, players } = game;
  return createGame({ name, startScore, mode, buttons, players });
}

export async function updateGame(id: number, change: (game: Game) => void) {
  await db.games
    .where("id")
    .equals(id)
    .modify((game) => {
      change(game);
      game.updatedAt = new Date();
    });
}

function updateScores(
  gameId: number,
  playerId: string,
  change: (scores: number[]) => void,
) {
  return updateGame(gameId, (game) => {
    const player = game.players.find((p) => p.id === playerId);
    if (player) {
      change(player.scores);
    }
  });
}

/** With `merge`, the points are added to the last round instead of a new one. */
export function addPoints(
  gameId: number,
  playerId: string,
  points: number,
  merge: boolean,
) {
  return updateScores(gameId, playerId, (scores) => {
    if (merge && scores.length > 0) {
      scores[scores.length - 1] += points;
    } else {
      scores.push(points);
    }
  });
}

export function undoLast(gameId: number, playerId: string) {
  return updateScores(gameId, playerId, (scores) => {
    scores.pop();
  });
}

export function deleteGame(id: number) {
  return db.games.delete(id);
}
