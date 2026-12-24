import React, { ReactNode } from "react";

/**
 * Shared frame for the interactive examples embedded in the docs:
 * a header bar, an optional controls strip, and the graph viewport.
 */
export function DemoShell({
  title,
  controls,
  children,
  height = 380,
}: {
  title: string;
  controls?: ReactNode;
  children: ReactNode;
  height?: number;
}) {
  return (
    <figure className="mx-0 my-8 overflow-hidden rounded-lg border border-solid border-line bg-surface">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-0 border-b border-solid border-line px-4 py-3">
        <code className="!bg-transparent !p-0 font-mono text-[0.8125rem] text-ink">{title}</code>
        <span className="text-[0.8125rem] text-muted">Drag a node. Ctrl or ⌘ + scroll to zoom.</span>
      </figcaption>
      {controls && (
        <div className="flex flex-wrap items-end gap-x-10 gap-y-4 border-0 border-b border-solid border-line px-4 py-4">
          {controls}
        </div>
      )}
      <div className="flex w-full" style={{ height }}>
        {children}
      </div>
    </figure>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex min-w-[200px] flex-1 flex-col">
      <span className="flex items-baseline justify-between text-sm font-medium text-ink">
        {label}
        <span className="font-mono text-[0.8125rem] tabular-nums text-muted">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="dgr-range"
      />
    </label>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 cursor-pointer accent-[var(--dgr-accent)]"
      />
      {label}
    </label>
  );
}

export function DemoButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-md border border-solid border-line-strong bg-surface px-3 py-2 font-mono text-[0.8125rem] text-ink hover:border-ink"
    >
      {children}
    </button>
  );
}
