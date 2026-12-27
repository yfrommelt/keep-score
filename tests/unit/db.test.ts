import "fake-indexeddb/auto";
import { beforeEach, expect, test } from "vitest";
import {
  addPoints,
  createGame,
  db,
  deleteGame,
  replayGame,
  undoLast,
  updateGame,
} from "../../src/db";
import { defaultSettings } from "../../src/game";

beforeEach(() => db.games.clear());

async function newGame() {
  const id = await createGame({
    ...defaultSettings,
    name: "Skyjo",
    startScore: 50,
    players: [
      { name: "Anna", color: "#111111" },
      { name: "Leo", color: "#222222" },
    ],
  });
  const game = (await db.games.get(id))!;
  return { id, anna: game.players[0].id, leo: game.players[1].id };
}

const scores = async (id: number) =>
  (await db.games.get(id))!.players.map((p) => p.scores);

test("addPoints adds a round to one player only", async () => {
  const { id, anna } = await newGame();
  await addPoints(id, anna, 5, false);
  await addPoints(id, anna, 3, false);
  expect(await scores(id)).toEqual([[5, 3], []]);
});

test("addPoints merges into the last round when asked", async () => {
  const { id, anna } = await newGame();
  await addPoints(id, anna, 5, false);
  await addPoints(id, anna, 10, true);
  expect(await scores(id)).toEqual([[15], []]);
});

test("concurrent taps are all counted", async () => {
  const { id, anna, leo } = await newGame();
  await Promise.all([
    addPoints(id, anna, 1, false),
    addPoints(id, anna, 1, true),
    addPoints(id, leo, 7, false),
    addPoints(id, anna, 1, true),
  ]);
  expect(await scores(id)).toEqual([[3], [7]]);
});

test("undoLast removes the last round and accepts an empty history", async () => {
  const { id, anna } = await newGame();
  await addPoints(id, anna, 5, false);
  await addPoints(id, anna, 6, false);
  await undoLast(id, anna);
  expect(await scores(id)).toEqual([[5], []]);
  await undoLast(id, anna);
  await undoLast(id, anna);
  expect(await scores(id)).toEqual([[], []]);
});

test("replayGame copies players and settings with empty scores", async () => {
  const { id, anna } = await newGame();
  await addPoints(id, anna, 5, false);
  const copyId = await replayGame((await db.games.get(id))!);
  const copy = (await db.games.get(copyId))!;

  expect(copyId).not.toBe(id);
  expect(copy).toMatchObject({ name: "Skyjo", startScore: 50 });
  expect(copy.players.map((p) => [p.name, p.color, p.scores])).toEqual([
    ["Anna", "#111111", []],
    ["Leo", "#222222", []],
  ]);
  expect(await scores(id)).toEqual([[5], []]);
});

test("updateGame changes the game and its update date", async () => {
  const { id } = await newGame();
  await db.games.update(id, { updatedAt: new Date(0) });
  await updateGame(id, (game) => {
    game.name = "Uno";
  });
  const game = (await db.games.get(id))!;
  expect(game.name).toBe("Uno");
  expect(game.updatedAt.getTime()).toBeGreaterThan(0);
});

test("deleteGame removes the game", async () => {
  const { id } = await newGame();
  await deleteGame(id);
  expect(await db.games.count()).toBe(0);
});
