import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

function readTestConfig(): Record<string, string> {
  try {
    return parseEnv(readFileSync(new URL("../.env.test", import.meta.url), "utf8"));
  } catch {
    throw new Error("Создай server/.env.test с отдельной базой kanban_test и тестовым JWT_SECRET.");
  }
}

function isTestDatabase(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return ["postgres:", "postgresql:"].includes(url.protocol)
      && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
      && url.pathname === "/kanban_test"
      && url.search === ""
      && url.hash === "";
  } catch {
    return false;
  }
}

const { DATABASE_URL, JWT_SECRET } = readTestConfig();

if (!isTestDatabase(DATABASE_URL)) {
  throw new Error("Тесты запущены не на локальной базе kanban_test — прогон остановлен.");
}

if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, "utf8") < 32) {
  throw new Error("В server/.env.test нужен отдельный JWT_SECRET длиной не менее 32 байт.");
}

// Значения рабочего .env или внешнего окружения не должны подменить тестовые.
process.env.DATABASE_URL = DATABASE_URL;
process.env.JWT_SECRET = JWT_SECRET;
process.env.NODE_ENV = "test";
