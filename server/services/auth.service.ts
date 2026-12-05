import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import * as users from "../repositories/users.repository.ts";
import { createToken } from "../token.ts";
import type { User } from "../types/user.ts";

const SALT_ROUNDS = 10;
// Для неизвестной почты тоже выполняется сравнение с bcrypt.
const dummyHash = bcrypt.hash(randomBytes(32).toString("hex"), SALT_ROUNDS);

export async function register(email: string, displayName: string, password: string): Promise<User | null> {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  return users.insert(email, displayName, passwordHash);
}

export async function login(
  email: string,
  password: string,
): Promise<{ user: User; token: string } | null> {
  const credentials = await users.findByEmailWithHash(email);
  const matches = await bcrypt.compare(password, credentials?.passwordHash ?? await dummyHash);
  if (!credentials || !matches) return null;
  const { user } = credentials;
  return { user, token: createToken(Number(user.id), user.role) };
}
