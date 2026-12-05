import request from "supertest";
import { expect } from "vitest";
import { app } from "../app.ts";
import type { Card } from "../types/card.ts";

type BrowserSession = ReturnType<typeof request.agent>;

export const anna = { email: "anna@example.com", password: "qwerty123" };
export const boris = { email: "boris@example.com", password: "qwerty123" };

export async function login(
  session: BrowserSession,
  credentials: { email: string; password: string },
): Promise<void> {
  const response = await session.post("/auth/login").send(credentials).expect(200);
  expect(response.body.email).toBe(credentials.email);
}

export async function readCards(): Promise<Card[]> {
  const response = await request(app).get("/cards").expect(200);
  expect(Array.isArray(response.body)).toBe(true);
  return response.body;
}

export async function cardByTitle(title: string): Promise<Card> {
  const card = (await readCards()).find((item) => item.title === title);
  if (!card) throw new Error(`В ответе /cards нет карточки «${title}»`);
  return card;
}
