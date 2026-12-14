// App owns the data (fountains, reports), the load state and the live-region text, and passes
// them down to the pages as props, as in the course app. Routes picks a page from the address:
//   /                       Browse fountains
//   /fountains/:id          Fountain details
//   /fountains/:id/report   Report an issue
//   anything else           Not found

import { useEffect, useRef, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import BrowseFountains from "./pages/BrowseFountains.jsx";
import FountainDetails from "./pages/FountainDetails.jsx";
import ReportIssue from "./pages/ReportIssue.jsx";
import NotFound from "./pages/NotFound.jsx";
import { loadFountains } from "./data/loadFountains.js";
import { SIMULATE } from "./data/simulate.js";

export default function App() {
  // The data starts empty and arrives from loadFountains(). loadState says where we are:
  // "loading" | "ready" | "empty" | "error"
  const [fountains, setFountains] = useState([]);
  const [reports, setReports] = useState([]);
  const [loadState, setLoadState] = useState("loading");

  // The text in the live region below. A screen reader reads it out when it changes.
  const [announcement, setAnnouncement] = useState("");
  // The timer that puts the next message in the live region (see announce below).
  const announceTimer = useRef(null);

  // The page the visitor is on, e.g. "/fountains/lerner-a" (the search string is left out).
  const { pathname } = useLocation();

  // Ask for the fountains and reports. Called once when the page first draws, and again on Try again.
  async function load() {
    setLoadState("loading");
    try {
      const data = await loadFountains();
      setFountains(data.fountains);
      setReports(data.reports);
      setLoadState(data.fountains.length === 0 ? "empty" : "ready");
    } catch (error) {
      console.error("Could not load the fountains:", error);
      setLoadState("error");
    }
  }

  // useEffect runs its function after the render. The empty [] means: only after the first one.
  // Loading data is a side effect; it does not belong inside the render itself.
  useEffect(() => {
    load();
  }, []);

  // Called by a page after a report was saved to Firestore. Copy, then set: a new array with the
  // new report at the front. Every page works out status from reports, so they all update at once.
  // The function form (current => ...) uses the newest reports, even if another save just landed.
  function handleReportSaved(newReport) {
    setReports((current) => [newReport, ...current]);
  }

  // Pages call this to say what just happened, in words. The live region reads it out.
  // Why empty it first and wait a moment: a screen reader only speaks when the text changes, so
  // the same words twice in a row ("Report received." for two reports) would be read only once.
  // Emptying the region, then setting the words 100ms later, makes every message a change.
  function announce(message) {
    clearTimeout(announceTimer.current);
    setAnnouncement("");
    if (message !== "") {
      announceTimer.current = setTimeout(() => setAnnouncement(message), 100);
    }
  }

  // A message belongs to the page where it was said. When the visitor goes to another page,
  // empty the live region (and drop a message still waiting), so old words do not stay on screen.
  useEffect(() => {
    clearTimeout(announceTimer.current);
    setAnnouncement("");
  }, [pathname]);

  // The same six props go to every page.
  const pageProps = {
    fountains,
    reports,
    loadState,
    onRetry: load,
    onReportSaved: handleReportSaved,
    onAnnounce: announce,
  };

  return (
    <>
      {/* Every page's <main id="main"> has tabIndex={-1}, so following this link moves keyboard
          focus into it (not only the scroll position). */}
      <a className="skip-link" href="#main">Skip to main content</a>

      <div className="app-column">
        {/* Test mode banner, so nobody mistakes a simulated failure for a real one. */}
        {SIMULATE !== "" && (
          <p className="test-banner">
            Test mode: simulating "{SIMULATE}". Remove ?simulate from the address and reload to turn it off.
          </p>
        )}

        {/* The live region. role="status" means: announce changes here, without interrupting. */}
        <p className="status-announcement" role="status" aria-live="polite">
          {announcement}
        </p>

        <Routes>
          <Route path="/" element={<BrowseFountains {...pageProps} />} />
          <Route path="/fountains/:id" element={<FountainDetails {...pageProps} />} />
          <Route path="/fountains/:id/report" element={<ReportIssue {...pageProps} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </>
  );
}
