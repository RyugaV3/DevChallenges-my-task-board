import BoardHeader from "../components/BoardHeader";

import SortableTaskCard from "../components/SortableTaskCard";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";

import AddTaskCard from "../components/AddTaskCard";
import TaskModal from "../components/TaskModal";
import { useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import {
  boardReceived,
  updateBoardDetails,
} from "../features/board/boardSlice";

// Redux task operations — remaining local operations
import { reorderTask } from "../features/tasks/tasksSlice";

// Shared service — MongoDB or sessionStorage
// import alias: reorderTask available in Redux (tasksSlice.js) & MongoDB (boardApi.js)
import {
  updateBoard,
  createTask,
  updateTask,
  deleteTask,
  reorderTask as saveTaskPosition,
} from "../services/boardService";

function BoardPage() {
  //   Previous version: BoardPage held the board details locally.
  //   const [board, setBoard] = useState({
  //     title: "My Task Board",
  //     description: "Tasks to keep organised",
  //   });

  // Live task data
  // const [tasks, setTasks] = useState(initialTasks);

  // REDUX store access using useSelector (provided by <Provider> in main.jsx)
  const board = useSelector((state) => state.board);
  const tasks = useSelector((state) => state.tasks);
  const dispatch = useDispatch();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  // Track whether the gray card position is being saved
  const [isReordering, setIsReordering] = useState(false);

  // Store error messages if saving the position fails
  const [reorderError, setReorderError] = useState("");

  // The permanent gray card does not count toward the 10-task limit
  const normalTaskCount = tasks.filter((task) => task.status !== "todo").length;

  // Derived State
  const selectedTask = tasks.find((task) => task.id === selectedTaskId);

  // !!Stores the ID: ID passes here first after each card's click handler
  function handleOpenTask(taskId) {
    setSelectedTaskId(taskId);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setSelectedTaskId(null);
    setIsModalOpen(false);
  }

  function handleAddTask() {
    if (normalTaskCount >= 10) {
      return;
    }

    setSelectedTaskId(null);
    setIsModalOpen(true);
  }

  // ============================================================================
  // FULLSTACK — Task CRUD Operations
  // ============================================================================

  // FULLSTACK: Create or update a task in MongoDB
  async function handleSaveTask(taskData) {
    let savedBoard;

    if (selectedTaskId === null) {
      // CREATE - Save a new task into the current board
      savedBoard = await createTask(board.id, taskData);
    } else {
      // UPDATE - Modify an existing task
      savedBoard = await updateTask(board.id, selectedTaskId, taskData);
    }

    // Synchronise Redux with MongoDB
    dispatch(boardReceived(savedBoard));

    handleCloseModal();
  }

  // FULLSTACK: Save to MongoDB and update Redux
  async function handleSaveBoard(boardData) {
    const savedBoard = await updateBoard(board.id, boardData);

    // Synchronise Redux with MongoDB
    dispatch(updateBoardDetails(savedBoard));
  }

  // FULLSTACK: Delete an existing task from MongoDB
  async function handleDeleteTask() {
    // Unsaved task
    if (selectedTaskId === null) {
      handleCloseModal();
      return;
    }

    if (selectedTask?.status === "todo") return;

    const savedBoard = await deleteTask(board.id, selectedTaskId);

    dispatch(boardReceived(savedBoard));

    handleCloseModal();
  }

  // FULLSTACK: Graycard Drag and Drop Persistence
  async function handleDragEnd(event) {
    // Ignore canceled drags and overlapping requests
    if (event.canceled || isReordering) return;

    const { source, target } = event.operation;

    if (!isSortable(source) || !target) return;

    const movingId = source.id;
    const destinationIndex = source.index;

    // Remember the previous position in case saving fails
    const previousIndex = tasks.findIndex((task) => task.id === movingId);

    // Protect against invalid or unnecessary operations
    if (
      previousIndex === -1 ||
      tasks[previousIndex].status !== "todo" ||
      !Number.isInteger(destinationIndex) ||
      destinationIndex < 0 ||
      destinationIndex >= tasks.length ||
      previousIndex === destinationIndex
    ) {
      return;
    }

    setReorderError("");
    setIsReordering(true);

    // Immediately update the UI
    dispatch(reorderTask({ movingId, destinationIndex }));

    try {
      // Save the new position into MongoDB
      await saveTaskPosition(board.id, movingId, destinationIndex);
    } catch {
      // Restore the previous position if the request fails
      dispatch(reorderTask({ movingId, destinationIndex: previousIndex }));

      setReorderError("We couldn't save the new task position. Please try again.");
    } finally {
      setIsReordering(false);
    }
  }

  // ============================================================================
  // REDUX — Centralized state management using Redux Toolkit
  // ============================================================================

  // // REDUCER Task Save Handler: Dispatch add or update
  // function handleSaveTask(taskData) {
  //   if (selectedTaskId === null) {
  //     const newTask = {
  //       ...taskData,
  //       id: crypto.randomUUID(),
  //     };

  //     dispatch(addTask(newTask));
  //   } else {
  //     dispatch(updateTask({ id: selectedTaskId, taskData }));
  //   }

  //   handleCloseModal();
  // }

  // function handleDeleteTask() {
  //   // New unsaved task
  //   if (selectedTaskId === null) {
  //     handleCloseModal();
  //     return;
  //   }

  //   if (selectedTask?.status === "todo") {
  //     return;
  //   }

  //   // Existing task: filter() creates a new array by keeping only the items where the callback returns true
  //   setTasks((currentTasks) =>
  //     currentTasks.filter((task) => task.id !== selectedTaskId),
  //   );

  //   handleCloseModal();
  // }

  // // REDUCER Board Save Handler: Dispatch updated title and description
  // function handleSaveBoard(boardData) {
  //   // setBoard(boardData); // previous version: updates local React state

  //   dispatch(updateBoardDetails(boardData));
  // }

  // // REDUCER Task Delete Handler: Dispatch delete
  // function handleDeleteTask() {
  //   if (selectedTaskId === null) {
  //     handleCloseModal();
  //     return;
  //   }

  //   if (selectedTask?.status === "todo") return;

  //   dispatch(deleteTask(selectedTaskId));
  //   handleCloseModal();
  // }

  // // REDUCER Drag-end Handler: Dispatch move gray card ID to destination index
  // function handleDragEnd(event) {
  //   if (event.canceled) return;

  //   const { source, target } = event.operation;
  //   if (!isSortable(source) || !target) return;

  //   const movingId = source.id;
  //   const destinationIndex = source.index;

  //   dispatch(reorderTask({ movingId, destinationIndex }));
  // }

  // ============================================================================
  // REACT STATE — Local state management using useState
  // ============================================================================

  // // STATE: Task Save Handler
  // function handleSaveTask(taskData) {
  //   if (selectedTaskId === null) {
  //     // CREATE NEW TASK
  //     const newTask = {
  //       id: crypto.randomUUID(),
  //       ...taskData,
  //     };

  //     setTasks((currentTasks) => [...currentTasks, newTask]);
  //   } else {
  //     // UPDATE EXISTING TASK -> only if ID matches, shallow copy currentTask with new taskData
  //     setTasks((currentTasks) =>
  //       currentTasks.map((task) => {
  //         if (task.id !== selectedTaskId) {
  //           return task;
  //         }
  //         // Property order matters: the final status overrides any status (taskcard colors) supplied through taskData
  //         return {
  //           ...task,
  //           ...taskData,
  //           status: task.status === "todo" ? "todo" : taskData.status, // preserving the gray card's status
  //         };
  //       }),
  //     );
  //   }

  //   handleCloseModal();
  // }

  // // STATE: Drag-end Handler
  // function handleDragEnd(event) {
  //   // A canceled drag should not change our task data
  //   if (event.canceled) {
  //     return;
  //   }

  //   const { source, target } = event.operation;

  //   // Make sure this was a sortable drag with a destination
  //   if (!isSortable(source) || !target) {
  //     return;
  //   }

  //   // Capture the ID and destination before updating state
  //   const movingId = source.id;
  //   const destinationIndex = source.index;

  //   setTasks((currentTasks) => {
  //     const currentIndex = currentTasks.findIndex(
  //       (task) => task.id === movingId,
  //     );

  //     // Protect against unknown cards or invalid destinations.
  //     if (
  //       currentIndex === -1 ||
  //       destinationIndex < 0 ||
  //       destinationIndex >= currentTasks.length
  //     ) {
  //       return currentTasks;
  //     }

  //     // Only the permanent gray card can be reordered directly
  //     if (
  //       currentTasks[currentIndex].status !== "todo" ||
  //       currentIndex === destinationIndex
  //     ) {
  //       return currentTasks;
  //     }

  //     // Copy the array so we do not mutate React state
  //     const reorderedTasks = [...currentTasks];

  //     // Remove the gray card from its previous position
  //     const [movingTask] = reorderedTasks.splice(currentIndex, 1);

  //     // Insert it at its new position
  //     reorderedTasks.splice(destinationIndex, 0, movingTask);

  //     return reorderedTasks;
  //   });
  // }

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 pt-16 pb-10">
      <div className="mx-auto w-full max-w-170">
        {/* BOARD HEADER */}
        <BoardHeader
          title={board.title}
          description={board.description}
          onSave={handleSaveBoard}
        />

        {/* DRAG-AND-DROP ERROR */}
        {reorderError && (
          <p role="alert" className="mt-4 text-sm text-[#B42318]">
            {reorderError}
          </p>
        )}

        <DragDropProvider onDragEnd={handleDragEnd}>
          {/* Temporarily prevents interaction with the task list while the position is being saved */}
          <div
            inert={isReordering}
            aria-busy={isReordering}
            className="mt-10 flex flex-col gap-5"
          >
            {/* EDITABLE TASK LIST */}
            {tasks.map((task, index) => (
              <SortableTaskCard
                key={task.id}
                task={task}
                index={index}
                isSelected={selectedTaskId === task.id}
                onClick={() => handleOpenTask(task.id)}
              />
            ))}

            {/* ADD TASK — ONLY SHOW BELOW 10 TASKS, NOT A DRAG DESTINATION */}
            {normalTaskCount < 10 && (
              <AddTaskCard
                onClick={handleAddTask}
                isSelected={isModalOpen && selectedTaskId === null}
              />
            )}
          </div>
        </DragDropProvider>
      </div>

      {isModalOpen && (
        <TaskModal
          task={selectedTask}
          onClose={handleCloseModal}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}
    </main>
  );
}

export default BoardPage;

// Tailwind spacing scale: number × 4px → 140 × 4px = 560px
