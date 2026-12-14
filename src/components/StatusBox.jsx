// StatusBox: the shaded status region on Fountain details. Three lines, as in Armaan's design:
//   1. the condition, with its shape:  "● Reported working"
//   2. the source and age:             "Reported by a student · 2 hours ago"
//   3. a reminder:                     "Current condition may differ."
// It is a report, not a guarantee, so line 2 always says who reported it and when.

import { formatAge, KIND_LABELS, STALE_HOURS, STATUS_WORDS } from "../data/status.js";

export default function StatusBox(props) {
  // statusInfo: what getStatus() returned for this fountain. now: the time the page was drawn.
  const { statusInfo, now } = props;
  const { status, latest, lowFlow } = statusInfo;

  // Line 1. Low flow still gives water, so it is Working, with the words "low flow" added.
  const heading = STATUS_WORDS[status].heading + (lowFlow ? " · low flow" : "");

  // Lines 2 and 3 depend on the status and on whether anyone has reported at all.
  let source;
  let note = null;
  if (status === "unconfirmed" && !latest) {
    source = "No one has reported on this fountain yet.";
  } else if (status === "unconfirmed") {
    // The newest report is too old to count. Show it, but say why it is not treated as fact.
    source = "Last report: " + KIND_LABELS[latest.kind] + " · Reported by a student · " + formatAge(latest.createdAt, now);
    note = "Older than " + STALE_HOURS + " hours, so it is unconfirmed.";
  } else {
    // "No water · Reported by…": name the problem first, unless the kind is plain "Not working",
    // which would only repeat line 1.
    const kindFirst = status === "not-working" && latest.kind !== "not-working" ? KIND_LABELS[latest.kind] + " · " : "";
    source = kindFirst + "Reported by a student · " + formatAge(latest.createdAt, now);
    note = "Current condition may differ.";
  }

  // The class is-<status> picks the shape: filled dot, hollow ring or dash (shared styles).
  return (
    <section className={"status-box is-" + status} aria-labelledby="status-box-heading">
      <h2 className="status-box-heading" id="status-box-heading">
        <span className="status-shape" aria-hidden="true"></span>
        {heading}
      </h2>
      <p className="status-box-source">{source}</p>
      {note && <p className="status-box-note">{note}</p>}
    </section>
  );
}
