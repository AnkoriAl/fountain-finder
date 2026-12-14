// How a fountain's status is worked out from its reports. Pure functions: no React, no Firebase,
// so each one can be read out loud and checked on its own.
//
// The rule, in one breath: take the fountain's newest report (leaving out "Other"), and if it is
// less than 48 hours old, it decides the status. Otherwise the status is "No recent report".

// A report older than this no longer counts as fact. One number, so the team can change it.
export const STALE_HOURS = 48;

// The words for each kind of report, everywhere in the app.
export const KIND_LABELS = {
  working: "Working",
  "not-working": "Not working",
  "no-water": "No water",
  "cannot-reach": "Cannot reach it",
  "low-flow": "Low flow",
  other: "Other",
};

// The words for each of the three statuses: the pill on the cards, and the heading in the
// status box on Fountain details. The words carry the meaning; colour and shape are extra.
export const STATUS_WORDS = {
  working: { pill: "Working", heading: "Reported working" },
  "not-working": { pill: "Not working", heading: "Reported not working" },
  unconfirmed: { pill: "No recent report", heading: "No recent report" },
};

const HOUR = 60 * 60 * 1000;

// Time of a report in milliseconds. A report without a time counts as the oldest.
function timeOf(report) {
  return report.createdAt ? report.createdAt.getTime() : 0;
}

// Newest first. Returns a new array; the one passed in is never changed.
function newestFirst(reports) {
  return [...reports].sort((a, b) => timeOf(b) - timeOf(a));
}

// Returns { status, latest, lowFlow }.
//   status:  "working" | "not-working" | "unconfirmed"
//   latest:  the report that decided it (or the old report, when it is too old), or null
//   lowFlow: true when the deciding report is "Low flow" (still Working, with the words "low flow")
export function getStatus(fountainId, reports, now = new Date()) {
  // 1. This fountain's reports, without "Other": an "Other" note needs review, so it never changes status.
  const counted = reports.filter((report) => report.fountainId === fountainId && report.kind !== "other");
  const latest = newestFirst(counted)[0];

  // 2. Nobody has reported on it.
  if (!latest) {
    return { status: "unconfirmed", latest: null, lowFlow: false };
  }

  // 3. The newest report is too old (or has no time): show it, but do not treat it as fact.
  if (!latest.createdAt || now.getTime() - latest.createdAt.getTime() > STALE_HOURS * HOUR) {
    return { status: "unconfirmed", latest, lowFlow: false };
  }

  // 4. Latest report wins. Low flow still gives water, so it counts as Working.
  if (latest.kind === "working" || latest.kind === "low-flow") {
    return { status: "working", latest, lowFlow: latest.kind === "low-flow" };
  }
  return { status: "not-working", latest, lowFlow: false };
}

// The fountain's newest reports, "Other" included, for the "Recent reports" list. Three by default.
export function getRecentReports(fountainId, reports, count = 3) {
  const mine = reports.filter((report) => report.fountainId === fountainId);
  return newestFirst(mine).slice(0, count);
}

// How long ago a report was made, in words: "just now", "5 min ago", "2 hours ago", "1 day ago",
// or the date ("Dec 9") once it is older than 48 hours.
export function formatAge(date, now = new Date()) {
  if (!date) {
    return "Report time unavailable";
  }
  const ms = now.getTime() - date.getTime();
  // Under a minute, or a time slightly ahead of this device's clock.
  if (ms < 60 * 1000) {
    return "just now";
  }
  if (ms < HOUR) {
    return Math.floor(ms / (60 * 1000)) + " min ago";
  }
  if (ms < 24 * HOUR) {
    const hours = Math.floor(ms / HOUR);
    return hours === 1 ? "1 hour ago" : hours + " hours ago";
  }
  if (ms < 48 * HOUR) {
    return "1 day ago";
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
