import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Укажи DATABASE_URL в server/.env");
}

export const pool = new Pool({ connectionString });
