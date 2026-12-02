"use client";

import { useState } from "react";
import {
  brlToCents,
  calculatePaybackDecimal,
  formatCentsBrl,
  formatTenthsMonths,
} from "@/lib/calculators/paybackDecimal";
import type { SelectionSummary } from "@/lib/gtm/catalogShared";

interface PaybackSimulatorProps {
  summary: SelectionSummary;
}

export function PaybackSimulator({ summary }: PaybackSimulatorProps) {
  const [hoursPerMonth, setHoursPerMonth] = useState(120);
  const [hourlyRateBrl, setHourlyRateBrl] = useState(110);
  const [reworkRiskBrl, setReworkRiskBrl] = useState(4500);

  const hourlyRateCents = brlToCents(hourlyRateBrl);
  const reworkRiskCents = brlToCents(reworkRiskBrl);
  const result = calculatePaybackDecimal({
    hoursPerMonth,
    hourlyRateCents,
    reworkRiskCents,
    selectedCatalogWeightCents: summary.inactionWeightCents,
    investmentMinCents: summary.investmentMinCents,
    investmentMaxCents: summary.investmentMaxCents,
  });

  return (
    <section id="simulador" aria-labelledby="simulador-title" className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-6 md:p-8">
      <div>
        <h2 id="simulador-title" className="text-2xl font-bold text-text-primary">
          Simulador de Custo de Inação &amp; Payback (Aritmética Decimal Exata)
        </h2>
        <p className="mt-2 text-sm text-text-secondary">
          Cálculo determinístico em centavos inteiros (sem deriva de ponto flutuante) cruzando horas manuais, risco de retrabalho e peso operacional dos módulos ativos.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="block rounded-xl border border-[#8F7AA8] bg-void p-4">
          <span className="block text-sm font-semibold text-text-primary">Horas manuais / mês</span>
          <input
            type="number"
            min={0}
            max={5000}
            value={hoursPerMonth}
            onChange={(e) => setHoursPerMonth(Math.max(0, Number(e.target.value) || 0))}
            className="mt-2 w-full rounded-lg border border-[#8F7AA8] bg-surface px-3 py-2 font-mono text-base tabular-nums text-text-primary"
          />
        </label>

        <label className="block rounded-xl border border-[#8F7AA8] bg-void p-4">
          <span className="block text-sm font-semibold text-text-primary">Custo médio / hora (R$)</span>
          <input
            type="number"
            min={0}
            max={5000}
            value={hourlyRateBrl}
            onChange={(e) => setHourlyRateBrl(Math.max(0, Number(e.target.value) || 0))}
            className="mt-2 w-full rounded-lg border border-[#8F7AA8] bg-surface px-3 py-2 font-mono text-base tabular-nums text-text-primary"
          />
        </label>

        <label className="block rounded-xl border border-[#8F7AA8] bg-void p-4">
          <span className="block text-sm font-semibold text-text-primary">Risco mensal retrabalho / SLA (R$)</span>
          <input
            type="number"
            min={0}
            max={1000000}
            value={reworkRiskBrl}
            onChange={(e) => setReworkRiskBrl(Math.max(0, Number(e.target.value) || 0))}
            className="mt-2 w-full rounded-lg border border-[#8F7AA8] bg-surface px-3 py-2 font-mono text-base tabular-nums text-text-primary"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs font-semibold uppercase text-text-secondary">Custo Mensal de Inação</p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-accent-mint" data-testid="sim-monthly-inaction">
            {formatCentsBrl(result.monthlyTotalInactionCents)}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Manual ({formatCentsBrl(result.monthlyManualCostCents)}) + Risco + Peso Modular
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs font-semibold uppercase text-text-secondary">Projeção Anual (12 meses)</p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-text-primary" data-testid="sim-annual-inaction">
            {formatCentsBrl(result.annualInactionCents)}
          </p>
          <p className="mt-1 text-xs text-text-secondary">Base linear: Custo Mensal x 12</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs font-semibold uppercase text-text-secondary">Payback Paramétrico Estimado</p>
          <p className="mt-2 font-mono text-xl font-bold tabular-nums text-accent-violet" data-testid="sim-payback-range">
            {formatTenthsMonths(result.paybackMinTenths)} — {formatTenthsMonths(result.paybackMaxTenths)}
          </p>
          <p className="mt-1 text-xs text-text-secondary">Investimento modular / Inação mensal</p>
        </div>
      </div>

      <p role="note" className="rounded-xl border border-[#8F7AA8] bg-void p-4 text-xs text-text-secondary">
        <strong className="text-text-primary">Nota Metodológica (CDC Arts. 30 e 37):</strong> Simulação paramétrica preliminar baseada nos dados informados e pesos referenciais do catálogo. Não constitui promessa garantida de retorno financeiro; todas as premissas são auditadas em campo durante o sprint de Paid Discovery.
      </p>
    </section>
  );
}
