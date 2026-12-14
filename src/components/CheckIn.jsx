// CheckIn: the one-tap "Is it working right now?" card under the status box. It answers the
// low-participation risk: reporting takes one tap and asks for nothing about the person.
// "Working" saves a report with kind "working"; "Not working" saves kind "not-working". No text.
//
// The card can be in one of four states, kept in checkInState (the course's RSVP pattern):
//   "idle"    the two buttons, nothing sent yet
//   "saving"  the report is on its way; both buttons do nothing and the pressed one reads "Saving…"
//   "saved"   it worked; a thank-you message replaces the buttons and takes focus
//   "failed"  it did not work; an alert takes focus and the buttons are back, ready to try again
// Every state is shown in words on the page, never by colour alone.

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { saveReport } from "../data/saveReport.js";
import { KIND_LABELS } from "../data/status.js";

export default function CheckIn(props) {
  // fountain: the fountain on this page. search: the Browse filters, carried along to Report.
  // onReportSaved: App's handleReportSaved. onAnnounce: sets the live region's text.
  const { fountain, search, onReportSaved, onAnnounce } = props;

  const [checkInState, setCheckInState] = useState("idle");
  // Which button was pressed: "working" or "not-working". It decides the words that follow.
  const [pressedKind, setPressedKind] = useState(null);

  // Handles on the two messages that receive focus.
  const messageRef = useRef(null);
  const errorRef = useRef(null);

  async function handleCheckIn(kind) {
    // While saving, the buttons stay on the page (and keep focus) but a press does nothing.
    if (checkInState === "saving") {
      return;
    }
    setPressedKind(kind);
    setCheckInState("saving");
    // Say it out loud too: "Saving…" on the button alone is not read when it appears.
    onAnnounce("Saving your check-in…");
    try {
      const saved = await saveReport(fountain.id, kind, "");
      // App puts the new report first in its list; the status box above then shows it, "just now".
      onReportSaved(saved);
      setCheckInState("saved");
      onAnnounce("Check-in saved. " + fountain.name + " is marked " + KIND_LABELS[kind].toLowerCase() + ".");
    } catch (error) {
      // Nothing was added to the page: the status box still shows what it showed before.
      console.error("Could not save the check-in:", error);
      setCheckInState("failed");
      // The alert says what happened; empty the live region so "Saving…" does not stay on screen.
      onAnnounce("");
    }
  }

  // After a save or a failure: once the message is on the page, focus it so it is read and seen.
  // (After a save the buttons are gone, so focus has to be put somewhere on purpose.)
  useEffect(() => {
    if (checkInState === "saved") {
      messageRef.current?.focus();
    }
    if (checkInState === "failed") {
      errorRef.current?.focus();
    }
  }, [checkInState]);

  const isSaving = checkInState === "saving";

  return (
    <section className="check-in" aria-labelledby="check-in-heading">
      <h2 id="check-in-heading">Is it working right now?</h2>
      <p className="hint">One tap. No name or email requested.</p>

      {checkInState === "saved" ? (
        // The saved message stays until the visitor leaves the page.
        <div className="check-in-saved">
          <p className="check-in-message" ref={messageRef} tabIndex={-1}>
            Thanks. {fountain.name} is marked {KIND_LABELS[pressedKind].toLowerCase()}.
          </p>
          {pressedKind === "not-working" && (
            <Link className="check-in-link" to={"/fountains/" + fountain.id + "/report" + search}>
              Say what is wrong
            </Link>
          )}
        </div>
      ) : (
        <>
          {checkInState === "failed" && (
            <p className="check-in-error" role="alert" ref={errorRef} tabIndex={-1}>
              Could not save your check-in. Try again.
            </p>
          )}
          <div className="check-in-buttons">
            {/* aria-disabled, not disabled: a disabled button drops keyboard focus to the page while
                saving. handleCheckIn ignores presses until the save is done. */}
            <button
              type="button"
              className="secondary-button check-in-btn-working"
              aria-disabled={isSaving ? "true" : undefined}
              onClick={() => handleCheckIn("working")}
            >
              <span className="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                  <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                </svg>
              </span>
              {isSaving && pressedKind === "working" ? "Saving…" : "Working"}
            </button>
            <button
              type="button"
              className="secondary-button check-in-btn-broken"
              aria-disabled={isSaving ? "true" : undefined}
              onClick={() => handleCheckIn("not-working")}
            >
              <span className="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                  <circle cx="8" cy="8" r="6" />
                  <path d="m10 6-4 4M6 6l4 4" />
                </svg>
              </span>
              {isSaving && pressedKind === "not-working" ? "Saving…" : "Not working"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
