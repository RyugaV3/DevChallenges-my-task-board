import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { Provider } from "react-redux";
import { store } from "./app/store.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);


// Provider is the React Redux component that makes your store available to the components inside it.
// Provider uses React Context to pass the store prop from App to BoardPage and then to its children
// Provider gives a component access. dispatch is how the component actually asks the store to update
