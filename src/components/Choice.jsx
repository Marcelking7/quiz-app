// Une proposition de réponse.
// Elle ne garde AUCUN état : elle reçoit tout par props.
export default function Choice({ letter, label, selected, onSelect }) {
  // F04 : le choix sélectionné est mis en évidence
  const style = selected
    ? "bg-brand/15 ring-2 ring-brand"
    : "bg-raised/50 hover:bg-raised";

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full cursor-pointer items-center gap-4 rounded-xl px-5 py-4 text-left font-medium transition ${style}`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-md font-mono text-sm ${
          selected ? "bg-brand text-canvas" : "bg-raised"
        }`}
      >
        {letter}
      </span>
      <span className="min-w-0">{label}</span>
    </button>
  );
}
