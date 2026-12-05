import type { Card } from "../types/card.ts";
import * as cards from "../repositories/cards.repository.ts";

// Временно, до темы 6: пока входа нет, все карточки создаёт один и тот же пользователь.
// Это id пользователя из seed.sql — после npm run db:reset он всегда равен 1.
const CURRENT_USER_ID = 1;

export async function getAllCards(hideDone: boolean): Promise<Card[]> {
  return cards.findAll(hideDone);
}

export async function createCard(title: string): Promise<Card> {
  return cards.insert(title.trim(), CURRENT_USER_ID);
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
