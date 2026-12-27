export type SortMode = "none" | "desc" | "asc";
export type InputMode = "buttons" | "free";

export type PlayerIdentity = { name: string; color: string };

export type Player = PlayerIdentity & {
  id: string;
  scores: number[];
};

export type GameSettings = {
  name: string;
  startScore: number;
  mode: InputMode;
  buttons: number[];
};

export type Game = GameSettings & {
  id: number;
  sort: SortMode;
  players: Player[];
  createdAt: Date;
  updatedAt: Date;
};

export const MAX_PLAYERS = 20;

export const defaultSettings: GameSettings = {
  name: "",
  startScore: 0,
  mode: "buttons",
  buttons: [-10, -5, -1, 1, 5, 10],
};

export const palette = [
  "#1976d2",
  "#e53935",
  "#388e3c",
  "#d86400",
  "#8e24aa",
  "#00796b",
  "#d81b60",
  "#6d4c41",
  "#3949ab",
  "#827717",
  "#00838f",
  "#546e7a",
  "#ad1457",
  "#558b2f",
  "#5e35b1",
  "#bf360c",
  "#0277bd",
  "#616161",
  "#1b5e20",
  "#a66a00",
];

export function firstFreeColor(used: string[]): string {
  return palette.find((color) => !used.includes(color)) ?? palette[0];
}

export function total(game: Game, player: Player): number {
  return player.scores.reduce((sum, score) => sum + score, game.startScore);
}

export function sortedPlayers(game: Game): Player[] {
  if (game.sort === "none") {
    return game.players;
  }
  const direction = game.sort === "desc" ? -1 : 1;
  return [...game.players].sort(
    (a, b) => direction * (total(game, a) - total(game, b)),
  );
}

export function nextSort(sort: SortMode): SortMode {
  return ({ none: "desc", desc: "asc", asc: "none" } as const)[sort];
}

export function cumulativeScores(game: Game, player: Player): number[] {
  const result = [game.startScore];
  for (const score of player.scores) {
    result.push(result[result.length - 1] + score);
  }
  return result;
}

export function knownPlayers(games: Game[]): PlayerIdentity[] {
  const byName = new Map<string, PlayerIdentity>();
  const recentFirst = [...games].sort(
    (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime(),
  );
  for (const { players } of recentFirst) {
    for (const { name, color } of players) {
      if (!byName.has(name)) {
        byName.set(name, { name, color });
      }
    }
  }
  return [...byName.values()];
}

export function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}
