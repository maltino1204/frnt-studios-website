import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/** Stat tiles: floating level-1 cards, 2×2 on mobile, 4 across from lg. */
export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4", className)}>{children}</div>;
}

/**
 * KPI tile: a stat card is its label, the figure and its change with what it compares to (unslop pass, client
 * decision 2026-11-12: no sparklines, mini bars or icons in stat cards). The value is final on the first frame (no
 * count-up). Without a change, `hint` says what the figure covers. `deltaTone="neutral"` prints the change in
 * Espresso (arrow + sign) instead of the status colours, for business fluctuations that are not alarms (SOMA Pro).
 */
export function StatTile({
  label,
  value,
  delta,
  deltaLabel = "ggü. Vorwoche",
  hint,
  deltaTone = "status",
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  /** relative change in percent, e.g. 12 or -4 */
  delta?: number | null;
  deltaLabel?: string;
  hint?: ReactNode;
  /** "status": success/danger pill (default); "neutral": Espresso arrow + sign */
  deltaTone?: "status" | "neutral";
  className?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className={cn("relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-card bg-surface-raised p-4 shadow-raised sm:p-5 lg:p-6", className)}>
      <p className="min-w-0 truncate type-label-s text-ink-muted">{label}</p>
      <p className="type-stat text-ink">{value}</p>
      {delta !== undefined && delta !== null ? (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 type-caption">
          <span
            className={cn(
              "inline-flex h-5 items-center gap-0.5 rounded-full pr-1.5 pl-1 font-[560] num",
              deltaTone === "neutral" ? "bg-surface-sunken text-ink" : up ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
            )}
          >
            <Icon icon={up ? ArrowUpRight : ArrowDownRight} size={14} />
            {up ? "+" : "−"}
            {Math.abs(delta).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %
          </span>
          <span className="text-ink-muted">{deltaLabel}</span>
        </p>
      ) : hint ? (
        <p className="type-caption text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Dashboard table on a level-1 card. Header 40 px (label-s, umber-deep, sticky optional), rows 52 px (dense 40 px),
 * Oat hairlines, Linen row hover.
 */
export function Table({
  className,
  wrapperClassName,
  dense,
  stickyHeader,
  ...props
}: ComponentProps<"table"> & { dense?: boolean; wrapperClassName?: string; stickyHeader?: boolean }) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-card bg-surface-raised shadow-raised",
        // Sticky headers need the scroll container to own vertical scrolling too.
        stickyHeader &&
          "max-h-[70dvh] overflow-y-auto [&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-10 [&_thead_th]:bg-surface-raised",
        wrapperClassName,
      )}
    >
      <table
        data-dense={dense ? "" : undefined}
        className={cn(
          "w-full border-collapse text-left type-body-s",
          "[&_th]:h-10 [&_th]:border-b [&_th]:border-line [&_th]:bg-surface/60 [&_th]:px-4 [&_th]:type-label-s [&_th]:whitespace-nowrap [&_th]:text-ink-muted",
          "[&_td]:border-b [&_td]:border-line [&_td]:px-4 [&_tr:last-child_td]:border-b-0",
          dense ? "[&_td]:h-10" : "[&_td]:h-[52px]",
          "[&_tbody_tr]:transition-colors [&_tbody_tr]:duration-fast [&_tbody_tr:hover]:bg-surface-tint",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function Num({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("num", className)}>{children}</span>;
}

/** "1–25 von 312" */
export function PaginationLabel({ from, to, total }: { from: number; to: number; total: number }) {
  return (
    <span className="type-caption text-ink-muted num">
      {total === 0 ? "0" : `${from.toLocaleString("de-DE")}–${to.toLocaleString("de-DE")}`} von {total.toLocaleString("de-DE")}
    </span>
  );
}
