import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

function createMockDb(): { pool: pg.Pool; db: NodePgDatabase<typeof schema> } {
  console.warn("[AI Studio] Database not connected — using mock");
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d?: { data?: unknown }) => d?.data ?? {},
    update: async (d?: { data?: unknown }) => d?.data ?? {},
    delete: async () => ({}),
  };
  const mockPool = new Proxy({} as pg.Pool, {
    get: () => async () => ({ rows: [] }),
  });
  const mockDb = new Proxy({} as NodePgDatabase<typeof schema>, {
    get: (_, prop) =>
      prop === "query"
        ? new Proxy({}, { get: () => noOp })
        : async () => [],
  });
  return { pool: mockPool, db: mockDb };
}

let pool: pg.Pool;
let db: NodePgDatabase<typeof schema>;
const rawConn = (process.env.DATABASE_URL || process.env.POSTGRES_URL || "").trim();
const connectionString = /^postgres(ql)?:\/\//i.test(rawConn) ? rawConn : "";

if (!connectionString) {
  ({ pool, db } = createMockDb());
} else {
  try {
    const isSupabase = /supabase\.(co|com)/i.test(connectionString);
    const hasSslMode = /[?&]sslmode=/i.test(connectionString);
    pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ...(isSupabase && !hasSslMode ? { ssl: { rejectUnauthorized: false } } : {}),
    });
    db = drizzle(pool, { schema });
  } catch {
    ({ pool, db } = createMockDb());
  }
}

export { pool, db };
export * from "./schema";
