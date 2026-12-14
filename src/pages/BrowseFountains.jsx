// Screen 1, Browse fountains ("Find a fountain"). Gianna's design.
// The filters (building, floor, "Show working only") live in the address as search params,
// so they survive a trip to a fountain's details and back, and a reload.
//   building = "lerner" (default) or "butler"
//   floor    = "all" (default), "1" or "2"
//   working  = "1" when "Show working only" is on (absent when off)

import { useEffect, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import BuildingSwitch from "../components/BuildingSwitch.jsx";
import BrandHeader from "../components/BrandHeader.jsx";
import FloorChips from "../components/FloorChips.jsx";
import FountainCard from "../components/FountainCard.jsx";
import LoadMessage from "../components/LoadMessage.jsx";
import { getStatus } from "../data/status.js";

export default function BrowseFountains(props) {
  const { fountains, reports, loadState, onRetry } = props;

  // Read the filters from the address. Anything unknown falls back to the default.
  const [searchParams, setSearchParams] = useSearchParams();
  const building = searchParams.get("building") === "butler" ? "butler" : "lerner";
  const floorParam = searchParams.get("floor");
  const floor = floorParam === "1" || floorParam === "2" ? floorParam : "all";
  const workingOnly = searchParams.get("working") === "1";

  // The current search string ("?building=…" or ""), handed to each card's link.
  const { search } = useLocation();

  const headingRef = useRef(null);
  const workingSwitchRef = useRef(null);
  const allFloorsRef = useRef(null);

  useEffect(() => {
    document.title = "Find a fountain · Columbia Compass";
  }, []);

  // After arriving (and again once the data has loaded): put keyboard focus on the heading, so a
  // keyboard or screen-reader user starts at the top of the page. Filter changes do not move focus.
  useEffect(() => {
    headingRef.current?.focus();
  }, [loadState]);

  // Write the filters back to the address. replace: true swaps the current history entry instead
  // of adding one, so the browser's Back button is not filled with every filter step.
  function setFilters(nextBuilding, nextFloor, nextWorkingOnly) {
    const next = { building: nextBuilding, floor: nextFloor };
    if (nextWorkingOnly) {
      next.working = "1";
    }
    setSearchParams(next, { replace: true });
  }

  // Changing building sets the floor back to "All floors": the other building may not have that floor.
  function handleBuildingSelect(nextBuilding) {
    setFilters(nextBuilding, "all", workingOnly);
  }

  function handleFloorSelect(nextFloor) {
    setFilters(building, nextFloor, workingOnly);
  }

  function handleWorkingOnlyChange(event) {
    setFilters(building, floor, event.target.checked);
  }

  // The "Show all…" buttons below disappear once pressed, so focus moves to the control they changed.
  function handleShowAllFountains() {
    setFilters(building, floor, false);
    workingSwitchRef.current?.focus();
  }

  function handleShowAllFloors() {
    setFilters(building, "all", workingOnly);
    allFloorsRef.current?.focus();
  }

  // The chips: every floor that has a fountain in this building, lowest first.
  const inBuilding = fountains.filter((fountain) => fountain.building === building);
  const floors = [...new Set(inBuilding.map((fountain) => fountain.floor))].sort((a, b) => a - b);

  // The fountains on the chosen floor, each with its status worked out from the reports.
  const now = new Date();
  const onFloor = inBuilding
    .filter((fountain) => floor === "all" || String(fountain.floor) === floor)
    .map((fountain) => ({ fountain, statusInfo: getStatus(fountain.id, reports, now) }));

  // "Show working only" hides fountains reported not working. "No recent report" ones stay.
  const shown = onFloor
    .filter((item) => !workingOnly || item.statusInfo.status !== "not-working")
    .sort((a, b) => a.fountain.floor - b.fountain.floor || a.fountain.label.localeCompare(b.fountain.label));

  const countText = shown.length === 1 ? "1 fountain" : shown.length + " fountains";

  return (
    <main id="main" className="page browse-page" tabIndex={-1}>
      <BrandHeader />
      <h1 ref={headingRef} tabIndex={-1}>Find a fountain</h1>
      <p className="page-subtitle">Lerner Hall and Butler Library</p>

      <div className="filter-panel">
        <BuildingSwitch selected={building} onSelect={handleBuildingSelect} />
        <FloorChips floors={floors} selected={floor} onSelect={handleFloorSelect} allFloorsRef={allFloorsRef} />

        <div className="switch-row">
          <div className="switch-row-text">
            <label htmlFor="working-only">Show working only</label>
            <p id="working-only-hint" className="hint">Hide fountains reported broken</p>
          </div>
          {/* A real checkbox, drawn as a switch. role="switch" makes a screen reader say "on" / "off". */}
          <input
            type="checkbox"
            role="switch"
            id="working-only"
            className="switch"
            ref={workingSwitchRef}
            checked={workingOnly}
            onChange={handleWorkingOnlyChange}
            aria-describedby="working-only-hint"
          />
        </div>
      </div>

      <LoadMessage loadState={loadState} loadingText="Loading fountains…" onRetry={onRetry} />

      {loadState === "loading" && (
        <div className="skeleton" aria-busy="true" inert aria-hidden="true">
          <div className="count-row">
            <span className="skeleton-bar is-xs" />
            <span className="skeleton-bar is-xs" />
          </div>
          <ul className="fountain-list">
            {[0, 1].map((index) => (
              <li key={index} className="fountain-card">
                <div className="fountain-card-link">
                  <span className="skeleton-block is-icon" />
                  <div className="fountain-card-text skeleton-stack">
                    <span className="skeleton-bar is-title" />
                    <span className="skeleton-bar is-md" />
                    <span className="skeleton-bar is-sm" />
                    <div className="fountain-card-status">
                      <span className="skeleton-pill" />
                      <span className="skeleton-bar is-xs" />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {loadState === "empty" && (
        <div className="empty-state">
          <p>No fountains are listed yet.</p>
          <button type="button" className="secondary-button" onClick={onRetry}>Try again</button>
        </div>
      )}

      {loadState === "ready" && (
        <>
          <div className="count-row">
            {/* A status region, so a screen reader reads the new count after a filter change. */}
            <p role="status">{countText}</p>
            <p className="count-row-sort">Sorted by floor</p>
          </div>

          {onFloor.length === 0 && (
            <div className="empty-state">
              <p>No fountains are listed on this floor.</p>
              <button type="button" className="secondary-button" onClick={handleShowAllFloors}>Show all floors</button>
            </div>
          )}

          {onFloor.length > 0 && shown.length === 0 && (
            <div className="empty-state">
              <p>No fountains to show. Every fountain here was last reported not working.</p>
              <button type="button" className="secondary-button" onClick={handleShowAllFountains}>Show all fountains</button>
            </div>
          )}

          {shown.length > 0 && (
            <ul className="fountain-list">
              {shown.map((item) => (
                <FountainCard
                  key={item.fountain.id}
                  fountain={item.fountain}
                  statusInfo={item.statusInfo}
                  search={search}
                  now={now}
                />
              ))}
            </ul>
          )}
        </>
      )}

      <div className="footnotes">
        <p>
          <span className="footnote-icon" aria-hidden="true">i</span>
          Status comes from student reports and may be outdated.
        </p>
        <p>Sample data for a class project. Locations are not yet verified.</p>
      </div>
    </main>
  );
}
