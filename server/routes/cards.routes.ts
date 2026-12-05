import { Router } from "express";
import {
  getCards,
  patchCardDone,
  postCard,
  removeCard,
} from "../controllers/cards.controller.ts";
import { requireAuth } from "../middleware/requireAuth.ts";
import validateCardDone from "../middleware/validateCardDone.ts";
import validateNewCard from "../middleware/validateNewCard.ts";

const cardsRouter = Router();

cardsRouter.get("/", getCards);
cardsRouter.post("/", requireAuth, validateNewCard, postCard);
cardsRouter.patch("/:id", requireAuth, validateCardDone, patchCardDone);
cardsRouter.delete("/:id", requireAuth, removeCard);

export default cardsRouter;
