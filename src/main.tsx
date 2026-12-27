import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Dexie from "dexie";
import "@fontsource/lato/latin-400.css";
import "@fontsource/lato/latin-700.css";
import "./styles.css";
import { applyTheme, readTheme } from "./hooks";
import ErrorBoundary from "./components/ErrorBoundary";
import UpdatePrompt from "./components/UpdatePrompt";
import HistoryPage from "./pages/HistoryPage";
import NewGamePage from "./pages/NewGamePage";
import GamePage from "./pages/GamePage";
import ChartPage from "./pages/ChartPage";

applyTheme(readTheme());
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () =>
  applyTheme(readTheme()),
);

// Database of version 1, no longer read
Dexie.delete("KeepScoreDatabase").catch(() => {});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <Routes>
          <Route path="/" element={<HistoryPage />} />
          <Route path="/nouvelle" element={<NewGamePage />} />
          <Route path="/partie/:id" element={<GamePage />} />
          <Route path="/partie/:id/graphique" element={<ChartPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
      <UpdatePrompt />
    </ErrorBoundary>
  </StrictMode>,
);
