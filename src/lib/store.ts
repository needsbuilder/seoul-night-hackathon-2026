import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import { createInitialState } from "./seed-state";
import type { AppState } from "./types";

const STATE_KEY = "seongsu-main";
const LOCAL_FILE = path.join(process.cwd(), ".local-state.json");

let tableEnsured = false;

function getSql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return null;
  return neon(url);
}

async function ensureTable(sql: NonNullable<ReturnType<typeof getSql>>) {
  if (tableEnsured) return;
  await sql`
    CREATE TABLE IF NOT EXISTS alley_state (
      id TEXT PRIMARY KEY,
      state JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  tableEnsured = true;
}

// In-memory fallback for serverless environments without DATABASE_URL attached yet
const globalForState = globalThis as unknown as { __alleyState?: AppState };

export async function getState(): Promise<AppState> {
  const sql = getSql();
  if (sql) {
    try {
      await ensureTable(sql);
      const rows = await sql`SELECT state FROM alley_state WHERE id = ${STATE_KEY} LIMIT 1`;
      if (rows.length > 0 && rows[0]?.state) {
        return rows[0].state as AppState;
      }
      const initial = createInitialState();
      await sql`
        INSERT INTO alley_state (id, state, updated_at)
        VALUES (${STATE_KEY}, ${JSON.stringify(initial)}::jsonb, NOW())
        ON CONFLICT (id) DO NOTHING
      `;
      return initial;
    } catch (err) {
      console.error("Postgres getState fallback:", err);
    }
  }

  if (globalForState.__alleyState) {
    return globalForState.__alleyState;
  }

  try {
    if (fs.existsSync(LOCAL_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, "utf8")) as AppState;
      globalForState.__alleyState = parsed;
      return parsed;
    }
  } catch {}

  const initial = createInitialState();
  await saveState(initial);
  return initial;
}

export async function saveState(state: AppState): Promise<AppState> {
  const next: AppState = {
    ...state,
    version: (state.version || 0) + 1,
    campaign: {
      ...state.campaign,
      updatedAt: new Date().toISOString(),
    },
  };

  globalForState.__alleyState = next;

  const sql = getSql();
  if (sql) {
    try {
      await ensureTable(sql);
      await sql`
        INSERT INTO alley_state (id, state, updated_at)
        VALUES (${STATE_KEY}, ${JSON.stringify(next)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, updated_at = NOW()
      `;
      return next;
    } catch (err) {
      console.error("Postgres saveState fallback:", err);
    }
  }

  try {
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(next, null, 2));
  } catch {
    // Read-only FS on Vercel without DB falls back to global memory
  }
  return next;
}

export async function resetState(): Promise<AppState> {
  const fresh = createInitialState();
  return saveState(fresh);
}
