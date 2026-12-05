import cookieParser from "cookie-parser";
import express, { type ErrorRequestHandler } from "express";
import { authRouter } from "./routes/auth.routes.ts";
import cardsRouter from "./routes/cards.routes.ts";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/cards", cardsRouter);
app.use("/auth", authRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  // Ошибка разбора JSON может содержать исходное тело запроса с паролем.
  if (error?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Некорректный JSON" });
    return;
  }
  if (error?.type === "entity.too.large") {
    res.status(413).json({ error: "Слишком большой запрос" });
    return;
  }
  console.error("Необработанная ошибка сервера");
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
};

app.use(errorHandler);

app.listen(3001, () => {
  console.log("http://localhost:3001");
});
