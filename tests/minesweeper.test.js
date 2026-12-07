import test from "node:test";
import assert from "node:assert/strict";
import {
  createMinesweeperBoard,
  serializeMinesweeperBoard,
  parseMinesweeperBoard,
  countAdjacentMines,
  revealMinesweeperCells,
  isMinesweeperMessage,
  MINESWEEPER_SIZE,
  MINESWEEPER_MINE_COUNT,
  MINESWEEPER_TTL_SECONDS,
  MINESWEEPER_WIN_REWARD,
} from "../src/minesweeper.js";

test("minesweeper creates a 9x9 board with exactly ten unique mines", () => {
  const board = createMinesweeperBoard(() => 0.42);
  assert.equal(MINESWEEPER_SIZE, 9);
  assert.equal(board.length, 81);
  assert.equal(board.filter((cell) => cell === 1).length, 10);
});

test("board TXT stores cell index first and mine flag second", () => {
  const board = Array(81).fill(0);
  board[0] = 1;
  board[80] = 1;
  const txt = serializeMinesweeperBoard(board);
  assert.equal(txt.split("\n")[0], "0 1");
  assert.equal(txt.split("\n")[80], "80 1");
  assert.deepEqual(parseMinesweeperBoard(txt), board);
});

test("parser rejects incomplete and duplicate TXT cells", () => {
  assert.throws(() => parseMinesweeperBoard("0 0"));
  const rows = Array.from({ length: 81 }, (_, index) => index + " 0");
  rows[80] = "79 0";
  assert.throws(() => parseMinesweeperBoard(rows.join("\n")));
});

test("adjacent mine counter respects board edges", () => {
  const board = Array(81).fill(0);
  board[1] = 1;
  board[9] = 1;
  assert.equal(countAdjacentMines(board, 0), 2);
  assert.equal(countAdjacentMines(board, 80), 0);
});

test("safe reveal expands empty areas but never opens mines", () => {
  const board = Array(81).fill(0);
  board[80] = 1;
  const result = revealMinesweeperCells(board, [], 0);
  assert.equal(result.hitMine, false);
  assert.equal(result.opened.includes(80), false);
  assert.equal(result.opened.length, 80);
});

test("hitting a mine ends the game without a reward path", () => {
  const board = Array(81).fill(0);
  board[4] = 1;
  assert.equal(revealMinesweeperCells(board, [], 4).hitMine, true);
});

test("the game aliases and rules are defined", () => {
  for (const command of ["сапёр", "сапер", "mines", "minesweeper", "/mines"]) {
    assert.equal(isMinesweeperMessage(command), true);
  }
  assert.equal(MINESWEEPER_MINE_COUNT, 10);
  assert.equal(MINESWEEPER_TTL_SECONDS, 300);
  assert.equal(MINESWEEPER_WIN_REWARD, 1000);
});
