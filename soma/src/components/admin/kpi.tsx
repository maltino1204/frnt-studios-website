import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

/** Delta pill (success / danger soft, same recipe as the kit StatTile), "±0 %" neutral. */
export function DeltaPill({ value, className }: { value: number; className?: string }) {
  const flat = Math.abs(value) < 0.05;
  const up = value > 0;
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-0.5 rounded-full pr-1.5 pl-1 type-caption font-[560] whitespace-nowrap num",
        flat ? "bg-surface-sunken text-ink-muted" : up ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
        className,
      )}
    >
      <Icon icon={flat ? Minus : up ? ArrowUpRight : ArrowDownRight} size={14} />
      {flat ? "±" : up ? "+" : "−"}
      {Math.abs(value).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %
    </span>
  );
}

export type MetricRow = { label: string; value: ReactNode; delta?: number | null; hint?: ReactNode };

/**
 * Secondary KPIs as one compact table (label · figure · change) next to the main chart, instead of a row of equal
 * cards (unslop pass, client decision 2026-11-12). Figures and changes each sit in one right-aligned tabular
 * column; the comparison is named once in the header. A row without a base says so.
 */
export function MetricTable({ title, rows, deltaLabel = "ggü. Vorperiode", className }: { title: string; rows: MetricRow[]; deltaLabel?: string; className?: string }) {
  const id = `kpi-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className={cn("flex min-w-0 flex-col overflow-hidden rounded-card bg-surface-raised shadow-raised", className)}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 py-2 sm:px-5">
        <h2 id={id} className="min-w-0 truncate type-heading-s">
          {title}
        </h2>
        <span className="shrink-0 type-caption text-ink-muted">{deltaLabel}</span>
      </div>
      <div className="flex-1">
        <table className="h-full w-full type-body-s">
          <caption className="sr-only">
            {title}, Änderung {deltaLabel}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sr-only">
                Kennzahl
              </th>
              <th scope="col" className="sr-only">
                Wert
              </th>
              <th scope="col" className="sr-only">
                Änderung {deltaLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-line last:border-b-0">
                <th scope="row" className="py-2.5 pr-2 pl-4 text-left font-normal text-ink-muted sm:pl-5">
                  {r.label}
                </th>
                <td className="px-2 py-2.5 text-right type-label whitespace-nowrap text-ink num">{r.value}</td>
                <td className="py-2.5 pr-4 pl-1 text-right whitespace-nowrap sm:pr-5">
                  {r.delta != null ? <DeltaPill value={r.delta} /> : <span className="type-caption text-ink-muted">{r.hint ?? "ohne Vergleichswert"}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
