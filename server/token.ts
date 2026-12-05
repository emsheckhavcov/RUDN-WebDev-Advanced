import jwt from "jsonwebtoken";
import type { Role } from "./types/user.ts";

export const TOKEN_TTL_SECONDS = 2 * 60 * 60;
const configuredSecret = process.env.JWT_SECRET;

if (!configuredSecret || Buffer.byteLength(configuredSecret, "utf8") < 32) {
  throw new Error("Укажи случайный JWT_SECRET длиной не менее 32 байт в server/.env");
}

const secret: string = configuredSecret;
export type TokenPayload = { sub: string; role: Role };

export function createToken(userId: number, role: Role): string {
  return jwt.sign({ role }, secret, {
    algorithm: "HS256",
    subject: String(userId),
    expiresIn: TOKEN_TTL_SECONDS,
  });
}

export function readToken(token: string): TokenPayload {
  const payload = jwt.verify(token, secret, {
    algorithms: ["HS256"],
    maxAge: TOKEN_TTL_SECONDS,
  });
  if (
    typeof payload === "string" ||
    typeof payload.exp !== "number" ||
    typeof payload.sub !== "string" ||
    !/^[1-9][0-9]*$/.test(payload.sub) ||
    Number(payload.sub) > 2_147_483_647 ||
    (payload.role !== "user" && payload.role !== "moderator")
  ) {
    throw new Error("Некорректные данные токена");
  }
  return { sub: payload.sub, role: payload.role };
}
