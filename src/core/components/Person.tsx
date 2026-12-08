import { PEOPLE, PERSON_LABEL, type Person } from '@/core/lib/person';

const DOT: Record<Person, string> = { me: 'bg-me', partner: 'bg-partner' };

/** Punto de color de una persona + su nombre (visible, o solo para lectores de pantalla). */
export function PersonDot({ person, showName = true, className = '' }: { person: Person; showName?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className={`size-2 shrink-0 rounded-full ${DOT[person]}`} aria-hidden="true" />
      {showName ? <span>{PERSON_LABEL[person]}</span> : <span className="sr-only">{PERSON_LABEL[person]}</span>}
    </span>
  );
}

/** Elegir persona (o "Los dos" si `allowBoth`). Control segmentado como los de los formularios. */
export function PersonPicker<T extends Person | 'both'>({
  label,
  value,
  onChange,
  allowBoth,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  allowBoth?: boolean;
}) {
  const options = (allowBoth ? [...PEOPLE, 'both'] : PEOPLE) as T[];
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium tracking-wide text-muted uppercase">{label}</span>
      <div className="flex gap-1 rounded-xl bg-bg p-1" role="radiogroup" aria-label={label}>
        {options.map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={value === p}
            onClick={() => onChange(p)}
            className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold ${
              value === p ? 'bg-surface text-text' : 'text-muted'
            }`}
          >
            {p === 'both' ? 'Los dos' : <PersonDot person={p as Person} />}
          </button>
        ))}
      </div>
    </div>
  );
}
