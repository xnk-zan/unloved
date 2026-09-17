"use client";

import { MAX_TAGS, TAG_GROUPS } from "@/lib/types";
import { tapFeedback } from "@/lib/haptics";

/**
 * A closed list rather than free text. Free tags turn into a long tail of
 * synonyms — "hp", "HP", "handphone" — that nobody ever searches for, and the
 * whole point of a tag here is to be a filter a buyer can land on.
 *
 * Groups are for scanning only: any item may carry any tag, because the five
 * categories do not line up with how people describe what they are selling.
 */
export default function TagPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const full = value.length >= MAX_TAGS;

  function toggle(tag: string) {
    tapFeedback();
    if (value.includes(tag)) onChange(value.filter((t) => t !== tag));
    else if (!full) onChange([...value, tag]);
  }

  return (
    <fieldset>
      <legend className="text-sm text-text-secondary mb-1">
        Tag <span className="text-text-secondary/70">(opsional, maks. {MAX_TAGS})</span>
      </legend>
      <p className="text-xs text-text-secondary mb-3">
        Bantu barangmu ketemu lewat filter. Dipilih {value.length} dari {MAX_TAGS}.
      </p>

      <div className="flex flex-col gap-3">
        {TAG_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-xs font-semibold text-text-secondary mb-1.5">{group.label}</p>
            <div className="flex flex-wrap gap-2">
              {group.tags.map((tag) => {
                const picked = value.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggle(tag)}
                    aria-pressed={picked}
                    // A full list still lets you deselect, so only the unpicked
                    // ones go dead — otherwise you cannot undo your fifth tap.
                    disabled={!picked && full}
                    className={`pressable min-h-[44px] px-3.5 rounded-btn text-sm font-medium border transition-colors disabled:opacity-40 ${
                      picked
                        ? "bg-secondary border-primary-dark text-text-primary"
                        : "bg-surface border-border text-text-secondary"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
