/** Fila de chips para elegir una opción (categoría, estancia, suministro…). Se parte en varias líneas. */
export function ChipPicker<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">{label}</span>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={`h-9 rounded-full border px-3 text-sm font-medium ${
              value === o.id ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted active:bg-surface-2'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Filtro horizontal con scroll (p. ej. "Todas · Salón · Cocina"). */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-medium ${
            value === o.id ? 'bg-accent text-accent-ink' : 'bg-surface text-muted active:bg-surface-2'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
