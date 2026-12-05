import { describe, expect, it } from "vitest";
import { createToken, readToken } from "../token.ts";

describe("JWT", () => {
  it("сохраняет id пользователя и его роль в подписанном токене", () => {
    const token = createToken(7, "moderator");
    expect(readToken(token)).toEqual({ sub: "7", role: "moderator" });
  });

  it("отклоняет значение, которое не является подписанным токеном", () => {
    expect(() => readToken("not-a-token")).toThrow();
  });
});
