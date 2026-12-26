import { useRouteError } from "react-router-dom";
import ErrorScreen from "./ErrorScreen";

function BoardRouteError({ isCreating = false }) {
  // Retrieve the error caught by React Router
  const error = useRouteError();

  // NETWORK ERROR - Backend unavailable
  if (error?.code === "NETWORK_ERROR") {
    return (
      <ErrorScreen
        title="Connection failed"
        message="Unable to connect to the server. Please try again later."
      />
    );
  }

  // 400 - Invalid board ID format
  if (!isCreating && error?.status === 400) {
    return (
      <ErrorScreen
        title="Invalid board link"
        message="The board link is invalid. Please check the URL."
        showCreateBoardButton={true}
      />
    );
  }

  // 404 - Board does not exist
  if (!isCreating && error?.status === 404) {
    return (
      <ErrorScreen
        title="Board not found"
        message="We couldn't find this board. Check your link or create a new board."
        showCreateBoardButton={true}
      />
    );
  }

  // 500 and above - Internal server errors
  if (error?.status >= 500) {
    return (
      <ErrorScreen
        title="Server error"
        message="Something went wrong on the server. Please try again later."
      />
    );
  }

  // FALLBACK - Unexpected errors
  return (
    <ErrorScreen
      title={isCreating ? "Unable to create board" : "Unable to load board"}
      message="Something went wrong. Please try again."
    />
  );
}

export default BoardRouteError;
