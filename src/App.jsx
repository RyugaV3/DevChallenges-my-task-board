import { createBrowserRouter, RouterProvider } from "react-router-dom";
import BoardPage from "./pages/BoardPage";

// Configure application routes
const router = createBrowserRouter([
  {
    path: "/",
    element: <BoardPage />,
  },
  {
    path: "/board/:boardId",
    element: <BoardPage />,
  },
  {
    path: "*",
    element: <h1>Page not found</h1>,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
