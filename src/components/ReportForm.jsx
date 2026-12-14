// ReportForm: the Report an issue form, Shayna's design. Built like the course's RsvpForm.
//
// The form can be in one of five states, kept in formState:
//   "editing"     the form is open, nothing sent yet
//   "invalid"     the visitor pressed Submit report and something needs fixing
//   "submitting"  the report is on its way to Firestore
//   "received"    it was saved (ReportIssue then swaps the form for the "Report received" view)
//   "failed"      it was not saved, and the visitor can try again with everything still filled in
// Every state is shown in words on the page, never by colour alone.
//
// This file also exports DiscardPanel, the "Discard this report?" panel that both ways back use.

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { KIND_LABELS } from "../data/status.js";
import { saveReport } from "../data/saveReport.js";

// The four issues, in the order of Shayna's tiles (two per row). The other two kinds,
// "working" and "not-working", come from the one-tap check-in on Fountain details.
const ISSUE_KINDS = ["no-water", "cannot-reach", "low-flow", "other"];

// The longest note the Firestore rules accept. maxLength on the textarea stops typing there.
const MAX_DETAILS = 300;

// Decorative 18x18 icon for each issue tile; the tile label carries the meaning.
function issueIcon(kind) {
  const shared = {
    viewBox: "0 0 24 24",
    width: 18,
    height: 18,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    focusable: "false",
  };
  if (kind === "no-water") {
    return (
      <svg {...shared}>
        <path d="M12 3c-2.5 3.4-5.5 7.4-5.5 11a5.5 5.5 0 0 0 11 0c0-3.6-3-7.6-5.5-11Z" />
        <line x1="4" y1="4" x2="20" y2="20" />
      </svg>
    );
  }
  if (kind === "cannot-reach") {
    return (
      <svg {...shared}>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    );
  }
  if (kind === "low-flow") {
    return (
      <svg {...shared}>
        <path d="M7 10h8a3 3 0 0 1 3 3v1" />
        <path d="M10 10V7h4" />
        <path d="M18 17.5a1.5 1.5 0 1 1-3 0c0-1 1.5-2.5 1.5-2.5s1.5 1.5 1.5 2.5Z" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-4.5 3.5V17H6.5A2.5 2.5 0 0 1 4 14.5v-8Z" />
      <circle cx="9" cy="10.5" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="12" cy="10.5" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="15" cy="10.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Returns an object of error messages, one per field with a problem. Empty object = all good.
function validate({ issue, details }) {
  const errors = {};
  if (issue === "") {
    errors.issue = "Choose an issue to continue.";
  }
  // "Other" says nothing on its own, so it needs words (the rules refuse it without them, too).
  // trim(): a note of only spaces counts as empty, because saveReport trims it before saving.
  if (issue === "other" && details.trim() === "") {
    errors.details = "Describe the issue before submitting.";
  }
  return errors;
}

export default function ReportForm(props) {
  // fountain: the fountain being reported. backTo: the address of its details page.
  // onSaved(report): called once Firestore has the report. onEdit(): called on every change.
  // onSendingChange(true / false): sending started / failed, so the page can switch its links off.
  // onLeave(event, "bottom"): "Back to details without sending" was pressed.
  // askingToLeave: show the discard panel under that link. onKeepEditing, onDiscard: its buttons.
  const { fountain, backTo, onSaved, onSendingChange, onEdit, onLeave, askingToLeave, onKeepEditing, onDiscard } = props;

  // What the visitor fills in. issue is "" until a tile is chosen; none is chosen at first.
  const [issue, setIssue] = useState("");
  const [details, setDetails] = useState("");

  const [formState, setFormState] = useState("editing");
  const [errors, setErrors] = useState({});

  // Handles on the two fields that can be invalid (the first radio stands for the whole group),
  // and on the failed message.
  const fieldRefs = { issue: useRef(null), details: useRef(null) };
  const summaryRef = useRef(null);
  const submitRef = useRef(null);

  // Changing a field clears that field's error, so a fixed problem does not stay on screen.
  // Submit still checks everything again. Copy, then set: a new errors object without the old key.
  function handleIssueChange(e) {
    const nextIssue = e.target.value;
    setIssue(nextIssue);
    setErrors((current) => {
      const next = { ...current };
      delete next.issue;
      // Details are only required for Other, so leaving Other drops that error too.
      if (nextIssue !== "other") {
        delete next.details;
      }
      return next;
    });
    onEdit();
  }

  function handleDetailsChange(e) {
    setDetails(e.target.value);
    setErrors((current) => {
      const next = { ...current };
      delete next.details;
      return next;
    });
    onEdit();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    // While submitting, the button stays focusable (see below) but a second press does nothing.
    if (formState === "submitting") {
      return;
    }

    const found = validate({ issue, details });
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormState("invalid");
      // After a validation failure: focus the first field with a problem, in page order.
      // Nothing typed or chosen is cleared.
      const firstInvalid = ["issue", "details"].find((field) => found[field]);
      fieldRefs[firstInvalid].current.focus();
      return;
    }

    // Enter on a radio or in the box also submits. Those fields are disabled while sending,
    // which would drop focus to the page, so first move focus to the button, which stays.
    submitRef.current.focus();
    setFormState("submitting");
    onSendingChange(true);
    try {
      const saved = await saveReport(fountain.id, issue, details);
      setFormState("received");
      onSaved(saved);
    } catch (error) {
      console.error("Could not send the report:", error);
      setFormState("failed");
      onSendingChange(false);
    }
  }

  // After a failure: once the message is on the page, focus it so it is read and seen.
  useEffect(() => {
    if (formState === "failed") {
      summaryRef.current?.focus();
    }
  }, [formState]);

  const isSubmitting = formState === "submitting";

  return (
    <form className="report-form" onSubmit={handleSubmit} aria-labelledby="report-heading" noValidate>
      {/* The four issues. A fieldset groups the radios; its legend is the question for all four. */}
      <fieldset className="issue-fieldset" aria-describedby={errors.issue ? "issue-hint issue-error" : "issue-hint"}>
        <legend className="issue-legend">What did you observe?</legend>
        <p className="hint" id="issue-hint">Choose one issue.</p>
        {errors.issue && <p className="form-error" id="issue-error">{errors.issue}</p>}

        {/* Real radios, so arrow keys move between them and Space chooses. Each label is drawn
            as a tile; the radio inside it is hidden on screen but still takes focus. */}
        <div className="issue-tiles">
          {ISSUE_KINDS.map((kind, index) => (
            <label key={kind} htmlFor={"issue-" + kind} className={issue === kind ? "issue-tile is-chosen" : "issue-tile"}>
              <input
                id={"issue-" + kind}
                ref={index === 0 ? fieldRefs.issue : undefined}
                className="sr-only"
                type="radio"
                name="issue"
                value={kind}
                checked={issue === kind}
                onChange={handleIssueChange}
                disabled={isSubmitting}
              />
              {/* A check mark on the chosen tile, a ring on the others. Decoration only:
                  the radio already tells a screen reader which one is chosen. */}
              <span className="issue-tile-top">
                <span className="issue-mark" aria-hidden="true">
                  {issue === kind && (
                    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                <span className="issue-icon" aria-hidden="true">{issueIcon(kind)}</span>
              </span>
              <span>{KIND_LABELS[kind]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="report-details-field">
        <label htmlFor="report-details">{issue === "other" ? "Details (required)" : "Details (optional)"}</label>
        {/* Shayna draws the counter inside the box, so the border is on this wrapper. */}
        <div className={errors.details ? "report-details-box is-invalid" : "report-details-box"}>
          <textarea
            id="report-details"
            ref={fieldRefs.details}
            rows={3}
            maxLength={MAX_DETAILS}
            placeholder="Describe what you noticed."
            value={details}
            onChange={handleDetailsChange}
            aria-invalid={errors.details ? "true" : undefined}
            aria-describedby={errors.details ? "report-details-count details-error" : "report-details-count"}
            disabled={isSubmitting}
          />
          <p className="report-details-count" id="report-details-count">
            {details.length} / {MAX_DETAILS} characters
          </p>
        </div>
        {errors.details && <p className="form-error" id="details-error">{errors.details}</p>}
      </div>

      {/* The grey area: what will be sent, then the button and the way back. */}
      <div className="report-send-area">
        <p className="report-summary-label">Your report</p>
        <div className="report-summary">
          <p className={issue === "" ? "report-summary-kind is-empty" : "report-summary-kind"}>
            {issue === "" ? "No issue chosen yet" : KIND_LABELS[issue]}
          </p>
          <p className="report-summary-place">
            <span>{fountain.name} · {fountain.floorLabel}</span>
            <span>Fountain {fountain.label} · {fountain.buildingName}</span>
          </p>
        </div>

        {formState === "failed" && (
          <p className="form-error report-failed" role="alert" ref={summaryRef} tabIndex={-1}>
            Could not send your report. Try again.
          </p>
        )}

        {/* aria-disabled, not disabled: a disabled button drops keyboard focus to the page while
            sending. handleSubmit ignores presses until the save is done. */}
        <button type="submit" ref={submitRef} className="primary-button" aria-disabled={isSubmitting ? "true" : undefined}>
          {isSubmitting ? "Submitting…" : formState === "failed" ? "Try again" : "Submit report"}
        </button>
        <p className="hint">No name or email requested.</p>

        {/* While sending, this link does nothing (see handleLeave in ReportIssue). aria-disabled
            says so to a screen reader; a link has no disabled attribute of its own. */}
        <Link
          className="report-leave-link"
          to={backTo}
          onClick={(e) => onLeave(e, "bottom")}
          aria-disabled={isSubmitting ? "true" : undefined}
        >
          Back to details without sending
        </Link>
        {askingToLeave && <DiscardPanel onKeepEditing={onKeepEditing} onDiscard={onDiscard} />}
      </div>
    </form>
  );
}

// "Discard this report?" An inline panel, not window.confirm and not a modal: the page stays as
// it is, and the panel opens right under the link that was pressed.
export function DiscardPanel(props) {
  const { onKeepEditing, onDiscard } = props;

  // When the panel appears, focus "Keep editing": the safe choice, and the one that loses nothing.
  const keepRef = useRef(null);
  useEffect(() => {
    keepRef.current?.focus();
  }, []);

  // Escape works like "Keep editing": the panel closes and focus goes back to the link.
  // (Focus is on one of the two buttons, so their key presses bubble up to this div.)
  function handleKeyDown(e) {
    if (e.key === "Escape") {
      onKeepEditing();
    }
  }

  return (
    <div className="discard-panel" role="group" aria-labelledby="discard-title" onKeyDown={handleKeyDown}>
      <p className="discard-title" id="discard-title">Discard this report?</p>
      <div className="discard-actions">
        <button type="button" className="primary-button" ref={keepRef} onClick={onKeepEditing}>
          Keep editing
        </button>
        <button type="button" className="secondary-button" onClick={onDiscard}>
          Discard
        </button>
      </div>
    </div>
  );
}
