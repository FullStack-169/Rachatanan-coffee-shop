import { pool } from "../../db/pool.js";

function mapOrderRow(row) {
  return {
    id: row.id,
    queueNumber: row.queue_number,
    drinkId: row.drink_id,
    customerName: row.customer_name,
    sweetness: row.sweetness,
    status: row.status,
    createdAt: row.created_at
  };
}

export const coffeeRepository = {
  async findAllDrinks() {
    const result = await pool.query(
      "SELECT id, name, description, price, available FROM drinks ORDER BY price ASC, name ASC"
    );
    return result.rows;
  },

  async findDrinkById(id) {
    const result = await pool.query(
      "SELECT id, name, description, price, available FROM drinks WHERE id = $1",
      [id]
    );
    return result.rows[0] ?? null;
  },

  async findAllOrders() {
    const result = await pool.query(
      "SELECT id, queue_number, drink_id, customer_name, sweetness, status, created_at FROM orders ORDER BY queue_number ASC"
    );
    return result.rows.map(mapOrderRow);
  },

  async createOrder({ drinkId, customerName, sweetness }) {
    const result = await pool.query(
      `INSERT INTO orders (drink_id, customer_name, sweetness)
       VALUES ($1, $2, $3)
       RETURNING id, queue_number, drink_id, customer_name, sweetness, status, created_at`,
      [drinkId, customerName, sweetness]
    );
    return mapOrderRow(result.rows[0]);
  },

  async updateOrderStatus(id, status) {
    const result = await pool.query(
      `UPDATE orders
       SET status = $1
       WHERE id = $2
       RETURNING id, queue_number, drink_id, customer_name, sweetness, status, created_at`,
      [status, id]
    );
    return result.rows[0] ? mapOrderRow(result.rows[0]) : null;
  }
};