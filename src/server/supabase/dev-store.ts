// =============================================================================
// lib/supabase/dev-store.ts
// In-memory stand-in for Supabase so the app runs end-to-end with no external
// services (no Supabase project, no env vars). Wired in server.ts / admin.ts
// when NEXT_PUBLIC_SUPABASE_URL is absent. Not a full Postgres replacement —
// enough of the query-builder surface the app actually uses.
// =============================================================================

import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { run } from "@/server/graph/neo4j";

type Row = Record<string, unknown>;
type Filter = { op: "eq" | "in" | "lt" | "gte" | "is" | "not"; col: string; value: unknown };

export const DEV_USER_ID = "dev_user_001";
export const DEV_USER_EMAIL = "demo@trapkiller.dev";

// While developing, rows are also kept in a local file, so accounts survive a
// restart. Tests stay in memory, and a deployed app never writes it.
const FILE = join(process.cwd(), ".trapkiller", "store.json");
const keepsFile = () => process.env.NODE_ENV === "development" && !process.env.VERCEL;

function loadFile(): Map<string, Row[]> {
  if (!keepsFile()) return new Map();
  try {
    const saved = new Map(Object.entries(JSON.parse(readFileSync(FILE, "utf8")) as Record<string, Row[]>));
    // Whatever was running stopped with the last process.
    for (const table of ["agent_sessions", "cancellation_tasks"]) {
      for (const row of saved.get(table) ?? []) {
        if (["running", "waiting", "approval_required"].includes(String(row.status))) row.status = "failed";
      }
    }
    return saved;
  } catch {
    return new Map();
  }
}

// Pages and API routes load this module separately in development. They must
// share one set of tables, or a person is signed in on one and not the other.
const shelf = globalThis as { __tkTables?: Map<string, Row[]>; __tkSaving?: boolean };
const tables = (shelf.__tkTables ??= loadFile());

function changed(): void {
  if (!keepsFile() || shelf.__tkSaving) return;
  shelf.__tkSaving = true;
  setTimeout(() => {
    shelf.__tkSaving = false;
    try {
      mkdirSync(dirname(FILE), { recursive: true });
      writeFileSync(FILE, JSON.stringify(Object.fromEntries(tables)), { mode: 0o600 });
    } catch (error) {
      console.warn("[dev store] could not save:", (error as Error).message);
    }
  }, 200);
}

/**
 * Columns that are unique in Postgres. The in-memory store has no schema, so
 * inserts check these explicitly and return the same 23505 code Postgres uses.
 */
const UNIQUE_COLUMNS: Record<string, string[]> = {
  app_users: ["email"],
  extension_pairings: ["code_hash"],
  idempotency_keys: ["key"],
  passkeys: ["id"],
};

/** Composite unique constraints from the migrations, mirrored in memory. */
const UNIQUE_COMPOSITES: Record<string, string[][]> = {
  subscriptions: [["user_id", "domain"]],
};

function rows(table: string): Row[] {
  if (!tables.has(table)) tables.set(table, []);
  return tables.get(table)!;
}

// On Vercel each request can land on a different instance, so memory is not
// shared: a session started on one is "not found" on the next. There the rows
// live in the Neo4j database the knowledge graph already uses, as JSON.
// Scoped with updated_at timestamp and userId for tracking and concurrency safety.
const shared = () => Boolean(process.env.VERCEL && process.env.NEO4J_URI);

async function loadShared(table: string): Promise<Row[] | null> {
  const res = await run<{ json: string }>(
    "store load",
    "MATCH (r:StoreRow {table: $table}) RETURN r.json AS json",
    { table }
  );
  return res?.map((r) => JSON.parse(r.json) as Row) ?? null;
}

async function saveShared(table: string, changed: Row[]): Promise<boolean> {
  const now = new Date().toISOString();
  const res = await run(
    "store save",
    `UNWIND $rows AS row
     MERGE (r:StoreRow {table: $table, id: row.id})
     SET r.json = row.json, r.updated_at = $now, r.userId = row.userId`,
    {
      table,
      now,
      rows: changed.map((r) => ({
        id: r.id,
        json: JSON.stringify(r),
        userId: (r.user_id as string) ?? null,
      })),
    }
  );
  return res !== null;
}

async function deleteShared(table: string, ids: unknown[]): Promise<boolean> {
  const res = await run(
    "store delete",
    "UNWIND $ids AS id MATCH (r:StoreRow {table: $table, id: id}) DETACH DELETE r",
    { table, ids }
  );
  return res !== null;
}

class Builder {
  private insertValue: Row | Row[] | null = null;
  private updateValue: Row | null = null;
  private deleteMode = false;
  private filters: Filter[] = [];
  private orders: { col: string; asc: boolean }[] = [];
  private limitN: number | null = null;
  private cols: string[] | null = null;

  constructor(private table: string) {}

  select(cols: string) {
    this.cols = cols
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    return this;
  }

  insert(value: Row | Row[]) {
    this.insertValue = structuredClone(value);
    return this;
  }

  update(value: Row) {
    this.updateValue = { ...value };
    return this;
  }

  delete() {
    this.deleteMode = true;
    return this;
  }

  eq(col: string, value: unknown) {
    this.filters.push({ op: "eq", col, value });
    return this;
  }

  in(col: string, values: unknown[]) {
    this.filters.push({ op: "in", col, value: values });
    return this;
  }

  lt(col: string, value: unknown) {
    this.filters.push({ op: "lt", col, value });
    return this;
  }

  gte(col: string, value: unknown) {
    this.filters.push({ op: "gte", col, value });
    return this;
  }

