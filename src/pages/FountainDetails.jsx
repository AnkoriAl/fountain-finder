// Screen 2, Fountain details. Armaan's design, with Almog's route steps.
// Top to bottom: back link, heading, the fountain's name and place, StatusBox, CheckIn,
// "Where to find it", Directions, the "Report an issue" link, RecentReports.
// This page handles the two CP4 risks: stale status (StatusBox always says who reported and when,
// and the 48-hour rule) and low participation (the one-tap CheckIn).

import { useEffect, useRef } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import BrandHeader from "../components/BrandHeader.jsx";
import CheckIn from "../components/CheckIn.jsx";
import Directions from "../components/Directions.jsx";
import LoadMessage from "../components/LoadMessage.jsx";
import RecentReports from "../components/RecentReports.jsx";
import StatusBox from "../components/StatusBox.jsx";
import { getStatus } from "../data/status.js";
import NotFound from "./NotFound.jsx";

export default function FountainDetails(props) {
  const { fountains, reports, loadState, onRetry, onReportSaved, onAnnounce } = props;

  // useParams reads the :id part of the route. The name matches the Route path in App.
  const { id } = useParams();
  const fountain = fountains.find((f) => f.id === id);

  // The filters from Browse ride along in the search string, so "Back to results" can restore them.
  // Opened from a pasted link with no search string, it goes to "/" with the default filters.
  const { search } = useLocation();

  const headingRef = useRef(null);

  // Loaded, and no fountain has this id: the address is wrong. (Never say this while still loading.)
  const notFound = loadState !== "loading" && loadState !== "error" && !fountain;

  // The tab title names the fountain. When NotFound shows instead, it sets its own title, so leave it.
  useEffect(() => {
    if (notFound) {
      return;
    }
    document.title = fountain ? fountain.name + " · Fountain " + fountain.label + " · Columbia Compass" : "Fountain details · Columbia Compass";
  }, [fountain, notFound]);

  // After navigation (and again once the data has loaded): put keyboard focus on the heading,
  // so a keyboard or screen-reader user starts at the top of the new page.
  useEffect(() => {
    headingRef.current?.focus();
  }, [id, loadState]);

  if (notFound) {
    return <NotFound />;
  }

  // One clock reading for the whole page, so the status box and the list agree on every age.
  const now = new Date();

  return (
    <main id="main" className="page details-page" tabIndex={-1}>
      <Link className="back-link" to={"/" + search}>
        <span aria-hidden="true">←</span> Back to results
      </Link>
      <BrandHeader />
      <h1 ref={headingRef} tabIndex={-1}>Fountain details</h1>

      <LoadMessage loadState={loadState} loadingText="Loading fountain…" onRetry={onRetry} />

      {loadState === "loading" ? (
        <div className="skeleton" aria-busy="true" inert aria-hidden="true">
          <header className="fountain-hero">
            <div className="skeleton-stack">
              <div className="skeleton-bar is-lg" />
              <div className="skeleton-bar is-sm" />
            </div>
          </header>

          <section className="status-box">
            <div className="skeleton-stack">
              <div className="skeleton-bar is-title" />
              <div className="skeleton-bar is-md" />
              <div className="skeleton-bar is-sm" />
            </div>
          </section>

          <section className="check-in">
            <div className="skeleton-stack">
              <div className="skeleton-bar is-title" />
              <div className="skeleton-bar is-sm" />
            </div>
            <div className="check-in-buttons">
              <div className="skeleton-block is-btn" />
              <div className="skeleton-block is-btn" />
            </div>
          </section>

          <section className="details-where">
            <div className="skeleton-stack">
              <div className="skeleton-bar is-sm" />
              <div className="skeleton-bar is-md" />
            </div>
          </section>

          <div className="directions">
            <div className="skeleton-block is-btn" />
          </div>
        </div>
      ) : (
        fountain && (
          <>
            <header className="fountain-hero">
              <p className="fountain-name">{fountain.name} · Fountain {fountain.label}</p>
              <p className="fountain-place">
                <span className="fountain-place-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                    <path d="M8 14s-4.5-4-4.5-7.25a4.5 4.5 0 1 1 9 0C12.5 10 8 14 8 14Z" />
                    <circle cx="8" cy="6.75" r="1.5" />
                  </svg>
                </span>
                {fountain.buildingName} · {fountain.floorLabel}
              </p>
            </header>

            {/* Status is worked out from the reports every time the page draws, so a new check-in
                (App puts it first in reports) shows here straight away. */}
            <StatusBox statusInfo={getStatus(fountain.id, reports, now)} now={now} />

            {/* key: a different fountain starts with a fresh card, never another fountain's "Thanks".
                (Keys must differ between siblings, hence the prefixes here and on Directions.) */}
            <CheckIn
              key={"check-in-" + fountain.id}
              fountain={fountain}
              search={search}
              onReportSaved={onReportSaved}
              onAnnounce={onAnnounce}
            />

            <section className="details-where" aria-labelledby="where-heading">
              <h2 id="where-heading">Where to find it</h2>
              <p>{fountain.whereToFind ? fountain.whereToFind : "Landmark details not available"}</p>
            </section>

            <Directions key={"directions-" + fountain.id} fountain={fountain} />

            <Link className="secondary-button details-report-link" to={"/fountains/" + fountain.id + "/report" + search}>
              Report an issue
            </Link>

            <RecentReports fountainId={fountain.id} reports={reports} now={now} />
          </>
        )
      )}
    </main>
  );
}
