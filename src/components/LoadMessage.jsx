// The shared loading announcement and load-error block, used by all three pages.
// Keeps a persistent polite live region outside any skeleton so screen readers hear when loading
// starts and finishes; each page renders its own geometry-matched skeleton while loading.

import { useEffect, useRef, useState } from "react";

export default function LoadMessage(props) {
  // loadState: "loading" | "ready" | "empty" | "error". loadingText: e.g. "Loading fountains…".
  // onRetry: App's load(), called again by "Try again".
  const { loadState, loadingText, onRetry } = props;
  const [announcement, setAnnouncement] = useState("");
  const toggleRef = useRef(false);

  useEffect(() => {
    if (loadState === "loading") {
      toggleRef.current = !toggleRef.current;
      setAnnouncement(toggleRef.current ? loadingText : loadingText + "\u00A0");
    } else {
      setAnnouncement("");
    }
  }, [loadState, loadingText]);

  return (
    <>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      {loadState === "error" && (
        <div className="load-error" role="alert">
          <p>We couldn't load the fountains. Check your connection and try again.</p>
          <button type="button" className="secondary-button" onClick={onRetry}>Try again</button>
        </div>
      )}
    </>
  );
}
