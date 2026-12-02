import type { ConflictResolutionEntry } from "@/lib/offline/conflictResolver";

interface SyncConflictLogProps {
  entries: ConflictResolutionEntry[];
}

export function SyncConflictLog({ entries }: SyncConflictLogProps) {
  if (entries.length === 0) {
    return (
      <p className="text-xs text-text-secondary">
        Nenhuma reconciliação executada ainda. Registre uma OS offline e sincronize ao reconectar.
      </p>
    );
  }

  return (
    <ul data-testid="pwa-conflict-log" className="space-y-2 text-xs">
      {entries.map((entry) => (
        <li
          key={`${entry.osCode}-${entry.resolvedAtUtc}`}
          className="rounded-lg border border-accent-mint bg-surface p-3"
        >
          <p className="font-mono font-bold text-accent-mint">
            {entry.osCode} • {entry.rule} • Vencedor: {entry.winner}
          </p>
          <p className="mt-1 text-text-primary">{entry.summary}</p>
        </li>
      ))}
    </ul>
  );
}
