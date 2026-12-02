export type WorkOrderStatus = "CONCLUIDA_LOCALMENTE" | "SINCRONIZADO";

export interface FieldWorkOrder {
  id: string;
  osCode: string;
  notes: string;
  status: WorkOrderStatus;
  lat: number;
  lon: number;
  capturedAtUtc: string;
  evidenceSha256: string;
  localUpdatedAtUtc: string;
}

export interface CentralDispatchRecord {
  osCode: string;
  centralStatus: string;
  centralUpdatedAtUtc: string | null;
}

export interface ConflictResolutionEntry {
  osCode: string;
  rule: "POP_T_122_FIELD_REPORT_PRECEDENCE" | "CLEAN_DELTA_SYNC";
  winner: "FIELD_TECHNICIAN";
  summary: string;
  resolvedAtUtc: string;
}

export function resolveFieldConflict(
  local: FieldWorkOrder,
  central: CentralDispatchRecord,
  resolvedAtUtc: string = new Date().toISOString()
): ConflictResolutionEntry {
  if (central.centralUpdatedAtUtc && central.centralStatus !== local.status) {
    return {
      osCode: local.osCode,
      rule: "POP_T_122_FIELD_REPORT_PRECEDENCE",
      winner: "FIELD_TECHNICIAN",
      summary: `Conflito com despacho central ('${central.centralStatus}' em ${central.centralUpdatedAtUtc}); laudo georreferenciado de campo (${local.evidenceSha256.slice(0, 12)}...) prevaleceu.`,
      resolvedAtUtc,
    };
  }
  return {
    osCode: local.osCode,
    rule: "CLEAN_DELTA_SYNC",
    winner: "FIELD_TECHNICIAN",
    summary: "Sincronização delta concluída sem divergência com o ERP central.",
    resolvedAtUtc,
  };
}
