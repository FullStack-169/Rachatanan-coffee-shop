import { ProblemError } from "../errors/ProblemError.js";
import { coffeeRepository } from "../repositories/coffee.repository.js";

const ALLOWED_STATUSES = ["received", "preparing", "ready", "completed"];

export const coffeeService = {
  async listDrinks() {
    return coffeeRepository.findAllDrinks();
  },

  async listOrders() {
    return coffeeRepository.findAllOrders();
  },

  async placeOrder(payload) {
    const errors = {};
    const customerName = typeof payload?.customerName === "string" ? payload.customerName.trim() : "";
    const drinkId = typeof payload?.drinkId === "string" ? payload.drinkId.trim() : "";
    const sweetness = Number(payload?.sweetness);

    if (customerName.length < 2) {
      errors.customerName = ["กรอกชื่อผู้รับแก้วอย่างน้อย 2 ตัวอักษร"];
    }

    const drink = drinkId ? await coffeeRepository.findDrinkById(drinkId) : null;
    if (!drink) {
      errors.drinkId = ["ไม่พบเครื่องดื่มที่เลือกในระบบ"];
    } else if (!drink.available) {
      errors.drinkId = ["เครื่องดื่มนี้หมดชั่วคราว"];
    }

    if (!Number.isInteger(sweetness) || sweetness < 0 || sweetness > 100) {
      errors.sweetness = ["ระดับความหวานต้องเป็นจำนวนเต็มระหว่าง 0 ถึง 100"];
    }

    if (Object.keys(errors).length > 0) {
      throw new ProblemError({
        type: "https://campus-coffee.local/problems/validation",
        status: 422,
        title: "ข้อมูลไม่ผ่านการตรวจสอบ",
        detail: "กรุณาตรวจสอบข้อมูลคำสั่งซื้ออีกครั้ง",
        errors
      });
    }

    return coffeeRepository.createOrder({
      drinkId,
      customerName,
      sweetness
    });
  },

  async changeOrderStatus(orderId, status) {
    const numericId = Number(orderId);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      throw new ProblemError({
        type: "https://campus-coffee.local/problems/validation",
        status: 422,
        title: "รหัสคำสั่งซื้อไม่ถูกต้อง",
        detail: "รหัสคำสั่งซื้อต้องเป็นตัวเลขจำนวนเต็มบวก"
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      throw new ProblemError({
        type: "https://campus-coffee.local/problems/validation",
        status: 422,
        title: "สถานะคำสั่งซื้อไม่ถูกต้อง",
        detail: `สถานะต้องเป็นหนึ่งใน: ${ALLOWED_STATUSES.join(", ")}`
      });
    }

    const updated = await coffeeRepository.updateOrderStatus(numericId, status);
    if (!updated) {
      throw new ProblemError({
        type: "https://campus-coffee.local/problems/not-found",
        status: 404,
        title: "ไม่พบคำสั่งซื้อ",
        detail: `ไม่พบคำสั่งซื้อหมายเลข ID ${numericId}`
      });
    }

    return updated;
  }
};