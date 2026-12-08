"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  dark?: boolean;
}

export function Dropdown({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  dark = false,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const selectedIndex = Math.max(options.findIndex((option) => option.value === value), 0);
  const selectedOption = options[selectedIndex];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleFocus = (event: FocusEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("focusin", handleFocus);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("focusin", handleFocus);
    };
  }, [isOpen]);

  const openMenu = (index = selectedIndex) => {
    setActiveIndex(index);
    setIsOpen(true);
  };

  const chooseOption = (option: DropdownOption) => {
    onChange(option.value);
    setIsOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      if (!isOpen) {
        openMenu(event.key === "ArrowDown" ? selectedIndex : (selectedIndex - 1 + options.length) % options.length);
        return;
      }
      setActiveIndex((index) => (index + direction + options.length) % options.length);
    } else if (event.key === "Home" && isOpen) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End" && isOpen) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    } else if ((event.key === "Enter" || event.key === " ") && isOpen) {
      event.preventDefault();
      chooseOption(options[activeIndex]);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const firstMatch = options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()));
      if (firstMatch >= 0) {
        event.preventDefault();
        openMenu(firstMatch);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium shadow-sm outline-none transition-all focus:ring-2 focus:ring-[#D2F844]/60 ${
          dark
            ? "border-slate-600 bg-[#122238] text-white hover:border-slate-400"
            : "border-slate-300 bg-white text-[#091420] hover:border-slate-400"
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#091420] transition-transform ${dark ? "text-[#D2F844]" : ""} ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-[70] max-h-72 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_18px_45px_rgba(9,20,32,0.2)] ring-1 ring-black/5"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <button
                key={option.value}
                id={`${listboxId}-option-${index}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => chooseOption(option)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition-colors ${
                  isActive ? "bg-slate-100" : "bg-white"
                } ${isSelected ? "font-bold text-[#091420]" : "font-medium text-slate-700"} hover:bg-slate-100`}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="h-4 w-4 shrink-0 text-[#091420]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
