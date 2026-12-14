// Screen 3, Report an issue. Shayna's design.
// The page frame (back link, heading, fountain box, page states, focus, title), the ReportForm,
// and after a save the "Report received" view, which replaces the form.
// It also guards leaving: after an edit, both ways back ask "Discard this report?" first.

import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import LoadMessage from "../components/LoadMessage.jsx";
import BrandHeader from "../components/BrandHeader.jsx";
import ReportForm, { DiscardPanel } from "../components/ReportForm.jsx";
import NotFound from "./NotFound.jsx";

// What "Report received" says, by kind. It names the kind only, never the typed details:
// the app is public, so free text from anonymous visitors is stored but never shown.
function receivedMessage(fountain, kind) {
  const name = fountain.name + " · Fountain " + fountain.label;
  if (kind === "other") {
    return "Thanks. Your note was saved for review. It does not change the fountain's status.";
  }
  if (kind === "low-flow") {
    return "Thanks. " + name + " now shows Working, with low flow, reported just now.";
  }
  // "no-water" and "cannot-reach"
  return "Thanks. " + name + " now shows Not working, reported just now.";
}

export default function ReportIssue(props) {
  const { fountains, loadState, onRetry, onReportSaved, onAnnounce } = props;

  const { id } = useParams();
  const fountain = fountains.find((f) => f.id === id);

  // The Browse filters ride along, so the way back still restores them.
  const { search } = useLocation();
  const detailsPath = "/fountains/" + id + search;
  const navigate = useNavigate();

  const headingRef = useRef(null);

  // The report that was just saved, or null. Once it is set, the "Report received" view shows.
  const [savedReport, setSavedReport] = useState(null);

  // Leaving the form. hasEdits turns true once a radio is chosen or any text is typed.
  // leaveFrom says which way back was pressed while there were edits: null | "top" | "bottom".
  // leaveLinkRef remembers that link, so "Keep editing" can put focus back on it.
  const [hasEdits, setHasEdits] = useState(false);
  const [leaveFrom, setLeaveFrom] = useState(null);
  const leaveLinkRef = useRef(null);

  // True while the report is on its way to Firestore ("Submitting…"). ReportForm says when.
  const [sending, setSending] = useState(false);

  // Loaded, and no fountain has this id. (Never say this while still loading.)
  const notFound = loadState !== "loading" && loadState !== "error" && !fountain;

  // When NotFound shows instead, it sets its own title, so leave it.
  // After a save the title says so too, matching the heading.
  useEffect(() => {
    if (!notFound) {
      document.title = savedReport ? "Report received · Columbia Compass" : "Report an issue · Columbia Compass";
    }
  }, [notFound, savedReport]);

  // After navigation, once the data has loaded, and when a report is received: focus the heading,
  // so a keyboard or screen-reader user starts at the top of what is new.
  useEffect(() => {
    headingRef.current?.focus();
  }, [id, loadState, savedReport]);

  if (notFound) {
    return <NotFound />;
  }

  // Both ways back ("‹ Fountain details" and "Back to details without sending") call this.
  // While sending: the links do nothing (they show as unavailable). Leaving would not stop the
  // save, so "Discard" would be untrue: the report would arrive anyway.
  // No edits yet, or the report was already sent: do nothing, so the link simply goes back.
  // Edits: stay on the page (preventDefault stops the Link) and ask first.
  // Only these two links are caught. The browser's own Back button is not: catching it would
  // need a navigation blocker from the router, which is more than this project needs.
  function handleLeave(e, from) {
    if (sending) {
      e.preventDefault();
      return;
    }
    if (!hasEdits || savedReport) {
      return;
    }
    e.preventDefault();
    leaveLinkRef.current = e.currentTarget;
    setLeaveFrom(from);
  }

  // "Keep editing": close the panel and put focus back on the link that opened it.
  function handleKeepEditing() {
    setLeaveFrom(null);
    leaveLinkRef.current?.focus();
  }

  // "Discard": go to the details page. Nothing is sent.
  function handleDiscard() {
    navigate(detailsPath);
  }

  // Called by ReportForm when sending starts (true) and when it fails (false).
  // Pressing "Submit report" answers "Discard this report?", so an open panel closes.
  // The live region says "Submitting…" out loud; on a failure it is emptied, since the
  // form's own alert says what happened. On success handleSaved says "Report received."
  function handleSendingChange(isSending) {
    setSending(isSending);
    if (isSending) {
      setLeaveFrom(null);
      onAnnounce("Submitting your report…");
    } else {
      onAnnounce("");
    }
  }

  // Called by ReportForm once Firestore has the report. App puts it at the front of its reports,
  // so every page works out the new status from it straight away.
  function handleSaved(report) {
    onReportSaved(report);
    onAnnounce("Report received.");
    setSending(false);
    setSavedReport(report);
  }

  return (
    <main id="main" className="page report-page" tabIndex={-1}>
      <Link
        className="back-link"
        to={detailsPath}
        onClick={(e) => handleLeave(e, "top")}
        aria-disabled={sending ? "true" : undefined}
      >
        <span aria-hidden="true">‹</span> Fountain details
      </Link>
      {leaveFrom === "top" && <DiscardPanel onKeepEditing={handleKeepEditing} onDiscard={handleDiscard} />}
      <BrandHeader />
      <h1 id="report-heading" ref={headingRef} tabIndex={-1}>
        {savedReport ? "Report received" : "Report an issue"}
      </h1>

      <LoadMessage loadState={loadState} loadingText="Loading fountain…" onRetry={onRetry} />

      {loadState === "loading" && (
        <div className="skeleton" aria-busy="true" inert aria-hidden="true">
          <div className="fountain-box">
            <div className="skeleton-stack">
              <div className="skeleton-bar is-title" />
              <div className="skeleton-bar is-sm" />
            </div>
          </div>

          <div className="report-form">
            <div className="skeleton-stack">
              <div className="skeleton-bar is-lg" />
              <div className="skeleton-bar is-sm" />
            </div>

            <div className="issue-tiles">
              <div className="skeleton-block is-tile" />
              <div className="skeleton-block is-tile" />
              <div className="skeleton-block is-tile" />
              <div className="skeleton-block is-tile" />
            </div>

            <div className="report-details-field">
              <div className="skeleton-bar is-sm" />
              <div className="skeleton-block is-textarea" />
            </div>

            <div className="report-send-area">
              <div className="skeleton-bar is-xs" />
              <div className="skeleton-bar is-title" />
              <div className="skeleton-block is-btn" />
            </div>
          </div>
        </div>
      )}

      {loadState !== "loading" && fountain && (
        <>
          <div className="fountain-box">
            <p className="fountain-box-name">{fountain.name} · Fountain {fountain.label}</p>
            <p className="fountain-box-place">{fountain.buildingName} · {fountain.floorLabel}</p>
          </div>

          {savedReport ? (
            <div className="report-received">
              <span className="report-received-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <p>{receivedMessage(fountain, savedReport.kind)}</p>
              <div className="report-received-actions">
                <Link className="primary-button" to={detailsPath}>Back to fountain</Link>
                <Link className="secondary-button" to={"/" + search}>Find another fountain</Link>
              </div>
            </div>
          ) : (
            <ReportForm
              fountain={fountain}
              backTo={detailsPath}
              onSaved={handleSaved}
              onSendingChange={handleSendingChange}
              onEdit={() => setHasEdits(true)}
              onLeave={handleLeave}
              askingToLeave={leaveFrom === "bottom"}
              onKeepEditing={handleKeepEditing}
              onDiscard={handleDiscard}
            />
          )}
        </>
      )}
    </main>
  );
}
