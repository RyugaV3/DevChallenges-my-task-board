import BoardHeader from "../components/BoardHeader";

import SortableTaskCard from "../components/SortableTaskCard";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";

import AddTaskCard from "../components/AddTaskCard";
import TaskModal from "../components/TaskModal";
import { useState } from "react";

const initialTasks = [
  {
    id: "task-1",
    title: "Task in Progress",
    description: "",
    icon: "⏰",
    status: "progress",
  },
  {
    id: "task-2",
    title: "Task Completed",
    description: "",
    icon: "🏋️",
    status: "completed",
  },
  {
    id: "task-3",
    title: "Task Won't Do",
    description: "",
    icon: "☕",
    status: "wontdo",
  },
  {
    id: "task-4",
    title: "Task To Do",
    description: "Work on a Challenge on devChallenges.io, learn TypeScript.",
    icon: "📚",
    status: "todo",
  },
];

function BoardPage() {
  // Board Header State
  const [board, setBoard] = useState({
    title: "My Task Board",
    description: "Tasks to keep organised",
  });

  // Live task data
  const [tasks, setTasks] = useState(initialTasks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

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

  function handleSaveTask(taskData) {
    if (selectedTaskId === null) {
      // CREATE NEW TASK
      const newTask = {
        id: crypto.randomUUID(),
        ...taskData,
      };

      setTasks((currentTasks) => [...currentTasks, newTask]);
    } else {
      // UPDATE EXISTING TASK -> only if ID matches, shallow copy currentTask with new taskData
      setTasks((currentTasks) =>
        currentTasks.map((task) => {
          if (task.id !== selectedTaskId) {
            return task;
          }
          // Property order matters: the final status overrides any status (taskcard colors) supplied through taskData
          return {
            ...task,
            ...taskData,
            status: task.status === "todo" ? "todo" : taskData.status, // preserving the gray card's status
          };
        }),
      );
    }

    handleCloseModal();
  }

  function handleDeleteTask() {
    // New unsaved task
    if (selectedTaskId === null) {
      handleCloseModal();
      return;
    }

    if (selectedTask?.status === "todo") {
      return;
    }

    // Existing task: filter() creates a new array by keeping only the items where the callback returns true
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== selectedTaskId),
    );

    handleCloseModal();
  }

  // Commit the values received from BoardHeader
  function handleSaveBoard(boardData) {
    setBoard(boardData);
  }

  function handleDragEnd(event) {
    // A canceled drag should not change our task data
    if (event.canceled) {
      return;
    }

    const { source, target } = event.operation;

    // Make sure this was a sortable drag with a destination
    if (!isSortable(source) || !target) {
      return;
    }

    // Capture the ID and destination before updating state
    const movingId = source.id;
    const destinationIndex = source.index;

    setTasks((currentTasks) => {
      const currentIndex = currentTasks.findIndex(
        (task) => task.id === movingId,
      );

      // Protect against unknown cards or invalid destinations.
      if (
        currentIndex === -1 ||
        destinationIndex < 0 ||
        destinationIndex >= currentTasks.length
      ) {
        return currentTasks;
      }

      // Only the permanent gray card can be reordered directly
      if (
        currentTasks[currentIndex].status !== "todo" ||
        currentIndex === destinationIndex
      ) {
        return currentTasks;
      }

      // Copy the array so we do not mutate React state
      const reorderedTasks = [...currentTasks];

      // Remove the gray card from its previous position
      const [movingTask] = reorderedTasks.splice(currentIndex, 1);

      // Insert it at its new position
      reorderedTasks.splice(destinationIndex, 0, movingTask);

      return reorderedTasks;
    });
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 pt-16 pb-10">
      <div className="mx-auto w-full max-w-170">
        {/* BOARD HEADER */}
        <BoardHeader
          title={board.title}
          description={board.description}
          onSave={handleSaveBoard}
        />

        <DragDropProvider onDragEnd={handleDragEnd}>
          <div className="mt-10 flex flex-col gap-5">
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
