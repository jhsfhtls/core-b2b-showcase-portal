export const MAX_QUERY_LIMIT = 500;

export type SqlGuardResult =
  | { ok: true; sql: string }
  | { ok: false; reason: string };

const FORBIDDEN_KEYWORDS = new Set([
  "INSERT",
  "UPDATE",
  "DELETE",
  "DROP",
  "ALTER",
  "CREATE",
  "COPY",
  "ATTACH",
  "DETACH",
  "INSTALL",
  "LOAD",
  "PRAGMA",
  "CALL",
  "EXECUTE",
  "EXPORT",
  "IMPORT",
  "SET",
  "TRUNCATE",
  "MERGE",
  "REPLACE",
  "VACUUM",
]);

export function validateAndNormalizeSql(rawSql: string): SqlGuardResult {
  const trimmed = rawSql.trim();
  if (!trimmed) {
    return { ok: false, reason: "SQL query must not be empty." };
  }
  if (trimmed.includes("--") || trimmed.includes("/*") || trimmed.includes("*/")) {
    return { ok: false, reason: "SQL comments are disallowed in sandbox queries." };
  }
  const withoutTrailingSemicolon = trimmed.replace(/;+$/, "").trim();
  if (withoutTrailingSemicolon.includes(";")) {
    return { ok: false, reason: "Multiple SQL statements are disallowed." };
  }

  const leadingMatch = withoutTrailingSemicolon.match(/^([A-Za-z_]+)/);
  const leadingKeyword = leadingMatch?.[1]?.toUpperCase() ?? "";
  if (leadingKeyword !== "SELECT" && leadingKeyword !== "WITH") {
    return { ok: false, reason: "Only read-only SELECT or WITH queries are permitted." };
  }

  const tokens = withoutTrailingSemicolon.toUpperCase().match(/\b[A-Z_]+\b/g) ?? [];
  for (const token of tokens) {
    if (FORBIDDEN_KEYWORDS.has(token)) {
      return { ok: false, reason: `Forbidden SQL keyword detected: ${token}.` };
    }
  }

  const limitMatch = withoutTrailingSemicolon.match(/\bLIMIT\s+(\d+)\s*$/i);
  if (limitMatch) {
    const requestedLimit = Number.parseInt(limitMatch[1] ?? "0", 10);
    if (!Number.isFinite(requestedLimit) || requestedLimit < 1 || requestedLimit > MAX_QUERY_LIMIT) {
      return {
        ok: false,
        reason: `Requested LIMIT ${requestedLimit} exceeds maximum allowed ${MAX_QUERY_LIMIT}.`,
      };
    }
    return { ok: true, sql: withoutTrailingSemicolon };
  }

  return { ok: true, sql: `${withoutTrailingSemicolon} LIMIT ${MAX_QUERY_LIMIT}` };
}
