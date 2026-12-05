import type { Request, Response } from "express";
import * as auth from "../services/auth.service.ts";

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
