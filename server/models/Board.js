import mongoose from "mongoose";

// TASK SCHEMA — Defines the structure of each embedded task
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    trim: true,
    default: "",
  },

  icon: {
    type: String,
    default: "",
  },

  status: {
    type: String,
    required: true,
    enum: ["progress", "completed", "wontdo", "todo"],
  },
});

// DEFAULT TASKS — Generate four initial tasks for each new board
function createDefaultTasks() {
  return [
    {
      title: "Task in Progress",
      description: "",
      icon: "⏰",
      status: "progress",
    },
    {
      title: "Task Completed",
      description: "",
      icon: "🏋️",
      status: "completed",
    },
    {
      title: "Task Won't Do",
      description: "",
      icon: "☕",
      status: "wontdo",
    },
    {
      title: "Task To Do",
      description: "Work on a Challenge on devChallenges.io, learn TypeScript.",
      icon: "📚",
      status: "todo",
    },
  ];
}

// BOARD SCHEMA — Defines the board and its embedded tasks
const boardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxLength: 30,
      default: "My Task Board",
    },

    description: {
      type: String,
      trim: true,
      maxLength: 50,
      default: "Tasks to keep organised",
    },

    tasks: {
      type: [taskSchema],
      default: createDefaultTasks,
      required: true,

      // Custom validation rules for the entire tasks array
      validate: [
        {
          // Maximum 10 regular tasks
          validator(tasks) {
            const normalTaskCount = tasks.filter(
              (task) => task?.status !== "todo",
            ).length;

            return normalTaskCount <= 10;
          },
          message: "A board cannot contain more than 10 regular tasks.",
        },

        {
          // Exactly one permanent gray task
          validator(tasks) {
            const todoTaskCount = tasks.filter(
              (task) => task?.status === "todo",
            ).length;

            return todoTaskCount === 1;
          },
          message: "A board must contain exactly one gray task.",
        },
      ],
    },
  },
  {
    timestamps: true,
  },
);

// BOARD MODEL: Provides database operations for board documents
const Board = mongoose.model("Board", boardSchema);

export default Board;

// >> EXAMPLE DATA <<
// {
//   "_id": "board-001",
//   "title": "My Task Board",
//   "description": "Tasks to keep organised",
//   "tasks": [
//     {
//       "_id": "task-001",
//       "title": "Task in Progress",
//       "description": "",
//       "icon": "⏰",
//       "status": "progress"
//     },
//     {
//       "_id": "task-002",
//       "title": "Task Completed",
//       "description": "",
//       "icon": "🏋️",
//       "status": "completed"
//     },
//     {
//       "_id": "task-003",
//       "title": "Task Won't Do",
//       "description": "",
//       "icon": "☕",
//       "status": "wontdo"
//     },
//     {
//       "_id": "task-004",
//       "title": "Task To Do",
//       "description": "Work on a Challenge on devChallenges.io, learn TypeScript.",
//       "icon": "📚",
//       "status": "todo"
//     }
//   ],
//   "createdAt": "2026-12-16T10:00:00.000Z",
//   "updatedAt": "2026-12-16T10:00:00.000Z"
// }
