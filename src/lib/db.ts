
import "server-only";

import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;
type NeonSql = ReturnType<typeof neon<false, false>>;
type SqlTag = (...args: Parameters<NeonSql>) => ReturnType<NeonSql>;

function databaseUnavailable(): never {
  throw new Error(
    "DATABASE_URL is not defined. Database queries are unavailable."
  );
}

const database = databaseUrl ? neon<false, false>(databaseUrl) : null;

export const sql: SqlTag = database
  ? (...args) => database(...args)
  : () => databaseUnavailable();
