import { coffeeService } from "../services/coffee.service.js";

export const coffeeController = {
  async getDrinks(req, res, next) {
    try {
      const drinks = await coffeeService.listDrinks();
      res.status(200).json({ data: drinks });
    } catch (err) {
      next(err);
    }
  },

  async getOrders(req, res, next) {
    try {
      const orders = await coffeeService.listOrders();
      res.status(200).json({ data: orders });
    } catch (err) {
      next(err);
    }
  },

  async postOrder(req, res, next) {
    try {
      const created = await coffeeService.placeOrder(req.body);
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  }
};