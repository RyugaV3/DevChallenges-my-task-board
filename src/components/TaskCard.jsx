function TaskCard({ title, description, icon, status, isSelected, onClick }) {
  const styles = {
    progress: {
      card: "bg-[#F5D565]",
      statusBackground: "bg-[#E9A23B]",
      statusIcon: "/resources/Time_atack_duotone.svg",
    },

    completed: {
      card: "bg-[#A0ECB1]",
      statusBackground: "bg-[#32D657]",
      statusIcon: "/resources/Done_round_duotone.svg",
    },
    wontdo: {
      card: "bg-[#F7D4D3]",
      statusBackground: "bg-[#DD524C]",
      statusIcon: "/resources/close_ring_duotone.svg",
    },
    todo: {
      card: "bg-[#E3E8EF]",
      statusBackground: "",
      statusIcon: "",
    },
  };

  const currentStyle = styles[status];

  return (
    <article
      onClick={onClick}
      className={`
        flex min-h-21 items-center gap-6 rounded-xl p-4 
        ${currentStyle.card}
        ${isSelected ? "ring-2 ring-[#3662E3]" : ""}
        ${onClick ? "cursor-pointer" : ""}
        `}
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-semibold">{title}</h2>

        {description && (
          <p className="mt-1 text-base font-light">{description}</p>
        )}
      </div>

      {status !== "todo" && (
        <div
          className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${currentStyle.statusBackground}`}
        >
          <img src={currentStyle.statusIcon} alt="" className="size-6" />
        </div>
      )}
    </article>
  );
}

export default TaskCard;

/* 
BEFORE RETURN

1. Define reusable preset styles for each task status.

2. Select the correct preset style based on the
   status prop received by this TaskCard.


RETURN

1. Render the outer TaskCard using the selected
   card background.

2. Render the left task icon box.

3. Render the task title.
   Render the description only if one exists.

4. If status is NOT "todo":
   render the right-side status box using the
   selected status background + status SVG.
*/
