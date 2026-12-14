import crypto from "node:crypto";
import { ProblemError } from "../errors/ProblemError.js";

function safeCompare(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function requireStaff(req, res, next) {
  const expectedKey = process.env.STAFF_API_KEY;
  const providedKey = req.header("x-api-key");

  if (!expectedKey || !providedKey || !safeCompare(providedKey, expectedKey)) {
    return next(
      new ProblemError({
        type: "https://campus-coffee.local/problems/unauthorized",
        status: 401,
        title: "ไม่มีสิทธิ์เข้าถึงส่วนจัดการของพนักงาน",
        detail: "กรุณาระบุรหัสผ่านพนักงาน (x-api-key) ที่ถูกต้อง"
      })
    );
  }

  req.staffRole = "barista";
  return next();
}