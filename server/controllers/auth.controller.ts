import type { CookieOptions, Request, Response } from "express";
import * as auth from "../services/auth.service.ts";
import { TOKEN_TTL_SECONDS } from "../token.ts";

const COOKIE_FLAGS: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const AUTH_COOKIE: CookieOptions = {
  ...COOKIE_FLAGS,
  maxAge: TOKEN_TTL_SECONDS * 1000,
};

export async function register(req: Request, res: Response): Promise<void> {
  const { email, displayName, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  if (displayName !== undefined && (typeof displayName !== "string" || displayName.trim().length > 254)) {
    res.status(400).json({ error: "Имя должно быть строкой не длиннее 254 символов" });
    return;
  }
  const user = await auth.register(normalizedEmail, displayName?.trim() || normalizedEmail, password);
  if (user === null) {
    res.status(409).json({ error: "Такая почта уже зарегистрирована" });
    return;
  }
  res.status(201).json(user);
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  const result = await auth.login(email.trim().toLowerCase(), password);
  if (!result) {
    res.status(401).json({ error: "Неверная почта или пароль" });
    return;
  }
  res.cookie("token", result.token, AUTH_COOKIE);
  res.json(result.user);
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie("token", COOKIE_FLAGS);
  res.status(204).end();
}
