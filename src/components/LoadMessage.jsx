// The shared loading and load-error block, used by all three pages (the course's Part 11 pattern).
// It shows nothing once the data is ready, so a page can always render it.

export default function LoadMessage(props) {
  // loadState: "loading" | "ready" | "empty" | "error". loadingText: e.g. "Loading fountains…".
  // onRetry: App's load(), called again by "Try again".
  const { loadState, loadingText, onRetry } = props;

  if (loadState === "loading") {
    return <p className="load-state" role="status">{loadingText}</p>;
  }

  if (loadState === "error") {
    return (
      <div className="load-error" role="alert">
        <p>We couldn't load the fountains. Check your connection and try again.</p>
        <button type="button" className="secondary-button" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  return null;
}
