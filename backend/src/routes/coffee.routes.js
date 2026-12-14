import { Router } from "express";
import { coffeeController } from "../controllers/coffee.controller.js";
import { requireStaff } from "../middlewares/requireStaff.js";

const router = Router();

router.get("/drinks", coffeeController.getDrinks);
router.get("/orders", coffeeController.getOrders);
router.post("/orders", coffeeController.postOrder);
router.patch("/orders/:id/status", requireStaff, coffeeController.patchOrderStatus);

export default router;