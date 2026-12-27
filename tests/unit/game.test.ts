import { describe, expect, test } from "vitest";
import {
  cumulativeScores,
  defaultSettings,
  knownPlayers,
  nextSort,
  sortedPlayers,
  total,
  type Game,
} from "../../src/game";

function makeGame(scores: number[][], overrides: Partial<Game> = {}): Game {
  return {
    ...defaultSettings,
    id: 1,
    name: "Test",
    sort: "none",
    createdAt: new Date(0),
    updatedAt: new Date(0),
    players: scores.map((s, i) => ({
      id: `p${i}`,
      name: `J${i}`,
      color: `#00000${i}`,
      scores: s,
    })),
    ...overrides,
  };
}

const names = (game: Game) => sortedPlayers(game).map((p) => p.name);

describe("total", () => {
  test("adds the start score to every round, negatives included", () => {
    const game = makeGame([[5, -2, 10]], { startScore: 100 });
    expect(total(game, game.players[0])).toBe(113);
  });
});

describe("sortedPlayers", () => {
  const scores = [[5], [20], [-3], [5]];

  test("keeps the table order when sort is off", () => {
    expect(names(makeGame(scores))).toEqual(["J0", "J1", "J2", "J3"]);
  });

  test("puts the highest total first, ties in table order", () => {
    expect(names(makeGame(scores, { sort: "desc" }))).toEqual([
      "J1",
      "J0",
      "J3",
      "J2",
    ]);
  });

  test("puts the lowest total first, ties in table order", () => {
    expect(names(makeGame(scores, { sort: "asc" }))).toEqual([
      "J2",
      "J0",
      "J3",
      "J1",
    ]);
  });

  test("nextSort cycles through the three modes", () => {
    expect(nextSort("none")).toBe("desc");
    expect(nextSort("desc")).toBe("asc");
    expect(nextSort("asc")).toBe("none");
  });
});

test("cumulativeScores starts at the start score", () => {
  const game = makeGame([[1, 2, -4]], { startScore: 10 });
  expect(cumulativeScores(game, game.players[0])).toEqual([10, 11, 13, 9]);
});

test("knownPlayers keeps the most recent color of each name", () => {
  const recent = makeGame([[]], { updatedAt: new Date(2) });
  recent.players[0] = { id: "a", name: "Anna", color: "#new", scores: [] };
  const old = makeGame([[], []], { updatedAt: new Date(1) });
  old.players[0] = { id: "b", name: "Anna", color: "#old", scores: [] };
  old.players[1] = { id: "c", name: "Leo", color: "#leo", scores: [] };

  expect(knownPlayers([old, recent])).toEqual([
    { name: "Anna", color: "#new" },
    { name: "Leo", color: "#leo" },
  ]);
});
