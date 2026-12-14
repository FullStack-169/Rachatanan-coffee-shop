# Campus Coffee Queue (ระบบสั่งเครื่องดื่มและติดตามคิว)

ผู้จัดทำ : นายรชตนันท์ นำสินจรรยาสุข

เลขทะเบียน : 6809700088

เว็บแอปพลิเคชัน Full-Stack สำหรับสั่งเครื่องดื่มและติดตามสถานะคิวแบบเรียลไทม์ พัฒนาด้วยสถาปัตยกรรม 3-Tier (React + Node.js/Express + PostgreSQL)

## โครงสร้างโปรเจกต์

- `frontend/` — React (Vite) แยกตาม Feature (`drinks`, `orders`) และ Service Layer
- `backend/` — Node.js + Express แยกโครงสร้าง 4 ชั้น (`routes`, `controllers`, `services`, `repositories`)
- `docker-compose.yml` — คอนเทนเนอร์ฐานข้อมูล PostgreSQL 17 พร้อม Volume เก็บข้อมูลถาวร


## ขั้นตอนการติดตั้งและรันระบบ

### 1. เปิดฐานข้อมูล PostgreSQL ด้วย Docker

```bash
docker compose up -d
```



### 2. ตั้งค่าและรัน Backend (พอร์ต 3000)

```Bash
   cd backend
   npm install
   cp ../.env.example .env
   npm run dev
```


### 3. ตั้งค่าและรัน Frontend (พอร์ต 5173)

```Bash
   cd frontend
   npm install
   npm run dev
```


### 4. การรันชุดทดสอบอัตโนมัติ (Backend Integration Tests)

```Bash
   cd backend
   npm test
```
