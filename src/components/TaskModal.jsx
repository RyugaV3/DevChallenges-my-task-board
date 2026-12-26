import { useState } from "react";

function TaskModal({ task, onClose, onSave, onDelete }) {
  // Derived: Identify the permanent gray task being edited
  const isTodo = task?.status === "todo";

  // Existing Data States
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [icon, setIcon] = useState(task?.icon ?? "");
  const [status, setStatus] = useState(task?.status ?? "");

  // Track whether the user has attempted to save
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);

  // Track the current backend operation: "save", "delete", or null
  const [pendingAction, setPendingAction] = useState(null);

  // Store error messages from unsuccessful backend requests
  const [requestError, setRequestError] = useState("");

  // Derived state - determine whether a request is in progress
  const isPending = pendingAction !== null;

  // Derived validation errors
  const titleError = hasAttemptedSave && !title.trim();
  const statusError = hasAttemptedSave && !isTodo && !status;

  // SAVE - Validate task data and wait for the backend
  async function handleSave() {
    // Prevent duplicate requests
    if (isPending) return;

    setHasAttemptedSave(true);
    setRequestError("");

    // Prevent saving invalid task data
    if (!title.trim() || (!isTodo && !status)) {
      return;
    }

    setPendingAction("save");

    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        icon,
        status,
      });
    } catch {
      setRequestError("We couldn't save your task. Please try again.");
    } finally {
      setPendingAction(null);
    }
  }

  // DELETE - Wait for the backend to remove an existing task
  async function handleDelete() {
    if (isPending) return;

    setRequestError("");
    setPendingAction("delete");

    try {
      await onDelete();
    } catch {
      setRequestError("We couldn't delete your task. Please try again.");
    } finally {
      setPendingAction(null);
    }
  }

  // CLEAR - Reset the gray task draft without saving
  function handleClear() {
    setRequestError("");
    setTitle("Task To Do");
    setDescription("");
    setIcon("");
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/20 p-4">
      {/* Fieldset: HTML element used to group related form controls */}
      <fieldset
        disabled={isPending}
        aria-label="Task details"
        className="flex h-full w-full min-w-0 max-w-170 flex-col 
        overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        {/* TASK MODAL HEADER */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Task details</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="flex size-10 cursor-pointer items-center justify-center rounded-lg border border-[#E3E8EF]"
          >
            <img
              src="/resources/close_ring_duotone-1.svg"
              alt=""
              className="size-6"
            />
          </button>
        </div>

        {/* MAIN CONTENT */}
        <div className="mt-6 flex flex-1 flex-col gap-5">
          {/* TASK NAME */}
          <div>
            <label className="text-xs font-medium text-[#97A3B6]">
              Task name
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-lg border-2 border-[#E3E8EF] px-4 py-3 text-base outline-none focus:border-[#3662E3]"
            />

            {titleError && (
              <p role="alert" className="mt-1 text-sm text-[#B42318]">
                Enter a task name.
              </p>
            )}
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="text-xs font-medium text-[#97A3B6]">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter a short description"
              className="mt-2 min-h-40 w-full resize-none rounded-lg border-2 border-[#E3E8EF] px-4 py-3 text-base outline-none focus:border-[#3662E3]"
            />
          </div>

          {/* ICON BUTTONS */}
          <div>
            <p className="text-xs font-medium text-[#97A3B6]">Icon</p>

            <div className="mt-2 flex flex-wrap gap-3">
              {["🧑‍💻", "💬", "☕", "🏋️", "📚", "⏰"].map((iconOption) => (
                <button
                  key={iconOption}
                  type="button"
                  onClick={() => setIcon(iconOption)}
                  className={`
                  flex size-12 items-center justify-center rounded-xl text-[21px]
                  ${icon === iconOption ? "bg-[#F5D565]" : "bg-[#E3E8EF]"}`}
                >
                  {iconOption}
                </button>
              ))}
            </div>
          </div>

          {/* STATUS BUTTONS */}
          {!isTodo && (
            <div>
              <p className="text-xs font-medium text-[#97A3B6]">Status</p>

              <div className="mt-2.5 grid grid-cols-2 gap-3">
                {/* IN PROGRESS */}
                <button
                  type="button"
                  onClick={() => setStatus("progress")}
                  className={`
        flex h-14 items-center gap-3 rounded-xl border-2 p-1 text-left
        focus:outline-none
        ${status === "progress" ? "border-[#3662E3]" : "border-[#E3E8EF]"}
      `}
                >
                  <span className="flex size-10.5 shrink-0 items-center justify-center rounded-lg bg-[#E9A23B]">
                    <img
                      src="/resources/Time_atack_duotone.svg"
                      alt=""
                      className="size-6"
                    />
                  </span>

                  <span className="text-sm font-medium">In Progress</span>

                  {status === "progress" && (
                    <span className="ml-auto mr-2 flex size-5 items-center justify-center rounded-full bg-[#3662E3]">
                      <img
                        src="/resources/Done_round.svg"
                        alt=""
                        className="size-4"
                      />
                    </span>
                  )}
                </button>

                {/* COMPLETED */}
                <button
                  type="button"
                  onClick={() => setStatus("completed")}
                  className={`
        flex h-14 items-center gap-3 rounded-xl border-2 p-1 text-left
        focus:outline-none
        ${status === "completed" ? "border-[#3662E3]" : "border-[#E3E8EF]"}
      `}
                >
                  <span className="flex size-10.5 shrink-0 items-center justify-center rounded-lg bg-[#32D657]">
                    <img
                      src="/resources/Done_round_duotone.svg"
                      alt=""
                      className="size-6"
                    />
                  </span>

                  <span className="text-sm font-medium">Completed</span>

                  {status === "completed" && (
                    <span className="ml-auto mr-2 flex size-5 items-center justify-center rounded-full bg-[#3662E3]">
                      <img
                        src="/resources/Done_round.svg"
                        alt=""
                        className="size-4"
                      />
                    </span>
                  )}
                </button>

                {/* WON'T DO */}
                <button
                  type="button"
                  onClick={() => setStatus("wontdo")}
                  className={`
        flex h-14 items-center gap-3 rounded-xl border-2 p-1 text-left
        focus:outline-none
        ${status === "wontdo" ? "border-[#3662E3]" : "border-[#E3E8EF]"}
      `}
                >
                  <span className="flex size-10.5 shrink-0 items-center justify-center rounded-lg bg-[#DD524C]">
                    <img
                      src="/resources/close_ring_duotone.svg"
                      alt=""
                      className="size-6"
                    />
                  </span>

                  <span className="text-sm font-medium">Won't do</span>

                  {status === "wontdo" && (
                    <span className="ml-auto mr-2 flex size-5 items-center justify-center rounded-full bg-[#3662E3]">
                      <img
                        src="/resources/Done_round.svg"
                        alt=""
                        className="size-4"
                      />
                    </span>
                  )}
                </button>
              </div>

              {statusError && (
                <p role="alert" className="mt-1 text-sm text-[#B42318]">
                  Select a task status.
                </p>
              )}
            </div>
          )}
        </div>

        {/* BACKEND REQUEST ERROR */}
        {requestError && (
          <p role="alert" className="mt-3 text-sm text-[#B42318]">
            {requestError}
          </p>
        )}

        {/* DELETE AND SAVE BUTTONS */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={isTodo ? handleClear : handleDelete}
            className="flex cursor-pointer items-center gap-2 
            rounded-full bg-[#97A3B6] px-5 py-2 
            text-sm font-medium text-white
            disabled:cursor-not-allowed disabled:opacity-60
            "
          >
            <span>
              {isTodo
                ? "Clear"
                : pendingAction === "delete"
                  ? "Deleting..."
                  : "Delete"}
            </span>
            <img src="/resources/Trash.svg" alt="" className="size-5" />
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex cursor-pointer items-center gap-2 
            rounded-full bg-[#3662E3] px-5 py-2 
            text-sm font-medium text-white
            disabled:cursor-not-allowed disabled:opacity-60
            "
          >
            <span>{pendingAction === "save" ? "Saving..." : "Save"}</span>
            <img src="/resources/Done_round.svg" alt="" className="size-5" />
          </button>
        </div>
      </fieldset>
    </div>
  );
}

export default TaskModal;
