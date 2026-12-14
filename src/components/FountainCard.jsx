// One fountain on the Browse list. The whole card is one link to the fountain's details,
// so it is one big tap target. The link carries the current filters (search) along, so
// "Back to results" on the next page can bring the same filters back.

import { Link } from "react-router-dom";
import StatusPill from "./StatusPill.jsx";
import { formatAge } from "../data/status.js";

export default function FountainCard(props) {
  // fountain: one fountain object. statusInfo: what getStatus() returned for it.
  // search: the current search string, e.g. "?building=lerner&floor=2" (or "").
  const { fountain, statusInfo, search, now } = props;
  const { status, latest } = statusInfo;

  // The words on the right of the pill: how old the deciding report is.
  let ageText = "No reports yet";
  if (latest && status === "unconfirmed") {
    ageText = "Last report " + formatAge(latest.createdAt, now);
  } else if (latest) {
    ageText = formatAge(latest.createdAt, now);
  }

  return (
    <li className="fountain-card">
      <Link className="fountain-card-link" data-status={status} to={"/fountains/" + fountain.id + search}>
        {/* A water drop, as in the Figma card. Decoration only. */}
        <span className="fountain-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" focusable="false">
            <path d="M12 2.5c-.3 0-.6.2-.8.4C9.4 5.3 5.5 10.6 5.5 14.5a6.5 6.5 0 0 0 13 0c0-3.9-3.9-9.2-5.7-11.6-.2-.2-.5-.4-.8-.4Z" fill="currentColor" />
          </svg>
        </span>
        <span className="fountain-card-text">
          <span className="fountain-card-title">{fountain.name} · Fountain {fountain.label}</span>
          <span className="fountain-card-place">{fountain.buildingName} · {fountain.floorLabel}</span>
          <span className="fountain-card-landmark">{fountain.landmark}</span>
          <span className="fountain-card-status">
            <StatusPill status={status} />
            <span className="fountain-card-age">{ageText}</span>
          </span>
        </span>
        <span className="fountain-card-chevron" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d="M7.5 4.5 13 10l-5.5 5.5" />
          </svg>
        </span>
      </Link>
    </li>
  );
}
