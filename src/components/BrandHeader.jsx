// Shared top brand header across pages.

export default function BrandHeader() {
  return (
    <div className="brand-bar">
      <p className="eyebrow">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14" focusable="false">
            <path d="M12 2.5c-.3 0-.6.2-.8.4C9.4 5.3 5.5 10.6 5.5 14.5a6.5 6.5 0 0 0 13 0c0-3.9-3.9-9.2-5.7-11.6-.2-.2-.5-.4-.8-.4Z" fill="currentColor" />
          </svg>
        </span>
        Columbia Compass
      </p>
      <p className="eyebrow-note">Prototype · sample data</p>
    </div>
  );
}
