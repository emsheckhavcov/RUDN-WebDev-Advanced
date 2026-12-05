import { DatabaseError } from "pg";
import { pool } from "../db/pool.ts";
import type { Role, User } from "../types/user.ts";

type UserRow = {
  id: number;
  email: string;
  display_name: string;
  role: Role;
};

function toUser(row: UserRow): User {
  return {
    id: String(row.id),
    email: row.email,
    displayName: row.display_name,
    role: row.role,
  };
}

export async function insert(
  email: string,
  displayName: string,
  passwordHash: string,
): Promise<User | null> {
  try {
    const result = await pool.query<UserRow>(
      `INSERT INTO users (email, display_name, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, email, display_name, role`,
      [email, displayName, passwordHash],
    );
    return toUser(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23505" && error.constraint === "users_email_key") {
      return null;
    }
    throw error;
  }
}

export async function findByEmailWithHash(
  email: string,
): Promise<{ user: User; passwordHash: string } | null> {
  const result = await pool.query<UserRow & { password_hash: string }>(
    `SELECT id, email, display_name, role, password_hash
     FROM users WHERE email = $1`,
    [email],
  );
  const row = result.rows[0];
  return row ? { user: toUser(row), passwordHash: row.password_hash } : null;
}
