function AddTaskCard({ onClick, isSelected }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex min-h-21 w-full cursor-pointer items-center gap-4 rounded-xl bg-[#F5E8D5] p-4 text-left
        ${isSelected ? "ring-2 ring-[#3662E3]" : ""}
        `}
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E9A23B]">
        <img src="/resources/Add_round_duotone.svg" alt="" className="size-6" />
      </div>

      <span className="text-base font-semibold"> Add new task</span>
    </button>
  );
}

export default AddTaskCard;
