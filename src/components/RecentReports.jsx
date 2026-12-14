// RecentReports: the fountain's last three reports, newest first, "Other" included.
// Reports are not averaged: when two disagree, the student sees both here and can judge.
//
// Why the free-text details are never shown: anyone can type them, without signing in, and the
// app is public. Showing them would publish whatever a stranger wrote. Only the kind, the source
// and the age appear, e.g. "Working · Reported by a student · 2 hours ago".

import { formatAge, getRecentReports, KIND_LABELS } from "../data/status.js";

export default function RecentReports(props) {
  // fountainId: whose reports to list. reports: every report App has. now: the time the page was drawn.
  const { fountainId, reports, now } = props;
  const recent = getRecentReports(fountainId, reports, 3);

  return (
    <section className="recent-reports" aria-labelledby="recent-reports-heading">
      <h2 id="recent-reports-heading">Recent reports</h2>
      {recent.length === 0 ? (
        <p className="recent-reports-empty">No reports yet.</p>
      ) : (
        <ul className="recent-reports-list">
          {recent.map((report) => (
            <li key={report.id}>
              <span className={"recent-dot is-" + report.kind} aria-hidden="true" />
              {KIND_LABELS[report.kind]} · Reported by a student · {formatAge(report.createdAt, now)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
