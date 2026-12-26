import { Link } from "react-router-dom";

// Default prop values are used when omitted or undefined.
// The JSX ternary evaluates the current value, not the default assignment.
// Props that will be supplied - default values are not used in JSX ternary below.
function ErrorScreen({ title, message, showCreateBoardButton = false }) {
  // Reload the current URL and retry the operation
  function handleRetry() {
    window.location.reload(); // Browser refresh
  }

  const buttonStyle = `
    mt-6 inline-flex cursor-pointer items-center justify-center
    rounded-full bg-[#3662E3] px-5 py-2
    text-sm font-medium text-white 
    transition-colors hover:bg-[#2952CC]
    focus-visible:outline-2 focus-visible:outline-offset-2
    focus-visible:outline-[#3662E3]
  `;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4">
      <div className="max-w-md text-center">
        <div role="alert">
          {/* ERROR TITLE */}
          <h1 className="text-2xl font-semibold text-[#DD524C]">{title}</h1>

          {/* ERROR DESCRIPTION */}
          <p className="mt-3 text-base text-[#566478]">{message}</p>
        </div>

        {/* RECOVERY ACTION */}
        {showCreateBoardButton ? (
          <Link to="/" replace className={buttonStyle}>
            Create new board
          </Link>
        ) : (
          <button type="button" onClick={handleRetry} className={buttonStyle}>
            Try again
          </button>
        )}
      </div>
    </main>
  );
}

export default ErrorScreen;
