import { useEffect, useRef, useState } from "react";

export interface PersonSelectOption {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  secondaryText?: string | null;
}

interface PersonSelectProps {
  label: string;
  placeholder?: string;
  value: PersonSelectOption | null;
  options: PersonSelectOption[];
  loading?: boolean;
  disabled?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onChange: (person: PersonSelectOption | null) => void;
}

export default function PersonSelect({
  label,
  placeholder = "Search...",
  value,
  options,
  loading = false,
  disabled = false,
  search,
  onSearchChange,
  onChange,
}: PersonSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-2 block text-sm font-medium text-[var(--color-text)]">
        {label}
      </label>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-left text-sm disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          className={
            value
              ? "text-[var(--color-text)]"
              : "text-[var(--color-text-muted)]"
          }
        >
          {value
            ? `${value.firstName} ${value.lastName}`
            : placeholder}
        </span>
        <span className="text-xs text-[var(--color-text-muted)]">
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl">
          <div className="border-b border-[var(--color-border)] p-2">
            <input
              autoFocus
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search..."
              className="w-full rounded-lg border border-[var(--color-border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          <div className="max-h-60 overflow-y-auto p-1">
            {loading ? (
              <div className="px-3 py-4 text-center text-sm text-[var(--color-text-muted)]">
                Searching...
              </div>
            ) : options.length === 0 ? (
              <div className="px-3 py-4 text-center text-sm text-[var(--color-text-muted)]">
                No results found.
              </div>
            ) : (
              options.map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => {
                    onChange(person);
                    setOpen(false);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-left hover:bg-[var(--color-surface-muted)]"
                >
                  <div className="text-sm font-medium text-[var(--color-text)]">
                    {person.firstName} {person.lastName}
                  </div>
                  {person.email && (
                    <div className="text-xs text-[var(--color-text-muted)]">
                      {person.email}
                    </div>
                  )}
                  {person.secondaryText && (
                    <div className="text-xs text-[var(--color-text-muted)]">
                      {person.secondaryText}
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
