import { Router } from "express";
import { coffeeController } from "../controllers/coffee.controller.js";

const router = Router();

router.get("/drinks", coffeeController.getDrinks);
router.get("/orders", coffeeController.getOrders);
router.post("/orders", coffeeController.postOrder);

export default router;