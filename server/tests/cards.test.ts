import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { pool } from "../db/pool.ts";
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
});
