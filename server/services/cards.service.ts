import type { Card } from "../types/card.ts";
import * as cards from "../repositories/cards.repository.ts";

export async function getAllCards(hideDone: boolean): Promise<Card[]> {
  return cards.findAll(hideDone);
}

export async function createCard(title: string, ownerId: number): Promise<Card> {
  return cards.insert(title.trim(), ownerId);
}

export async function deleteCard(id: number): Promise<boolean> {
  return cards.remove(id);
}

export async function updateCardDone(
  id: number,
  isDone: boolean,
): Promise<Card | undefined> {
  return cards.setDone(id, isDone);
}
