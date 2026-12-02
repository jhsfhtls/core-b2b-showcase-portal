"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  resolveFieldConflict,
  type ConflictResolutionEntry,
  type FieldWorkOrder,
} from "@/lib/offline/conflictResolver";
import { enqueueWorkOrder, listWorkOrders, updateWorkOrder } from "@/lib/offline/indexedDbQueue";
import { GeoWatermarkCanvas } from "./GeoWatermarkCanvas";
import { SyncConflictLog } from "./SyncConflictLog";

async function sha256TextHex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function OfflineFieldInspector() {
  const [browserOnline, setBrowserOnline] = useState(true);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [osCode, setOsCode] = useState("OS-PIM-901");
  const [notes, setNotes] = useState("Inspeção subestação Manaus sem cobertura 4G");
  const [orders, setOrders] = useState<FieldWorkOrder[]>([]);
  const [conflictLog, setConflictLog] = useState<ConflictResolutionEntry[]>([]);
  const [latestStamp, setLatestStamp] = useState({ ts: "2026-12-01T00:00:00Z", hash: "" });

  const isOffline = !browserOnline || simulatedOffline;

  useEffect(() => {
    setBrowserOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(async () => {
          await navigator.serviceWorker.ready;
          if ("caches" in window && typeof performance !== "undefined") {
            const origin = window.location.origin;
            const urls = performance
              .getEntriesByType("resource")
              .map((entry) => entry.name)
              .filter((url) => url.startsWith(origin) && !url.includes("/duckdb/") && !url.includes("/snapshots/"));
            const cache = await caches.open("core-portal-pwa-v1");
            await Promise.all(urls.map((url) => cache.add(url).catch(() => undefined)));
          }
        })
        .catch(() => undefined);
    }
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    void listWorkOrders().then(setOrders).catch(() => undefined);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  async function handleEnqueue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanCode = osCode.trim() || "OS-PIM-901";
    const capturedAtUtc = new Date().toISOString();
    const lat = -3.119;
    const lon = -60.0217;
    const evidenceSha256 = await sha256TextHex(`${cleanCode}|${lat}|${lon}|${capturedAtUtc}|${notes}`);
    const item: FieldWorkOrder = {
      id: `${cleanCode}-${capturedAtUtc}`,
      osCode: cleanCode,
      notes: notes.trim(),
      status: "CONCLUIDA_LOCALMENTE",
      lat,
      lon,
      capturedAtUtc,
      evidenceSha256,
      localUpdatedAtUtc: capturedAtUtc,
    };
    await enqueueWorkOrder(item);
    setLatestStamp({ ts: capturedAtUtc, hash: evidenceSha256 });
    setOrders(await listWorkOrders());
  }

  async function handleSync() {
    if (isOffline) return;
    const current = await listWorkOrders();
    const newLogs: ConflictResolutionEntry[] = [];
    for (const order of current) {
      if (order.status !== "CONCLUIDA_LOCALMENTE") continue;
      const entry = resolveFieldConflict(order, {
        osCode: order.osCode,
        centralStatus: "REAGENDADA_CENTRAL",
        centralUpdatedAtUtc: order.capturedAtUtc,
      });
      await updateWorkOrder({ ...order, status: "SINCRONIZADO" });
      newLogs.push(entry);
    }
    setOrders(await listWorkOrders());
    setConflictLog((prev) => [...newLogs, ...prev]);
  }

  return (
    <div className="space-y-4 rounded-xl border border-[#8F7AA8] bg-void p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-text-primary">
            Showcase PWA Field Service Offline-First (POP_T_122)
          </h3>
          <p className="text-xs text-text-secondary">
            Persistência local em IndexedDB, Service Worker e carimbo georreferenciado com hash SHA-256.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            data-testid="pwa-network-status"
            className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
              isOffline ? "border border-accent-violet bg-cta-purple text-white" : "bg-accent-mint text-void"
            }`}
          >
            {isOffline ? "MODO OFFLINE ATIVO" : "REDE ONLINE"}
          </span>
          <button
            type="button"
            data-testid="pwa-toggle-offline"
            aria-pressed={simulatedOffline}
            onClick={() => setSimulatedOffline((v) => !v)}
            className="rounded-lg border border-[#8F7AA8] bg-surface px-3 py-1.5 text-xs font-semibold text-text-primary hover:bg-surface-elevated"
          >
            {simulatedOffline ? "Restaurar Sinal 4G" : "Simular Queda 4G / Modo Offline"}
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={handleEnqueue} className="space-y-3">
          <label className="block text-xs text-text-secondary">
            Código OS
            <input
              type="text"
              value={osCode}
              onChange={(e) => setOsCode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#8F7AA8] bg-surface px-3 py-2 font-mono text-sm text-text-primary"
            />
          </label>
          <label className="block text-xs text-text-secondary">
            Laudo Técnico de Campo
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#8F7AA8] bg-surface px-3 py-2 text-sm text-text-primary"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              data-testid="pwa-enqueue-btn"
              className="rounded-lg bg-cta-purple px-4 py-2 text-xs font-semibold text-white hover:bg-cta-purple-hover"
            >
              Registrar OS Offline com Carimbo GPS
            </button>
            <button
              type="button"
              data-testid="pwa-sync-btn"
              disabled={isOffline || !orders.some((o) => o.status === "CONCLUIDA_LOCALMENTE")}
              onClick={handleSync}
              className="rounded-lg border border-[#8F7AA8] bg-surface-elevated px-4 py-2 text-xs font-semibold text-text-primary disabled:opacity-50"
            >
              Sincronizar Fila &amp; Resolver Conflitos
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <GeoWatermarkCanvas
            osCode={osCode}
            lat={-3.119}
            lon={-60.0217}
            capturedAtUtc={latestStamp.ts}
            evidenceSha256={latestStamp.hash}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-xs font-bold uppercase text-text-secondary">
            Fila Local IndexedDB ({orders.length})
          </h4>
          <ul data-testid="pwa-queue-list" className="space-y-2 text-xs">
            {orders.map((order) => (
              <li key={order.id} className="rounded-lg border border-border-subtle bg-surface p-2.5">
                <span className="font-mono font-bold text-accent-mint">{order.osCode}</span>{" "}
                <span className="font-mono text-accent-violet">[{order.status}]</span>
                <span className="mt-1 block font-mono text-[11px] text-text-secondary">
                  SHA-256: {order.evidenceSha256.slice(0, 20)}...
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-xs font-bold uppercase text-text-secondary">
            Log de Resolução de Conflitos
          </h4>
          <SyncConflictLog entries={conflictLog} />
        </div>
      </div>
    </div>
  );
}
