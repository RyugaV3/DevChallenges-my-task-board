import test from "node:test";
import assert from "node:assert/strict";
import Board from "../models/Board.js";

// TEST 1: Default board
test("Creates a board with default details", async () => {
  const board = new Board();

  await board.validate();

  assert.equal(board.title, "My Task Board");
  assert.equal(board.description, "Tasks to keep organised");
});

// TEST 2: Four default tasks
test("Creates four default tasks with the correct statuses", () => {
  const board = new Board();

  assert.equal(board.tasks.length, 4);

  assert.deepEqual(
    board.tasks.map((task) => task.status),
    ["progress", "completed", "wontdo", "todo"],
  );
});

// TEST 3: Board title character limit
test("Rejects board titles exceeding 30 characters", async () => {
  const board = new Board({
    title: "A".repeat(31),
  });

  await assert.rejects(board.validate(), (error) =>
    Boolean(error.errors?.title),
  );
});

// TEST 4: Board description character limit
test("Rejects description exceeding 50 characters", async () => {
  const board = new Board({
    description: "A".repeat(51),
  });

  await assert.rejects(board.validate(), (error) =>
    Boolean(error.errors?.description),
  );
});

// TEST 5: Accept exactly 10 regular tasks
test("Accepts 10 regular tasks and one gray task", async () => {
  const board = new Board();

  // Add 7 regular tasks to the existing 3
  for (let i = 0; i < 7; i++) {
    board.tasks.push({
      title: `Task ${i + 4}`,
      status: "progress",
    });
  }

  await board.validate();

  assert.equal(board.tasks.length, 11);
});

// TEST 6: Reject more than 10 regular tasks
test("Rejects more than 10 regular tasks", async () => {
  const board = new Board();

  // Add 8 regular tasks to the existing 3
  for (let i = 0; i < 8; i++) {
    board.tasks.push({
      title: `Task ${i + 4}`,
      stauts: "progress",
    });
  }

  await assert.rejects(board.validate(), (error) =>
    Boolean(error.errors?.tasks),
  );
});

// TEST 7: Prevent removal of the gray task
test("Rejects a board without a gray task", async () => {
  const board = new Board();

  board.tasks = board.tasks.filter((task) => task.status !== "todo");

  await assert.rejects(board.validate(), (error) =>
    Boolean(error.errors?.tasks),
  );
});

// TEST 8: Prevent additional gray tasks
test("Rejects multiple gray tasks", async () => {
  const board = new Board();

  board.tasks.push({
    title: "Another Gray Task",
    status: "todo",
  });

  await assert.rejects(board.validate(), (error) =>
    Boolean(error.errors?.tasks),
  );
});

// TEST 9: Invalid task status
test("Rejects an unsupported task status", async () => {
  const board = new Board();

  board.tasks[0].status = "invalid";

  await assert.rejects(board.validate(), (error) =>
    Boolean(error.errors?.["tasks.0.status"]),
  );
});

// TEST 9 Execution 
// {
//   title: "Task in Progress",
//   status: "invalid",
// }
