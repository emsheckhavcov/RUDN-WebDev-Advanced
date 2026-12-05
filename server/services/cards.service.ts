import type { Card } from "../types/card.ts";
import type { AuthUser } from "../types/user.ts";
import * as cards from "../repositories/cards.repository.ts";

type AccessFailure = "not-found" | "forbidden";
type DeleteResult = "ok" | AccessFailure;
type UpdateDoneResult = { status: "ok"; card: Card } | { status: AccessFailure };

export async function getAllCards(hideDone: boolean): Promise<Card[]> {
  return cards.findAll(hideDone);
}

export async function createCard(title: string, ownerId: number): Promise<Card> {
  return cards.insert(title.trim(), ownerId);
}

async function checkWriteAccess(id: number, user: AuthUser): Promise<"ok" | AccessFailure> {
  const ownerId = await cards.findOwnerId(id);
  if (ownerId === null) return "not-found";
  return ownerId === user.id || user.role === "moderator" ? "ok" : "forbidden";
}

export async function deleteCard(id: number, user: AuthUser): Promise<DeleteResult> {
  const access = await checkWriteAccess(id, user);
  if (access !== "ok") return access;
  return (await cards.remove(id)) ? "ok" : "not-found";
}

export async function updateCardDone(
  id: number,
  isDone: boolean,
  user: AuthUser,
): Promise<UpdateDoneResult> {
  const access = await checkWriteAccess(id, user);
  if (access !== "ok") return { status: access };
  const card = await cards.setDone(id, isDone);
  return card ? { status: "ok", card } : { status: "not-found" };
}
