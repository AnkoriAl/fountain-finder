// The small status pill on each card: a shape, then the words.
// Working = filled dot, Not working = hollow ring, No recent report = dash.
// The shape is drawn in CSS and hidden from screen readers; the words carry the meaning.

import { STATUS_WORDS } from "../data/status.js";

export default function StatusPill(props) {
  // status is "working" | "not-working" | "unconfirmed"
  const { status } = props;

  return (
    <span className={"status-pill is-" + status}>
      <span className="status-shape" aria-hidden="true"></span>
      {STATUS_WORDS[status].pill}
    </span>
  );
}
