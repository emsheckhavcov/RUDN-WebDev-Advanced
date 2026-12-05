import type { Request, Response } from "express";
import { currentUser } from "../middleware/requireAuth.ts";
import {
  createCard,
  deleteCard,
  getAllCards,
  updateCardDone,
} from "../services/cards.service.ts";

function parseCardId(value: unknown): number | undefined {
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) return undefined;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? id : undefined;
}

export async function getCards(req: Request, res: Response): Promise<void> {
  const value = req.query.hideDone;
  if (value !== undefined && value !== "true" && value !== "false") {
    res.status(400).json({ error: "hideDone должен быть равен true или false" });
    return;
  }
  res.json(await getAllCards(value === "true"));
}

export async function postCard(req: Request, res: Response): Promise<void> {
  const { title } = req.body;
  const newCard = await createCard(title, currentUser(req).id);
  res.status(201).json(newCard);
}

export async function removeCard(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseCardId(req.params.id);
  if (id === undefined) {
    res.status(400).json({ error: "Некорректный id карточки" });
    return;
  }
  const result = await deleteCard(id, currentUser(req));
  if (result === "forbidden") {
    res.status(403).json({ error: "Удалять можно только свои карточки" });
    return;
  }
  if (result === "not-found") {
    res.status(404).json({ error: `Карточка с id "${id}" не найдена` });
    return;
  }

  res.status(204).end();
}

export async function patchCardDone(
  req: Request,
  res: Response,
): Promise<void> {
  const id = parseCardId(req.params.id);
  if (id === undefined) {
    res.status(400).json({ error: "Некорректный id карточки" });
    return;
  }
  const { isDone } = req.body;
  const result = await updateCardDone(id, isDone, currentUser(req));
  if (result.status === "forbidden") {
    res.status(403).json({ error: "Отмечать можно только свои карточки" });
    return;
  }
  if (result.status === "not-found") {
    res.status(404).json({ error: `Карточка с id "${id}" не найдена` });
    return;
  }

  if (result.status === "ok") res.status(200).json(result.card);
}
