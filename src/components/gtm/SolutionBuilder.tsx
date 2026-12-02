"use client";

import type { ProductsCatalog, SelectionSummary } from "@/lib/gtm/catalogShared";
import { formatCentsBrl } from "@/lib/calculators/paybackDecimal";

interface SolutionBuilderProps {
  catalog: ProductsCatalog;
  selectedIds: string[];
  activePackageId: string | null;
  summary: SelectionSummary;
  onSelectPackage: (packageId: string) => void;
  onToggleProduct: (productId: string) => void;
}

export function SolutionBuilder({
  catalog,
  selectedIds,
  activePackageId,
  summary,
  onSelectPackage,
  onToggleProduct,
}: SolutionBuilderProps) {
  const activePkg = catalog.packages.find((pkg) => pkg.id === activePackageId) ?? null;

  return (
    <section id="configurador" aria-labelledby="configurador-title" className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-6 md:p-8">
      <div>
        <h2 id="configurador-title" className="text-2xl font-bold text-text-primary">
          Monte sua Solução Componível (P01..P10)
        </h2>
        <p className="mt-2 text-sm text-text-secondary">
          Aplique um dos 4 pacotes comerciais GTM em 1 clique ou personalize os módulos individuais para gerar o escopo inicial.
        </p>
      </div>

      <div role="group" aria-label="Pacotes comerciais GTM" className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {catalog.packages.map((pkg) => {
          const isActive = activePackageId === pkg.id;
          return (
            <button
              key={pkg.id}
              type="button"
              data-testid={`preset-${pkg.id}`}
              aria-pressed={isActive}
              onClick={() => onSelectPackage(pkg.id)}
              className={`rounded-xl p-4 text-left transition ${
                isActive
                  ? "border-2 border-accent-violet bg-cta-purple text-white"
                  : "border border-[#8F7AA8] bg-void text-text-primary hover:bg-surface-elevated"
              }`}
            >
              <span className="block text-sm font-bold">{pkg.name}</span>
              <span className={`mt-1 block text-xs ${isActive ? "text-white" : "text-text-secondary"}`}>
                {pkg.product_ids.join(" + ")}
              </span>
            </button>
          );
        })}
      </div>

      <div role="group" aria-label="Módulos P01 a P10" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {catalog.products.map((prod) => {
          const isSelected = selectedIds.includes(prod.id);
          return (
            <button
              key={prod.id}
              type="button"
              data-testid={`module-${prod.id}`}
              aria-pressed={isSelected}
              onClick={() => onToggleProduct(prod.id)}
              className={`rounded-xl p-3.5 text-left transition ${
                isSelected
                  ? "border-2 border-accent-violet bg-cta-purple text-white"
                  : "border border-[#8F7AA8] bg-void text-text-primary hover:bg-surface-elevated"
              }`}
            >
              <span className="block font-mono text-xs font-bold">{prod.code}</span>
              <span className="mt-1 block text-sm font-semibold leading-snug">{prod.short_name}</span>
              <span className={`mt-1 block text-xs ${isSelected ? "text-white" : "text-text-secondary"}`}>
                {prod.category}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 rounded-xl border border-[#8F7AA8] bg-void p-5 lg:grid-cols-3">
        <div>
          <h3 className="text-sm font-bold text-accent-mint">Arquitetura &amp; Satélites Alvo</h3>
          <p className="mt-2 text-xs text-text-secondary">
            {summary.selectedProducts.length > 0
              ? summary.selectedProducts.map((p) => `${p.code} (${p.short_name})`).join(", ")
              : "Selecione ao menos um módulo P01..P10."}
          </p>
          <p className="mt-2 font-mono text-xs text-text-primary">
            Satélites: {summary.satelliteRepos.join(", ") || "Nenhum"}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-accent-mint">POPs Regentes &amp; Sprint Inicial</h3>
          <p className="mt-2 font-mono text-xs text-accent-violet">
            {summary.governingPops.slice(0, 8).join(", ") || "—"}
          </p>
          <p className="mt-2 text-xs text-text-secondary">
            {activePkg
              ? activePkg.initial_sprint_summary
              : "Combinação customizada validada em Auditoria Expressa 1h + Paid Discovery 14 dias."}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-accent-mint">Investimento Modular Estimado</h3>
          <p className="mt-2 font-mono text-lg font-bold tabular-nums text-text-primary" data-testid="config-investment-range">
            {formatCentsBrl(summary.investmentMinCents)} — {formatCentsBrl(summary.investmentMaxCents)}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            {activePkg ? activePkg.target_profile : "Escopo ajustado conforme número de fontes e SLAs."}
          </p>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
          Flywheel de Entrega em 9 Fases
        </h3>
        <ol className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-9">
          {catalog.flywheel_phases.map((item) => (
            <li key={item.phase} className="rounded-lg border border-border-subtle bg-void p-2.5 text-xs">
              <span className="font-mono font-bold text-accent-mint">F{item.phase}</span>
              <span className="mt-1 block font-medium text-text-primary">{item.name}</span>
              <span className="mt-0.5 block font-mono text-[11px] text-text-secondary">{item.pop}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