  is(col: string, value: unknown) {
    this.filters.push({ op: "is", col, value });
    return this;
  }

  /** Only `not(col, "is", value)`, which is all the app uses. */
  not(col: string, _operator: "is", value: unknown) {
    this.filters.push({ op: "not", col, value });
    return this;
  }

  order(col: string, opts: { ascending?: boolean }) {
    this.orders.push({ col, asc: opts?.ascending ?? true });
    return this;
  }

  limit(n: number) {
    this.limitN = n;
    return this;
  }

  single() {
    return this.finalize("single");
  }

  maybeSingle() {
    return this.finalize("maybeSingle");
  }

  then(onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) {
    return Promise.resolve(this.finalize("list")).then(onFulfilled, onRejected);
  }

  private matches(row: Row): boolean {
    for (const f of this.filters) {
      const v = row[f.col] as unknown;
      if (f.op === "eq" && v !== f.value) return false;
      if (f.op === "in" && !(f.value as unknown[]).includes(v)) return false;
      if (f.op === "lt" && !((v as number | string) < (f.value as number | string))) return false;
      if (f.op === "gte" && !((v as number | string) >= (f.value as number | string))) return false;
      if (f.op === "is" && v !== f.value) return false;
      if (f.op === "not" && (v ?? null) === f.value) return false;
    }
    return true;
  }

  private project(rows: Row[]): Row[] {
    const cols = this.cols;
    if (!cols) return rows;
    if (cols.includes("*")) return rows;
    return rows.map((r) => {
      const out: Row = {};
      for (const c of cols) out[c] = r[c];
      return out;
    });
  }

  private async finalize(mode: "single" | "maybeSingle" | "list") {
    let error: unknown = null;
    const remote = shared() ? await loadShared(this.table) : null;
    const all = remote ?? rows(this.table);

    if (this.insertValue) {
      const items = Array.isArray(this.insertValue) ? this.insertValue : [this.insertValue];
      // Check unique constraint violations (e.g. idempotency_keys.key or id)
      const uniqueCols = UNIQUE_COLUMNS[this.table] ?? [];
      for (const item of items) {
        if (item.key && all.some((x) => x.key === item.key)) {
          return { data: null, error: { code: "23505", message: "duplicate key value violates unique constraint" } };
        }
        if (item.id && all.some((x) => x.id === item.id)) {
          return { data: null, error: { code: "23505", message: "duplicate key value violates unique constraint" } };
        }
        for (const col of uniqueCols) {
          const value = item[col];
          if (value !== undefined && all.some((x) => x[col] === value)) {
            return {
              data: null,
              error: { code: "23505", message: `duplicate key value violates unique constraint (${col})` },
            };
          }
        }
        for (const cols of UNIQUE_COMPOSITES[this.table] ?? []) {
          const duplicate = all.some((x) => cols.every((col) => x[col] === item[col]));
          if (duplicate) {
            return {
              data: null,
              error: {
                code: "23505",
                message: `duplicate key value violates unique constraint (${cols.join(", ")})`,
              },
            };
          }
        }
      }

      const inserted = items.map((r) => {
        const row = { ...r };
        if (!row.id) row.id = `${this.table}_${randomUUID().slice(0, 18)}`;
        if (!row.created_at) row.created_at = new Date().toISOString();
        if (row.updated_at === undefined) row.updated_at = row.created_at;
        rows(this.table).push(row);
        return row;
      });
      changed();
      if (remote && !(await saveShared(this.table, inserted))) error = new Error("store write failed");
      const projected = this.project(inserted);
      return applyMode(projected, mode, error);
    }

    if (this.updateValue) {
      const updated = all
        .filter((r) => this.matches(r))
        .map((r) => {
          const next = { ...r, ...this.updateValue! };
          if (!next.updated_at) next.updated_at = new Date().toISOString();
          return next;
        });
      const local = rows(this.table);
      for (const r of updated) {
        const target = local.find((x) => x.id === r.id);
        if (target) Object.assign(target, r);
        else local.push(r);
        const mirrored = all.find((x) => x.id === r.id);
        if (mirrored && mirrored !== target) Object.assign(mirrored, r);
      }
      if (updated.length) changed();
      if (remote && updated.length && !(await saveShared(this.table, updated))) {
        error = new Error("store write failed");
      }
      return applyMode(this.project(updated), mode, error);
    }

    if (this.deleteMode) {
      const removed = all.filter((r) => this.matches(r));
      const local = rows(this.table);
      for (const r of removed) {
        const idx = local.findIndex((x) => x.id === r.id);
        if (idx >= 0) local.splice(idx, 1);
      }
      if (removed.length) changed();
      if (remote && removed.length && !(await deleteShared(this.table, removed.map((r) => r.id)))) {
        error = new Error("store delete failed");
      }
      return applyMode(this.project(removed), mode, error);
    }

    let out = all.filter((r) => this.matches(r));
    for (const o of this.orders) {
      out = [...out].sort((a, b) => {
        const va = a[o.col] as string;
        const vb = b[o.col] as string;
        return o.asc ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    }
    if (this.limitN !== null) out = out.slice(0, this.limitN);
    return applyMode(this.project(out), mode, error);
  }
}

function applyMode(data: Row[], mode: string, error: unknown) {
  if (mode === "maybeSingle") {
    return data.length === 1 ? { data: data[0], error } : { data: null, error };
  }
  if (mode === "single") {
    return data.length === 1
      ? { data: data[0], error }
      : { data: null, error: new Error("more than one row returned") };
  }
  return { data, error };
}

export function createDevClient(): unknown {
  return {
    from: (table: string) => new Builder(table),
  };
}