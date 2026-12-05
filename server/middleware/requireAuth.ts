import type { Request, RequestHandler } from "express";
import { readToken } from "../token.ts";
import type { AuthUser } from "../types/user.ts";

export const requireAuth: RequestHandler = (req, res, next) => {
  const token: unknown = req.cookies?.token;
  if (typeof token !== "string" || !token) {
    res.status(401).json({ error: "Нужен вход в приложение" });
    return;
  }

  try {
    const payload = readToken(token);
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch {
    res.status(401).json({ error: "Нужен вход в приложение" });
    return;
  }

  next();
};

export function currentUser(req: Request): AuthUser {
  if (!req.user) throw new Error("На маршруте не вызван requireAuth");
  return req.user;
}
