// Shown when the address does not match any page, or names a fountain that does not exist.

import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  const headingRef = useRef(null);

  useEffect(() => {
    document.title = "Page not found · Columbia Compass";
    // Focus the heading on arrival, as every page does.
    headingRef.current?.focus();
  }, []);

  return (
    <main id="main" className="page not-found-page" tabIndex={-1}>
      <p className="eyebrow">Columbia Compass</p>
      <p className="eyebrow-note">Prototype · sample data</p>
      <h1 ref={headingRef} tabIndex={-1}>We couldn't find that</h1>
      <p>The link may be out of date.</p>
      <Link to="/" className="secondary-button">Back to fountains</Link>
    </main>
  );
}
