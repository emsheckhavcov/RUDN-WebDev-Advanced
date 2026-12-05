import type { RequestHandler } from "express";

export const validateCredentials: RequestHandler = (req, res, next) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email.trim())) {
    res.status(400).json({ error: "Укажи корректный email" });
    return;
  }
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    res.status(400).json({ error: "Пароль должен содержать не менее 8 символов и не более 72 байт" });
    return;
  }
  next();
};
