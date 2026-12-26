import { useState } from "react";

function BoardHeader({ title, description, onSave }) {
  const [isEditing, setIsEditing] = useState(false);

  // Hold temporary edits until Save is clicked.
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");

  // Store the error message for an invalid title.
  const [titleError, setTitleError] = useState("");

  // Track whether backend is currently saving the board
  // Prevents users from modifying the form while their previous changes are being saved
  const [isSaving, setIsSaving] = useState(false);

  // Store error messages if the backend request fails
  const [saveError, setSaveError] = useState("");

  function handleStartEditing() {
    setDraftTitle(title);
    setDraftDescription(description);
    setTitleError(""); // clears the previous error message
    setSaveError("");
    setIsEditing(true);
  }

  function handleCancel() {
    setTitleError("");
    setSaveError("");
    setIsEditing(false);
  }

  async function handleSave(event) {
    event.preventDefault();

    // Prevent duplicate submissions
    if (isSaving) return;

    // Reject titles containing only whitespace
    if (!draftTitle.trim()) {
      setTitleError("Enter a board title.");
      return;
    }

    setTitleError("");
    setSaveError("");
    setIsSaving(true);

    try {
      await onSave({
        title: draftTitle.trim(),
        description: draftDescription.trim(),
      });
      setIsEditing(false);
    } catch {
      setSaveError("We couldn't save your board. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <header className="flex items-start gap-4">
      <img
        src="/resources/Logo.svg"
        alt="My Task Board Logo"
        className="h-10 w-10 shrink-0"
      />

      <div className="min-w-0 flex-1">
        {isEditing ? (
          // EDITING VIEW
          <form onSubmit={handleSave}>
            <label htmlFor="board-title" className="sr-only">
              Board title (required)
            </label>

            <input
              id="board-title"
              type="text"
              maxLength={30}
              required // browser built in validation message
              autoFocus // start typing without clicking input
              disabled={isSaving}
              value={draftTitle}
              onChange={(event) => {
                setDraftTitle(event.target.value);
                setTitleError("");
              }}
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? "board-title-error" : undefined}
              className="w-full rounded-lg border-2 border-[#E3E8EF] px-3 py-2 text-[2.5rem] font-normal leading-none outline-none focus:border-[#3662E3]"
            />

            {/* If there’s an error message, render this paragraph,
            Display whatever message is currently stored */}

            {/* titleError starts empty. An invalid Save sets an error message,
            which appears here. Typing clears it and hides this paragraph. */}

            {titleError && (
              <p
                id="board-title-error"
                role="alert"
                className="mt-1 text-sm text-[#DD524C]"
              >
                {titleError}
              </p>
            )}

            {/* Show the current title length and its limit */}
            <p className="mt-1 text-right text-xs text-[#97A3B6]">
              {draftTitle.length}/30
            </p>

            <label htmlFor="board-description" className="sr-only">
              Board description (optional)
            </label>

            <input
              id="board-description"
              type="text"
              maxLength={50}
              disabled={isSaving}
              value={draftDescription}
              onChange={(event) => setDraftDescription(event.target.value)}
              placeholder="Add a board description"
              className="mt-4 w-full rounded-lg border-2 border-[#E3E8EF] px-3 py-2 text-base font-normal outline-none focus:border-[#3662E3]"
            />

            {/* Show the current description length and its limit */}
            <p className="mt-1 text-right text-xs text-[#97A3B6]">
              {draftDescription.length}/50
            </p>

            {/* Display backend or network errors */}
            {saveError && (
              <p role="alert" className="mt-2 text-sm text-[#DD524C]">
                {saveError}
              </p>
            )}

            {/* SAVE AND CANCEL BUTTONS */}
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="cursor-pointer rounded-full bg-[#3662E3] px-5 py-2 text-sm font-medium text-white 
                disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="cursor-pointer rounded-full bg-[#E3E8EF] px-5 py-2 text-sm font-medium 
                disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <h1 className="min-w-0 wrap-break-word text-[2.5rem] font-normal leading-none">
                {title}
              </h1>

              <button
                type="button"
                onClick={handleStartEditing}
                aria-label="Edit board"
                className="shrink-0 cursor-pointer rounded p-1 focus-visible:outline-2 focus-visible:outline-[#3662E3]"
              >
                <img src="/resources/Edit_duotone.svg" alt="Edit Button" />
              </button>
            </div>

            {description && (
              <p className="mt-4  wrap-break-word text-base font-normal">
                {description}
              </p>
            )}
          </>
        )}
      </div>
    </header>
  );
}

export default BoardHeader;
