CREATE TABLE IF NOT EXISTS drinks (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  queue_number SERIAL NOT NULL,
  drink_id VARCHAR(50) NOT NULL REFERENCES drinks(id),
  customer_name VARCHAR(100) NOT NULL CHECK (char_length(trim(customer_name)) >= 2),
  sweetness INTEGER NOT NULL CHECK (sweetness >= 0 AND sweetness <= 100),
  status VARCHAR(30) NOT NULL DEFAULT 'received',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO drinks (id, name, description, price, available) VALUES
  ('espresso-hot', 'เอสเปรสโซ (Espresso)', 'กาแฟเข้มข้นสกัดสดใหม่', 60, TRUE),
  ('americano-iced', 'อเมริกาโนเย็น (Iced Americano)', 'เอสเปรสโซ 2 ช็อต ผสมน้ำเย็น', 65, TRUE),
  ('latte-iced', 'ลาเต้เย็น (Iced Latte)', 'เอสเปรสโซ นมสด และน้ำแข็ง', 75, TRUE),
  ('cappuccino-hot', 'คาปูชิโน (Cappuccino)', 'กาแฟรสนุ่มพร้อมฟองนมละเอียด', 75, TRUE),
  ('thai-tea-iced', 'ชาไทยเย็น (Iced Thai Tea)', 'ชาไทยสูตรเข้มข้น หอมหวานมัน', 60, FALSE)
ON CONFLICT (id) DO NOTHING;