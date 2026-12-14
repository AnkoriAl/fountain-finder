// The two building buttons at the top of Browse. The page tells it which building is chosen
// and gives it a function to call on a click (the course's ViewSwitch pattern).
// aria-pressed tells a screen reader which one is on; the white fill and bold text show it.

export default function BuildingSwitch(props) {
  // selected is "lerner" or "butler"
  const { selected, onSelect } = props;

  return (
    <div className="building-switch" role="group" aria-label="Building">
      <button type="button" aria-pressed={selected === "lerner"} onClick={() => onSelect("lerner")}>
        Lerner Hall
      </button>
      <button type="button" aria-pressed={selected === "butler"} onClick={() => onSelect("butler")}>
        Butler Library
      </button>
    </div>
  );
}
