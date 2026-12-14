// Directions: the "Get directions" button and the route steps it shows or hides right below it.
// Almog's Get directions screen stays in Figma; its starting point and steps appear here instead.
// The steps arrive with the fountain, so opening them needs no extra read and saves nothing.

import { useState } from "react";

export default function Directions(props) {
  // fountain: the fountain on this page (routeStart, routeNote, routeSteps, routeVerified).
  const { fountain } = props;

  // Closed at first. Focus stays on the button when it opens or closes.
  const [open, setOpen] = useState(false);
  const steps = fountain.routeSteps ?? [];

  // aria-expanded tells a screen reader whether the steps are showing; aria-controls says where
  // they are. The panel is always on the page, so aria-controls always points at something;
  // the hidden attribute hides it, from the screen and from screen readers, while closed.
  return (
    <div className="directions">
      <button
        type="button"
        className="primary-button"
        aria-expanded={open}
        aria-controls="directions-panel"
        onClick={() => setOpen(!open)}
      >
        <span className="btn-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <circle cx="4" cy="12" r="2" />
            <circle cx="12" cy="4" r="2" />
            <path d="M5.8 11.2 10.2 4.8" />
          </svg>
        </span>
        Get directions
        <svg className="directions-chevron" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>

      <div className="directions-panel" id="directions-panel" hidden={!open}>
        {steps.length === 0 ? (
          <p>Directions unavailable</p>
        ) : (
          <>
            {/* The route has one fixed start. Choosing a different start stays in Figma. */}
            <div className="directions-start">
              <p className="directions-start-title">Starting point: {fountain.routeStart}</p>
              {fountain.routeNote && <p className="directions-start-note">{fountain.routeNote}</p>}
            </div>
            <ol className="directions-steps">
              {steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
            {/* Nobody has walked these routes yet, so the page says so. */}
            <p className="directions-source">
              Route from team prototype{fountain.routeVerified ? "" : " · not yet verified"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
