import { useState } from "react";
import { SearchForm } from "../features/menu/SearchForm";
import { DrinkList } from "../features/menu/DrinkList";

const INITIAL_DRINKS = [
  { id: "espresso-hot", name: "เอสเปรสโซ (Espresso)", description: "กาแฟเข้มข้นสกัดสดใหม่", price: 60, available: true },
  { id: "americano-iced", name: "อเมริกาโนเย็น (Iced Americano)", description: "เอสเปรสโซ 2 ช็อต ผสมน้ำเย็น", price: 65, available: true },
  { id: "latte-iced", name: "ลาเต้เย็น (Iced Latte)", description: "เอสเปรสโซ นมสด และน้ำแข็ง", price: 75, available: true },
  { id: "cappuccino-hot", name: "คาปูชิโน (Cappuccino)", description: "กาแฟรสนุ่มพร้อมฟองนมละเอียด", price: 75, available: true },
  { id: "thai-tea-iced", name: "ชาไทยเย็น (Iced Thai Tea)", description: "ชาไทยสูตรเข้มข้น หอมหวานมัน", price: 60, available: false }
];

export default function App() {
  const [drinks] = useState(INITIAL_DRINKS);
  const [query, setQuery] = useState("");
  const [selectedDrink, setSelectedDrink] = useState(null);

  // คำนวณรายการที่กรองแล้วระหว่างเรนเดอร์ ไม่เก็บเป็น State ซ้ำ (บทที่ 5.6.1)
  const visibleDrinks = drinks.filter((drink) =>
    drink.name.toLocaleLowerCase("th").includes(query.trim().toLocaleLowerCase("th"))
  );

  return (
    <div>
      <header className="site-header">
        <div>
          <h1>Campus Coffee Queue</h1>
          <p>ระบบสั่งกาแฟในมหาวิทยาลัย (React Edition)</p>
        </div>
      </header>

      <main className="container">
        <section aria-labelledby="menu-title">
          <h2 id="menu-title">รายการเครื่องดื่ม</h2>
          <SearchForm query={query} onQueryChange={setQuery} />
          <DrinkList drinks={visibleDrinks} onSelect={setSelectedDrink} />
        </section>

        {selectedDrink && (
          <section className="order-section" aria-live="polite">
            <h2>เครื่องดื่มที่เลือก</h2>
            <p>
              <strong>{selectedDrink.name}</strong> — ราคา {selectedDrink.price} บาท
            </p>
            <p>{selectedDrink.description}</p>
          </section>
        )}
      </main>
    </div>
  );
}