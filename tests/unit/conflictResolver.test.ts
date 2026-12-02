import { describe, expect, it } from "vitest";
import { resolveFieldConflict, type FieldWorkOrder } from "@/lib/offline/conflictResolver";

const BASE_ORDER: FieldWorkOrder = {
  id: "OS-1-t1",
  osCode: "OS-PIM-901",
  notes: "Laudo campo",
  status: "CONCLUIDA_LOCALMENTE",
  lat: -3.119,
  lon: -60.0217,
  capturedAtUtc: "2026-12-01T12:00:00Z",
  evidenceSha256: "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
  localUpdatedAtUtc: "2026-12-01T12:00:00Z",
};

describe("POP_T_122 conflictResolver", () => {
  it("gives precedence to field technician when central dispatch edited offline OS", () => {
    const res = resolveFieldConflict(
      BASE_ORDER,
      {
        osCode: "OS-PIM-901",
        centralStatus: "REAGENDADA_CENTRAL",
        centralUpdatedAtUtc: "2026-12-01T12:05:00Z",
      },
      "2026-12-01T12:10:00Z"
    );
    expect(res.rule).toBe("POP_T_122_FIELD_REPORT_PRECEDENCE");
    expect(res.winner).toBe("FIELD_TECHNICIAN");
    expect(res.summary).toContain("abcdef123456");
  });

  it("records CLEAN_DELTA_SYNC when there is no central conflict", () => {
    const res = resolveFieldConflict(
      BASE_ORDER,
      { osCode: "OS-PIM-901", centralStatus: "CONCLUIDA_LOCALMENTE", centralUpdatedAtUtc: null },
      "2026-12-01T12:10:00Z"
    );
    expect(res.rule).toBe("CLEAN_DELTA_SYNC");
    expect(res.winner).toBe("FIELD_TECHNICIAN");
  });
});
