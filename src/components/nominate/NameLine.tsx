"use client";

import { useRef, useState } from "react";
import { exactPerson, findPeople, type Person } from "@/lib/people";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Colleagues to suggest while typing. Without any, this is a plain line to write on. */
  people?: readonly Person[];
  /** Tells people with the same name apart. */
  department?: string;
  onPick?: (person: Person) => void;
  /** HR's list is loaded, so a name that is not on it is worth a second look. */
  hasStaffList?: boolean;
};

const LETTERS_NEEDED = 2;
const MOST_SHOWN = 6;

/** The name is uncovered from the left, the way a pen writes it. The line under it stays. */
function sign(line: HTMLInputElement | null): void {
  if (!line || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const underline = "100% 6px";
  const mask = { maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)", maskPosition: "0 0, 0 100%", maskRepeat: "no-repeat" };
  line.animate(
    [{ ...mask, maskSize: `0% calc(100% - 6px), ${underline}` }, { ...mask, maskSize: `100% calc(100% - 6px), ${underline}` }],
    { duration: 650, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
  );
}

export function NameLine({ id, label, value, onChange, placeholder = "Full name", people = [], department, onPick, hasStaffList = false }: Props) {
  const line = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  const isSearching = people.length > 0 && value.trim().length >= LETTERS_NEEDED;
  const found = isSearching ? findPeople(people, value) : [];
  const shown = isOpen ? found.slice(0, MOST_SHOWN) : [];
  const isListed = exactPerson(people, value, department) !== undefined;

  const pick = (person: Person) => {
    onPick?.(person);
    setIsOpen(false);
    sign(line.current);
  };

  const move = (by: number) => {
    setIsOpen(true);
    setActive(isOpen ? (active + by + shown.length) % shown.length : 0);
  };

  const handleKey = (event: React.KeyboardEvent) => {
    const action = {
      ArrowDown: found.length ? () => move(1) : undefined,
      ArrowUp: found.length ? () => move(-1) : undefined,
      Enter: shown.length ? () => pick(shown[active]) : undefined,
      Escape: shown.length ? () => setIsOpen(false) : undefined,
    }[event.key];
    if (!action || event.nativeEvent.isComposing) return;
    event.preventDefault();
    action();
  };

  let hint = "";
  if (hasStaffList && isSearching && !found.length) hint = "Not on the staff list. Check the spelling, or leave it as you typed it.";
  else if (hasStaffList && isSearching && !isOpen && !isListed) hint = "Choose the right person from the list, so we know who you mean.";

  return (
    <div className="relative min-w-0">
      <label htmlFor={id} className="font-bold">{label}</label>
      <input
        ref={line}
        id={id}
        {...(people.length > 0 && {
          role: "combobox",
          "aria-autocomplete": "list",
          "aria-expanded": shown.length > 0,
          "aria-controls": shown.length ? `${id}-people` : undefined,
          "aria-activedescendant": shown.length ? `${id}-person-${active}` : undefined,
        })}
        aria-describedby={hint ? `${id}-hint` : undefined}
        maxLength={200}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setIsOpen(true);
          setActive(0);
        }}
        onClick={() => setIsOpen(!isListed)}
        onKeyDown={handleKey}
        onBlur={() => setIsOpen(false)}
        placeholder={placeholder}
        className="hand sign-here pt-1 text-[clamp(2rem,1.5rem+2vw,3.25rem)]"
      />
      {shown.length > 0 && (
        // Pressing a suggestion must not take the cursor out of the name first, which would close the list.
        <div onMouseDown={(event) => event.preventDefault()} className="absolute inset-x-0 top-full z-20 mt-2 border-2 border-ink bg-paper">
          <ul id={`${id}-people`} role="listbox" aria-label="Colleagues">
            {shown.map((person, index) => (
              <li
                key={`${person.name}, ${person.department}, ${index}`}
                id={`${id}-person-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseEnter={() => setActive(index)}
                onClick={() => pick(person)}
                className="group flex min-h-12 cursor-pointer flex-wrap items-center justify-between gap-x-4 px-3 py-2 aria-selected:inked"
              >
                <span className="font-bold">{person.name}</span>
                <span className="text-sm text-muted group-aria-selected:text-paper/80">{person.department}</span>
              </li>
            ))}
          </ul>
          {found.length > MOST_SHOWN && <p className="border-t border-line px-3 py-2 text-sm text-muted">{found.length - MOST_SHOWN} more. Keep typing to narrow it down.</p>}
        </div>
      )}
      <p role="status" className="sr-only">{isOpen && found.length > 0 && `${found.length} ${found.length === 1 ? "colleague" : "colleagues"} found`}</p>
      {hint && <p id={`${id}-hint`} className="mt-2 text-sm text-muted">{hint}</p>}
    </div>
  );
}
