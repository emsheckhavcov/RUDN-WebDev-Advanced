import { readFile } from "node:fs/promises";
import { pool } from "../db/pool.ts";

export async function resetDb(): Promise<void> {
  const [schema, seed] = await Promise.all([
    readFile(new URL("../db/schema.sql", import.meta.url), "utf8"),
    readFile(new URL("../db/seed.sql", import.meta.url), "utf8"),
  ]);
  const client = await pool.connect();
  try {
    const { rows } = await client.query<{ name: string }>("SELECT current_database() AS name");
    if (rows[0]?.name !== "kanban_test") {
      throw new Error("Сброс запрещён: PostgreSQL подключён не к kanban_test.");
    }

    await client.query("BEGIN");
    try {
      await client.query(schema);
      await client.query(seed);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  } finally {
    client.release();
  }
}
