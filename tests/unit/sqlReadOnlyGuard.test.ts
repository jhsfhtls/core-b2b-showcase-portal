import { describe, expect, it } from "vitest";
import { MAX_QUERY_LIMIT, validateAndNormalizeSql } from "@/lib/security/sqlReadOnlyGuard";

describe("sqlReadOnlyGuard", () => {
  it("accepts SELECT and WITH queries and enforces default LIMIT 500", () => {
    const res = validateAndNormalizeSql("SELECT source_id, name FROM public_data_catalog");
    expect(res).toEqual({
      ok: true,
      sql: `SELECT source_id, name FROM public_data_catalog LIMIT ${MAX_QUERY_LIMIT}`,
    });

    const cte = validateAndNormalizeSql("WITH x AS (SELECT 1 AS n) SELECT n FROM x LIMIT 25;");
    expect(cte).toEqual({ ok: true, sql: "WITH x AS (SELECT 1 AS n) SELECT n FROM x LIMIT 25" });
  });

  it("blocks DDL/DML, extensions, multi-statements, comments, and LIMIT > 500", () => {
    const blockedQueries = [
      "",
      "DROP TABLE public_data_catalog",
      "DELETE FROM public_data_catalog",
      "INSERT INTO x VALUES (1)",
      "COPY public_data_catalog TO 'out.parquet'",
      "INSTALL httpfs",
      "LOAD httpfs",
      "PRAGMA version",
      "ATTACH 'evil.db'",
      "SELECT 1; DROP TABLE x",
      "SELECT 1 -- comment",
      "SELECT /* block */ 1",
      "SELECT * FROM public_data_catalog LIMIT 501",
    ];
    for (const q of blockedQueries) {
      expect(validateAndNormalizeSql(q).ok, `Expected rejection for: ${q}`).toBe(false);
    }
  });
});
