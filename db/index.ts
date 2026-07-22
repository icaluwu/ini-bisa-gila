import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function createDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not defined in environment variables");
  }

  return drizzle(neon(databaseUrl), { schema });
}

export type DbType = ReturnType<typeof createDatabase>;

let database: DbType | null = null;

export function getDb(): DbType {
  database ??= createDatabase();
  return database;
}
