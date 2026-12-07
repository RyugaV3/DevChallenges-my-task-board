import { useSortable } from "@dnd-kit/react/sortable";
import TaskCard from "./TaskCard";

function SortableTaskCard({ task, index, isSelected, onClick }) {
  const isTodo = task.status === "todo";

  const { ref, handleRef, isDragging } = useSortable({
    id: task.id,
    index,

    // Only the gray card can initiate dragging
    disabled: {
      draggable: !isTodo,
    },
  });

  return (
    <div
      ref={ref}
      className={`
            relative rounded-xl
            ${isTodo ? "isolate bg-[#E3E8EF]" : ""}
            ${isDragging ? "z-10 ring-2 ring-[#3662E3] shadow-lg" : ""}
            `}
    >
      {isTodo && (
        <div className="flex items-center gap-1 px-2 pt-1">
          <button
            ref={handleRef}
            type="button"
            aria-label="Drag to reorder this card"
            className="
            relative z-10 flex size-11 shrink-0 touch-none select-none
            items-center justify-center rounded-lg
            text-[#566478]
            cursor-grab active:cursor-grabbing
            focus-visible:outline-2
            focus-visible:outline-[#3662E3]
          "
          >
            {/* Six dots arranged in two columns. */}
            <span aria-hidden="true" className="grid grid-cols-2 gap-1">
              {Array.from({ length: 6 }, (_, index) => (
                <span key={index} className="size-1 rounded-full bg-current" />
              ))}
            </span>
          </button>

          {/* Stretch the edit button over the card; the handle sits above it. */}
          <button
            type="button"
            onClick={onClick}
            aria-label={`Edit ${task.title}`}
            className="cursor-pointer text-xs text-[#566478] after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#3662E3]"
          >
            You can drag me!
          </button>
        </div>
      )}

      <TaskCard
        title={task.title}
        description={task.description}
        icon={task.icon}
        status={task.status}
        isSelected={isSelected}
        onClick={isTodo ? undefined : onClick}
      />
    </div>
  );
}

export default SortableTaskCard;
