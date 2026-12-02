"use client";

import { useEffect, useState } from "react";
import type { PortalDataProvider } from "@/lib/providers/portalDataProvider";

interface Tab4OpsSlaProps {
  provider: PortalDataProvider;
  onModeUpdate: (mode: "static" | "live_local", reason?: string) => void;
}

interface SlaRow {
  policy_id: string;
  domain: string;
  priority: string;
  calendar_mode: string;
  timezone: string;
  slo_target_pct: number;
  target_hours: number;
  severity: string;
  burn_rate_threshold: number;
  observed_burn_rate: number;
  mttr_hours: number;
  mtbf_hours: number;
  cdc_lag_seconds: number;
}

export function Tab4OpsSla({ provider, onModeUpdate }: Tab4OpsSlaProps) {
  const [calendarFilter, setCalendarFilter] = useState<"ALL" | "24x7" | "MANAUS_BUSINESS">("ALL");
  const [rows, setRows] = useState<SlaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const where =
          calendarFilter === "24x7"
            ? " WHERE calendar_mode = '24x7'"
            : calendarFilter === "MANAUS_BUSINESS"
              ? " WHERE calendar_mode <> '24x7'"
              : "";
        const res = await provider.querySql(
          "ops_sla",
          `SELECT policy_id, domain, priority, calendar_mode, timezone, slo_target_pct, target_hours, severity, burn_rate_threshold, observed_burn_rate, mttr_hours, mtbf_hours, cdc_lag_seconds FROM ops_sla_burn_rate${where} ORDER BY policy_id LIMIT 50`
        );
        if (!active) return;
        onModeUpdate(res.actualMode, res.fallbackReason);
        setRows(
          res.rows.map((r) => ({
            policy_id: String(r.policy_id ?? ""),
            domain: String(r.domain ?? ""),
            priority: String(r.priority ?? ""),
            calendar_mode: String(r.calendar_mode ?? ""),
            timezone: String(r.timezone ?? "America/Manaus"),
            slo_target_pct: Number(r.slo_target_pct ?? 99),
            target_hours: Number(r.target_hours ?? 0),
            severity: String(r.severity ?? ""),
            burn_rate_threshold: Number(r.burn_rate_threshold ?? 0),
            observed_burn_rate: Number(r.observed_burn_rate ?? 0),
            mttr_hours: Number(r.mttr_hours ?? 0),
            mtbf_hours: Number(r.mtbf_hours ?? 0),
            cdc_lag_seconds: Number(r.cdc_lag_seconds ?? 0),
          }))
        );
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Erro ao consultar Torre SRE.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [provider, calendarFilter, onModeUpdate]);

  const avgMttr = rows.length ? (rows.reduce((acc, r) => acc + r.mttr_hours, 0) / rows.length).toFixed(2) : "0.00";
  const avgMtbf = rows.length ? (rows.reduce((acc, r) => acc + r.mtbf_hours, 0) / rows.length).toFixed(1) : "0.0";

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs text-text-secondary">SLO Alvo</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-accent-mint">99,0%</p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs text-text-secondary">MTTR Médio</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-text-primary">{avgMttr}h</p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs text-text-secondary">MTBF Médio</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-accent-violet">{avgMtbf}h</p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs text-text-secondary">Timezone Referência</p>
          <p className="mt-1 font-mono text-sm font-bold text-text-primary">America/Manaus</p>
        </div>
      </div>

      <div role="group" aria-label="Filtro de calendário SLA" className="flex flex-wrap gap-2">
        {(
          [
            { id: "ALL", label: "Todos os Calendários" },
            { id: "24x7", label: "Plantão 24x7" },
            { id: "MANAUS_BUSINESS", label: "Expediente America/Manaus" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={calendarFilter === item.id}
            onClick={() => setCalendarFilter(item.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              calendarFilter === item.id
                ? "border-2 border-accent-violet bg-cta-purple text-white"
                : "border border-[#8F7AA8] bg-void text-text-primary hover:bg-surface-elevated"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {loading && <p className="font-mono text-xs text-accent-mint">Carregando telemetria SRE &amp; Burn-Rate...</p>}

      <div className="overflow-x-auto rounded-xl border border-border-subtle">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Políticas de SLA 99,0%, Burn-Rate e CDC Lag (ops-sla-telemetry-lakehouse)</caption>
          <thead className="bg-void text-text-secondary">
            <tr>
              <th scope="col" className="px-3 py-2.5">Política</th>
              <th scope="col" className="px-3 py-2.5">Calendário</th>
              <th scope="col" className="px-3 py-2.5">Severidade</th>
              <th scope="col" className="px-3 py-2.5">Burn-Rate (Obs / Limite)</th>
              <th scope="col" className="px-3 py-2.5">CDC Lag</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle bg-surface">
            {rows.map((row) => (
              <tr key={row.policy_id}>
                <td className="px-3 py-2 font-mono text-accent-mint">{row.policy_id}</td>
                <td className="px-3 py-2 font-mono text-text-primary">{row.calendar_mode} ({row.timezone})</td>
                <td className="px-3 py-2 font-mono text-accent-violet">{row.severity}</td>
                <td className="px-3 py-2 font-mono tabular-nums text-text-primary">
                  {row.observed_burn_rate.toFixed(2)}x / {row.burn_rate_threshold.toFixed(1)}x
                </td>
                <td className="px-3 py-2 font-mono tabular-nums text-text-secondary">{row.cdc_lag_seconds}s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
