"use client";

import { useState } from "react";
import { Star } from "lucide-react";

const labels = ["Poor", "Fair", "Good", "Great", "Superb"];

type PeekRatingProps = {
  value: number;
  onChange: (value: number) => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
};

export default function PeekRating({
  value,
  onChange,
  name = "rating",
  required = false,
  disabled = false,
}: PeekRatingProps) {
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? value;

  return (
    <div
      role="radiogroup"
      aria-label="Your rating"
      aria-disabled={disabled || undefined}
      className="inline-flex pt-2"
      onMouseLeave={() => setPreview(null)}
    >
      {labels.map((label, index) => {
        const rating = index + 1;
        const lit = rating <= shown;
        const active = preview === rating;

        return (
          <label
            key={label}
            className={`relative grid h-11 w-11 cursor-pointer touch-manipulation place-items-center ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
            onMouseEnter={() => !disabled && setPreview(rating)}
          >
            <input
              className="peer sr-only"
              type="radio"
              name={name}
              value={rating}
              checked={value === rating}
              required={required}
              disabled={disabled}
              aria-label={`${rating} of 5, ${label}`}
              onChange={() => onChange(rating)}
              onFocus={() => setPreview(rating)}
              onBlur={() => setPreview(null)}
            />
            {active && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-sm"
              >
                {label}
              </span>
            )}
            <Star
              aria-hidden="true"
              size={28}
              strokeWidth={1.6}
              className={`transition-[color,transform,filter] duration-300 ease-out motion-reduce:transition-none peer-focus-visible:rounded peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brand ${lit ? "fill-current text-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.7)] dark:text-[#ffdb4d] dark:drop-shadow-[0_0_6px_rgba(255,197,48,0.9)] dark:drop-shadow-[0_0_12px_rgba(255,174,0,0.5)]" : "fill-transparent text-muted-foreground"} ${active ? "-translate-y-1.5 scale-110" : ""} ${preview !== null && lit && !active ? "-translate-y-1" : ""}`}
            />
          </label>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {value ? `${value} out of 5, ${labels[value - 1]}` : "No rating selected"}
      </span>
    </div>
  );
}
