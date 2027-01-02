import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "leaflet/dist/leaflet.css";
import "./styles/tokens.css";
import "./styles/globals.css";
import "./styles/animations.css";

const queryClient = new QueryClient();

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  const reloadKey = "drivers-hub-stale-assets-reloaded";
  try {
    if (sessionStorage.getItem(reloadKey) !== "1") {
      sessionStorage.setItem(reloadKey, "1");
      window.location.reload();
      return;
    }
    sessionStorage.removeItem(reloadKey);
  } catch {
    window.location.reload();
  }
});


ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
