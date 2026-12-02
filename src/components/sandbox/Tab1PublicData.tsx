"use client";

import { useEffect, useState } from "react";
import type { PortalDataProvider } from "@/lib/providers/portalDataProvider";

interface Tab1PublicDataProps {
  provider: PortalDataProvider;
  onModeUpdate: (mode: "static" | "live_local", reason?: string) => void;
}

interface SourceRow {
  source_id: string;
  name: string;
  agency: string;
  source_origin: string;
  segment_name: string;
  solution_packs_csv: string;
  sample_region: string;
}

export function Tab1PublicData({ provider, onModeUpdate }: Tab1PublicDataProps) {
  const [originFilter, setOriginFilter] = useState<"ALL" | "GOV_BR" | "PUBLIC_GLOBAL">("ALL");
  const [packFilter, setPackFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [counts, setCounts] = useState({ total: 0, govBr: 0, global: 0 });
  const [rows, setRows] = useState<SourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const sumRes = await provider.querySql(
          "public_data",
          "SELECT source_origin, CAST(COUNT(*) AS INTEGER) AS total FROM public_data_catalog GROUP BY source_origin"
        );
        let govBr = 0;
        let global = 0;
        for (const r of sumRes.rows) {
          const origin = String(r.source_origin ?? "");
          const n = Number(r.total ?? 0);
          if (origin === "GOV_BR") govBr = n;
          if (origin === "PUBLIC_GLOBAL") global = n;
        }

        const safeSearch = searchTerm.replace(/[^A-Za-z0-9_ -]/g, "").trim();
        const clauses: string[] = [];
        if (originFilter !== "ALL") clauses.push(`source_origin = '${originFilter}'`);
        if (packFilter !== "ALL") clauses.push(`solution_packs_csv LIKE '%${packFilter}%'`);
        if (safeSearch) clauses.push(`(LOWER(name) LIKE LOWER('%${safeSearch}%') OR LOWER(agency) LIKE LOWER('%${safeSearch}%'))`);
        const where = clauses.length > 0 ? ` WHERE ${clauses.join(" AND ")}` : "";
        const listRes = await provider.querySql(
          "public_data",
          `SELECT source_id, name, agency, source_origin, segment_name, solution_packs_csv, sample_region FROM public_data_catalog${where} ORDER BY source_id LIMIT 25`
        );

        if (!active) return;
        onModeUpdate(listRes.actualMode, listRes.fallbackReason);
        setCounts({ total: govBr + global, govBr, global });
        setRows(
          listRes.rows.map((r) => ({
            source_id: String(r.source_id ?? ""),
            name: String(r.name ?? ""),
            agency: String(r.agency ?? ""),
            source_origin: String(r.source_origin ?? ""),
            segment_name: String(r.segment_name ?? ""),
            solution_packs_csv: String(r.solution_packs_csv ?? ""),
            sample_region: String(r.sample_region ?? ""),
          }))
        );
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Erro ao consultar catálogo público.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [provider, originFilter, packFilter, searchTerm, onModeUpdate]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs text-text-secondary">Catálogo Unificado</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-accent-mint" data-testid="tab1-total-count">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs text-text-secondary">Fontes GOV_BR</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-text-primary" data-testid="tab1-govbr-count">
            {counts.govBr}
          </p>
        </div>
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <p className="text-xs text-text-secondary">Fontes PUBLIC_GLOBAL</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-accent-violet" data-testid="tab1-global-count">
            {counts.global}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="block text-xs text-text-secondary">
          Origem
          <select
            aria-label="Filtrar origem das fontes públicas"
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value as "ALL" | "GOV_BR" | "PUBLIC_GLOBAL")}
            className="mt-1 w-full rounded-lg border border-[#8F7AA8] bg-void px-3 py-2 text-sm text-text-primary"
          >
            <option value="ALL">Todas (114 fontes)</option>
            <option value="GOV_BR">GOV_BR (85)</option>
            <option value="PUBLIC_GLOBAL">PUBLIC_GLOBAL (29)</option>
          </select>
        </label>

        <label className="block text-xs text-text-secondary">
          Pacote Produto
          <select
            aria-label="Filtrar por módulo P01 a P10"
            value={packFilter}
            onChange={(e) => setPackFilter(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#8F7AA8] bg-void px-3 py-2 text-sm text-text-primary"
          >
            <option value="ALL">Todos P01..P10</option>
            {["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10"].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs text-text-secondary">
          Busca (IBGE, CNPJ, ANEEL, Suframa)
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Ex: IBGE ou ANEEL"
            className="mt-1 w-full rounded-lg border border-[#8F7AA8] bg-void px-3 py-2 text-sm text-text-primary"
          />
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {loading && <p className="font-mono text-xs text-accent-mint">Executando consulta Parquet ZSTD via DuckDB-Wasm...</p>}

      <div className="overflow-x-auto rounded-xl border border-border-subtle">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Fontes públicas consultadas no catálogo public-data-gateway</caption>
          <thead className="bg-void text-text-secondary">
            <tr>
              <th scope="col" className="px-3 py-2.5">ID</th>
              <th scope="col" className="px-3 py-2.5">Fonte</th>
              <th scope="col" className="px-3 py-2.5">Origem</th>
              <th scope="col" className="px-3 py-2.5">Produtos</th>
              <th scope="col" className="px-3 py-2.5">Região Amostra</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle bg-surface">
            {rows.map((row) => (
              <tr key={row.source_id}>
                <td className="px-3 py-2 font-mono text-accent-mint">{row.source_id}</td>
                <td className="px-3 py-2 text-text-primary">{row.name}</td>
                <td className="px-3 py-2 font-mono text-accent-violet">{row.source_origin}</td>
                <td className="px-3 py-2 font-mono text-text-secondary">{row.solution_packs_csv}</td>
                <td className="px-3 py-2 text-text-secondary">{row.sample_region}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
