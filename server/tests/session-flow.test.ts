import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { pool } from "../db/pool.ts";
import { cardByTitle, login, readCards } from "./helpers.ts";
import { resetDb } from "./resetDb.ts";

beforeEach(resetDb);
afterAll(() => pool.end());

describe("Путь пользователя", () => {
  it("проходит от регистрации и входа до своей карточки и выхода", async () => {
    const session = request.agent(app);
    const credentials = { email: "scenario@example.com", password: "scenario123" };
    const draft = { title: "Карточка нового участника" };

    const registration = await session.post("/auth/register").send(credentials).expect(201);
    expect(registration.body).toMatchObject({ email: credentials.email, role: "user" });
    await session.post("/cards").send(draft).expect(401);

    await login(session, credentials);
    const created = await session.post("/cards").send(draft).expect(201);
    expect(created.body.title).toBe(draft.title);
    expect(await readCards()).toContainEqual(created.body);

    const other = await cardByTitle("Подключить доску к серверу");
    await session.delete(`/cards/${other.id}`).expect(403);
    expect(await readCards()).toContainEqual(other);
    await session.delete(`/cards/${created.body.id}`).expect(204);
    expect(await readCards()).not.toContainEqual(created.body);

    await session.post("/auth/logout").expect(204);
    await session.post("/cards").send(draft).expect(401);
    expect((await readCards()).some((card) => card.title === draft.title)).toBe(false);
  });
});
