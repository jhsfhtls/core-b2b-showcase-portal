"use client";

import { useEffect, useState } from "react";
import type { PortalDataProvider } from "@/lib/providers/portalDataProvider";

interface Tab2FinOpsProps {
  provider: PortalDataProvider;
  onModeUpdate: (mode: "static" | "live_local", reason?: string) => void;
}

interface FinOpsRow {
  row_id: string;
  domain_id: string;
  category: string;
  line_item: string;
  fiscal_period: string;
  monetary_precision: string;
  amount_decimal_str: string;
  token_tier: string;
  gain_sharing_eligible: boolean;
}

export function Tab2FinOps({ provider, onModeUpdate }: Tab2FinOpsProps) {
  const [category, setCategory] = useState<"ALL" | "DRE" | "AGING" | "AI_WATERFALL">("ALL");
  const [rows, setRows] = useState<FinOpsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const where = category === "ALL" ? "" : ` WHERE category = '${category}'`;
        const res = await provider.querySql(
          "finops",
          `SELECT row_id, domain_id, category, line_item, fiscal_period, monetary_precision, amount_decimal_str, token_tier, gain_sharing_eligible FROM finops_dre_waterfall${where} ORDER BY row_id LIMIT 50`
        );
        if (!active) return;
        onModeUpdate(res.actualMode, res.fallbackReason);
        setRows(
          res.rows.map((r) => ({
            row_id: String(r.row_id ?? ""),
            domain_id: String(r.domain_id ?? ""),
            category: String(r.category ?? ""),
            line_item: String(r.line_item ?? ""),
            fiscal_period: String(r.fiscal_period ?? ""),
            monetary_precision: String(r.monetary_precision ?? ""),
            amount_decimal_str: String(r.amount_decimal_str ?? ""),
            token_tier: String(r.token_tier ?? ""),
            gain_sharing_eligible: Boolean(r.gain_sharing_eligible),
          }))
        );
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Erro ao consultar FinOps.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [provider, category, onModeUpdate]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-accent-mint bg-void p-4">
          <p className="font-mono text-xs font-bold text-accent-mint">Integridade Contábil DECIMAL(18,4)</p>
          <p className="mt-1 font-mono text-sm text-text-primary">0.1000 + 0.2000 = 0.3000 (Centavos Exatos)</p>
        </div>
        <div className="rounded-xl border border-[#8F7AA8] bg-void p-4">
          <p className="font-mono text-xs font-bold text-accent-violet">Deriva Clássica IEEE 754 Float (Evitada)</p>
          <p className="mt-1 font-mono text-sm text-text-secondary">0.1 + 0.2 = 0.30000000000000004 (Reprovado em Auditoria)</p>
        </div>
      </div>

      <div role="group" aria-label="Filtro de domínio FinOps" className="flex flex-wrap gap-2">
        {(["ALL", "DRE", "AGING", "AI_WATERFALL"] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={category === cat}
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              category === cat
                ? "border-2 border-accent-violet bg-cta-purple text-white"
                : "border border-[#8F7AA8] bg-void text-text-primary hover:bg-surface-elevated"
            }`}
          >
            {cat === "ALL" ? "Todas as Linhas" : cat}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {loading && <p className="font-mono text-xs text-accent-mint">Carregando Gold Star Schema FinOps...</p>}

      <div className="overflow-x-auto rounded-xl border border-border-subtle">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Lançamentos FinOps DECIMAL(18,4) e Cascata de Tokens AI</caption>
          <thead className="bg-void text-text-secondary">
            <tr>
              <th scope="col" className="px-3 py-2.5">Categoria</th>
              <th scope="col" className="px-3 py-2.5">Linha Gerencial</th>
              <th scope="col" className="px-3 py-2.5">Precisão</th>
              <th scope="col" className="px-3 py-2.5">Valor Decimal</th>
              <th scope="col" className="px-3 py-2.5">Tier AI / Gain-Sharing</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle bg-surface">
            {rows.map((row) => (
              <tr key={row.row_id}>
                <td className="px-3 py-2 font-mono text-accent-violet">{row.category}</td>
                <td className="px-3 py-2 text-text-primary">{row.line_item}</td>
                <td className="px-3 py-2 font-mono text-text-secondary">{row.monetary_precision}</td>
                <td className="px-3 py-2 font-mono font-bold tabular-nums text-accent-mint">{row.amount_decimal_str}</td>
                <td className="px-3 py-2 font-mono text-text-secondary">
                  {row.token_tier} {row.gain_sharing_eligible ? "• POP_B_039" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
