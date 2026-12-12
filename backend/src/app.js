import express from "express";
import cors from "cors";
import coffeeRoutes from "./routes/coffee.routes.js";
import { ProblemError } from "./errors/ProblemError.js";

export function createApp() {
  const app = express();

  // อนุญาตให้ Frontend (พอร์ต 5173) เรียกใช้งาน API ได้
  app.use(cors({ origin: "http://localhost:5173" }));
  app.use(express.json({ limit: "100kb" }));

  // จุดตรวจสุขภาพเซิร์ฟเวอร์ (Health Check)
  app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // เส้นทาง API หลักของร้านกาแฟ
  app.use("/api", coffeeRoutes);

  // จัดการกรณีเรียก URL ที่ไม่มีอยู่จริง (404 Not Found)
  app.use((req, res) => {
    res.status(404).type("application/problem+json").json({
      type: "https://campus-coffee.local/problems/not-found",
      title: "ไม่พบเส้นทาง API ที่ร้องขอ",
      status: 404,
      detail: `ไม่พบ ${req.method} ${req.originalUrl}`
    });
  });

  // ตัวจัดการข้อผิดพลาดรวมศูนย์ (Central Error Handler)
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

    // กรณีส่ง JSON ผิดรูปแบบ (SyntaxError)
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