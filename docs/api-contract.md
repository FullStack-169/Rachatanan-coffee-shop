# ข้อตกลง API (API Contract) - Campus Coffee Queue (บทที่ 4)

## 1. ดึงรายการเครื่องดื่มทั้งหมด

- **Endpoint:** `GET /api/drinks`
- **Headers:** `Accept: application/json`
- **สำเร็จ (200 OK)**



```json
{
  "data": [
    { "id": "latte-iced", "name": "ลาเต้เย็น (Iced Latte)", "price": 75, "available": true }
  ]
}
```


## 2. ดึงรายการคิวคำสั่งซื้อ

* **Endpoint:** GET /api/orders
* **สำเร็จ (200 OK):** คืนรายการคำสั่งซื้อทั้งหมด (หากไม่มีคิว คืน "data": [] พร้อมสถานะ 200)
* 

## 3. สร้างคำสั่งซื้อใหม่

* **Endpoint:** POST /api/orders
* **Headers:** Content-Type: application/json
* ข้อมูลที่ส่ง (Request Body):

```json
{
  "drinkId": "latte-iced",
  "customerName": "มะลิ",
  "sweetness": 50
}
```


* **สำเร็จ (201 Created):**

```json
{
  "data": {
    "id": 1,
    "queueNumber": 1,
    "drinkId": "latte-iced",
    "customerName": "มะลิ",
    "sweetness": 50,
    "status": "received",
    "createdAt": "2026-12-10T15:50:00.000Z"
  }
}
```


* **ข้อมูลผิดกติกา (422 Unprocessable Entity - RFC 9457 Problem Details):**

```json
{
  "type": "https://campus-coffee.local/problems/validation",
  "title": "ข้อมูลไม่ผ่านการตรวจสอบ",
  "status": 422,
  "errors": {
    "customerName": ["กรอกชื่อผู้รับแก้วอย่างน้อย 2 ตัวอักษร"]
  }
}
```
