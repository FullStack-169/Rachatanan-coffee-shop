import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import coffeeRoutes from "./routes/coffee.routes.js";
import { ProblemError } from "./errors/ProblemError.js";

export function createApp() {
  const app = express();

  // 1. ตั้งค่า HTTP Security Headers
  app.use(helmet());

  // 2. จำกัดอัตราการยิง API (ป้องกันการยิงรัวจนระบบล่ม)
  const apiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 นาที
    max: 120, // สูงสุด 120 ครั้งต่อนาทีต่อ IP
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      type: "https://campus-coffee.local/problems/rate-limit",
      title: "ส่งคำขอถี่เกินไป",
      status: 429,
      detail: "กรุณารอสักครู่แล้วลองใหม่อีกครั้ง"
    }
  });
  app.use("/api", apiLimiter);

  // 3. อนุญาตเฉพาะ Frontend พอร์ต 5173
  app.use(cors({ origin: "http://localhost:5173" }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api", coffeeRoutes);

  app.use((req, res) => {
    res.status(404).type("application/problem+json").json({
      type: "https://campus-coffee.local/problems/not-found",
      title: "ไม่พบเส้นทาง API ที่ร้องขอ",
      status: 404,
      detail: `ไม่พบ ${req.method} ${req.originalUrl}`
    });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof ProblemError) {
      return res.status(err.status).type("application/problem+json").json({
        type: err.type,
        title: err.title,
        status: err.status,
        detail: err.detail,
        ...(err.errors ? { errors: err.errors } : {})
      });
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).type("application/problem+json").json({
        type: "https://campus-coffee.local/problems/invalid-json",
        title: "รูปแบบข้อมูล JSON ไม่ถูกต้อง",
        status: 400
      });
    }

    console.error("Unexpected Server Error:", err);
    return res.status(500).type("application/problem+json").json({
      type: "https://campus-coffee.local/problems/internal-error",
      title: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
      status: 500
    });
  });

  return app;
}