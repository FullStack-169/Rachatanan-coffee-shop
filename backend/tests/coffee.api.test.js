import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { pool } from "../src/db/pool.js";

const app = createApp();
const STAFF_KEY = process.env.STAFF_API_KEY || "barista-secret-2026";

describe("Campus Coffee REST API Integration Tests", () => {
  let createdOrderId;

  after(async () => {
    if (createdOrderId) {
      await pool.query("DELETE FROM orders WHERE id = $1", [createdOrderId]);
    }
    await pool.end();
  });

  it("GET /api/health - ควรตอบกลับสถานะ 200 ok", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
  });

  it("GET /api/drinks - ควรคืนค่ารายการเครื่องดื่มเป็น Array", async () => {
    const res = await request(app).get("/api/drinks");
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length > 0);
  });

  it("POST /api/orders - ควรปฏิเสธด้วย 422 หากข้อมูลไม่ผ่านการตรวจสอบ", async () => {
    const res = await request(app)
      .post("/api/orders")
      .send({
        customerName: "ก",
        drinkId: "espresso-hot",
        sweetness: 150
      });

    assert.equal(res.status, 422);
    assert.equal(res.body.status, 422);
    assert.ok(res.body.errors.customerName);
    assert.ok(res.body.errors.sweetness);
  });

  it("POST /api/orders - ควรสร้างคำสั่งซื้อสำเร็จด้วย 201 เมื่อข้อมูลถูกต้อง", async () => {
    const res = await request(app)
      .post("/api/orders")
      .send({
        customerName: "ทดสอบอัตโนมัติ",
        drinkId: "espresso-hot",
        sweetness: 50
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.customerName, "ทดสอบอัตโนมัติ");
    assert.equal(res.body.data.status, "received");
    createdOrderId = res.body.data.id;
  });

  it("PATCH /api/orders/:id/status - ควรปฏิเสธด้วย 401 หากไม่มีรหัสพนักงาน", async () => {
    const res = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .send({ status: "preparing" });

    assert.equal(res.status, 401);
  });

  it("PATCH /api/orders/:id/status - ควรอัปเดตสถานะสำเร็จด้วย 200 เมื่อส่ง x-api-key ถูกต้อง", async () => {
    const res = await request(app)
      .patch(`/api/orders/${createdOrderId}/status`)
      .set("x-api-key", STAFF_KEY)
      .send({ status: "preparing" });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, "preparing");
  });
});