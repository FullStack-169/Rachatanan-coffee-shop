// สร้างไฟล์ใหม่ใน `frontend/scripts/api-client.js` เพื่อแยกชั้นการสื่อสารผ่าน HTTP ออกจากโค้ดหน้าจอ (ตามบทที่ 4.11–4.12):

const API_BASE_URL = "http://localhost:3000/api";

// คลาสจัดการข้อผิดพลาดจาก HTTP (แยกออกจาก Network Error ตามบทที่ 4.11)
class HttpError extends Error {
  constructor(status, problem) {
    super(problem.title || `HTTP Error ${status}`);
    this.status = status;
    this.problem = problem;
  }
}

async function readProblem(response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json") || contentType.includes("application/problem+json")) {
    return response.json();
  }
  return { title: await response.text() };
}

// ฟังก์ชันดึงรายการคิว (รองรับ AbortController สำหรับยกเลิกคำขอที่ล้าสมัย)
export async function listOrders({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    headers: { Accept: "application/json" },
    signal
  });

  if (!response.ok) {
    const problem = await readProblem(response);
    throw new HttpError(response.status, problem);
  }

  return response.json();
}

// ฟังก์ชันส่งคำสั่งซื้อใหม่ (POST /api/orders)
export async function createOrder(draft, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(draft),
    signal
  });

  if (!response.ok) {
    const problem = await readProblem(response);
    throw new HttpError(response.status, problem);
  }

  return response.json();
}