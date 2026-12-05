import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { pool } from "../db/pool.ts";
import { anna, boris, cardByTitle, login, readCards } from "./helpers.ts";
import { resetDb } from "./resetDb.ts";

beforeEach(resetDb);
afterAll(() => pool.end());

describe("API карточек", () => {
  it("без входа показывает три начальные карточки", async () => {
    const response = await request(app).get("/cards").expect(200);
    expect(response.body).toHaveLength(3);
    expect(response.body.map((card: { title: string }) => card.title)).toEqual([
      "Спроектировать структуру доски",
      "Подключить доску к серверу",
      "Добавить фильтр выполненных карточек",
    ]);
  });

  it("оставляет доступным публичный фильтр невыполненных карточек", async () => {
    const response = await request(app).get("/cards?hideDone=true").expect(200);
    expect(response.body).toHaveLength(2);
    expect(response.body.map((card: { isDone: boolean }) => card.isDone)).toEqual([false, false]);
  });

  it("отклоняет создание без cookie: 401", async () => {
    await request(app).post("/cards").send({ title: "Нельзя создать" }).expect(401);
    expect((await readCards()).some((card) => card.title === "Нельзя создать")).toBe(false);
  });

  it("создаёт запрошенную карточку после входа: 201", async () => {
    const session = request.agent(app);
    await login(session, anna);
    const response = await session.post("/cards").send({ title: "Новая карточка" }).expect(201);
    expect(response.body).toMatchObject({
      id: expect.any(String),
      title: "Новая карточка",
      isDone: false,
      isUrgent: false,
    });
  });

  it("отклоняет удаление без cookie: 401", async () => {
    const card = await cardByTitle("Спроектировать структуру доски");
    await request(app).delete(`/cards/${card.id}`).expect(401);
    expect((await readCards()).some((item) => item.id === card.id)).toBe(true);
  });

  it("позволяет владельцу удалить свою карточку: 204", async () => {
    const session = request.agent(app);
    await login(session, anna);
    const card = await cardByTitle("Спроектировать структуру доски");
    await session.delete(`/cards/${card.id}`).expect(204);
    expect((await readCards()).some((item) => item.id === card.id)).toBe(false);
  });

  it("не удаляет чужую карточку при 403", async () => {
    const session = request.agent(app);
    await login(session, anna);
    const card = await cardByTitle("Подключить доску к серверу");
    await session.delete(`/cards/${card.id}`).expect(403);
    expect(await readCards()).toContainEqual(card);
  });

  it("позволяет модератору удалить чужую карточку: 204", async () => {
    const session = request.agent(app);
    await login(session, boris);
    const card = await cardByTitle("Спроектировать структуру доски");
    await session.delete(`/cards/${card.id}`).expect(204);
    expect((await readCards()).some((item) => item.id === card.id)).toBe(false);
  });

  it("отвечает 404 при удалении несуществующей карточки", async () => {
    const session = request.agent(app);
    await login(session, anna);
    const response = await session.delete("/cards/999").expect(404);
    expect(response.body.error).toContain("не найдена");
  });

  it("отвечает 400 при удалении с негодным id", async () => {
    const session = request.agent(app);
    await login(session, anna);
    const response = await session.delete("/cards/abc").expect(400);
    expect(response.body.error).toContain("Некорректный id");
  });

  it("назначает владельца по токену, а не по полю запроса", async () => {
    const newcomer = { email: "newcomer@example.com", password: "newcomer123" };
    const author = request.agent(app);
    const other = request.agent(app);
    await author.post("/auth/register").send(newcomer).expect(201);
    await login(author, newcomer);
    const loginAsAnna = await other.post("/auth/login").send(anna).expect(200);
    const created = await author.post("/cards")
      .send({ title: "Автор определён по токену", ownerId: Number(loginAsAnna.body.id) })
      .expect(201);
    const path = `/cards/${created.body.id}`;
    await other.delete(path).expect(403);
    expect(await readCards()).toContainEqual(created.body);
    await author.delete(path).expect(204);
    expect(await readCards()).not.toContainEqual(created.body);
  });

  it("не меняет отметку без входа: 401", async () => {
    const card = await cardByTitle("Добавить фильтр выполненных карточек");
    await request(app).patch(`/cards/${card.id}`).send({ isDone: true }).expect(401);
    expect(await cardByTitle(card.title)).toEqual(card);
  });

  it("не меняет отметку чужой карточки обычным пользователем: 403", async () => {
    const session = request.agent(app);
    await login(session, anna);
    const card = await cardByTitle("Подключить доску к серверу");
    await session.patch(`/cards/${card.id}`).send({ isDone: true }).expect(403);
    expect(await cardByTitle(card.title)).toEqual(card);
  });
});
