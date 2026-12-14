// The floor buttons on Browse: "All floors", then one chip per floor that has a fountain in the
// chosen building. The floors come from the data, so moving a fountain changes the chips.

export default function FloorChips(props) {
  // floors: the floor numbers to show, e.g. [1, 2]. selected: "all", "1" or "2".
  // allFloorsRef: a handle on the "All floors" button, so the page can move focus to it.
  const { floors, selected, onSelect, allFloorsRef } = props;

  return (
    <div className="floor-chips" role="group" aria-label="Floor">
      <button type="button" ref={allFloorsRef} aria-pressed={selected === "all"} onClick={() => onSelect("all")}>
        All floors
      </button>
      {floors.map((floor) => (
        <button
          type="button"
          key={floor}
          aria-pressed={selected === String(floor)}
          onClick={() => onSelect(String(floor))}
        >
          Floor {floor}
        </button>
      ))}
    </div>
  );
}
