// REPLACE: Redirects the user while replacing the current browser history entry

import { createBrowserRouter, RouterProvider, replace } from "react-router-dom";
import BoardPage from "./pages/BoardPage";

import LoadingScreen from "./components/LoadingScreen";
import ErrorScreen from "./components/ErrorScreen";
import BoardRouteError from "./components/BoardRouteError";

import { store } from "./app/store";
import { boardReceived } from "./features/board/boardSlice";
import { createBoard, getBoard } from "./services/boardService";

// Retrieve an existing board before rendering BoardPage
// Loader: React Router feature to retrieve data before rendering route component
// Ordinary JS function, outside of React component <App /> -> no access to <Provider store={store}>
async function boardLoader({ params, request }) {
  const { boardId } = params;

  const boardData = await getBoard(boardId);

  if (request.signal.aborted) {
    return null;
  }

  store.dispatch(boardReceived(boardData));

  return null;
}

// CREATE BOARD - Generate a new board and redirect to its unique URL
async function createBoardLoader() {
  const board = await createBoard();

  return replace(`/board/${board.id}`); // Prevent accidental creation of another board
}

// Configure application routes
const router = createBrowserRouter([
  {
    path: "/",
    loader: createBoardLoader,

    hydrateFallbackElement: <LoadingScreen message="Creating board..." />,

    errorElement: <BoardRouteError isCreating />, // Board creation errors
  },
  {
    path: "/board/:boardId",
    element: <BoardPage />,
    loader: boardLoader,

    hydrateFallbackElement: <LoadingScreen />,

    errorElement: <BoardRouteError />, // Board retrieval errors
  },
  {
    path: "*",
    element: (
      <ErrorScreen
        title="Page not found"
        message="The page you are looking for does not exist."
        showCreateBoardButton={true}
      />
    ),
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
