import { useState, useEffect } from "react";
import { SearchForm } from "../features/menu/SearchForm";
import { DrinkList } from "../features/menu/DrinkList";
import { OrderForm } from "../features/orders/OrderForm";
import { QueueBoard } from "../features/orders/QueueBoard";
import { fetchDrinks, fetchOrders, submitOrder, updateOrderStatus } from "../services/orders.api";

const FALLBACK_DRINKS = [
  { id: "espresso-hot", name: "เอสเปรสโซ (Espresso)", description: "กาแฟเข้มข้นสกัดสดใหม่", price: 60, available: true },
  { id: "americano-iced", name: "อเมริกาโนเย็น (Iced Americano)", description: "เอสเปรสโซ 2 ช็อต ผสมน้ำเย็น", price: 65, available: true },
  { id: "latte-iced", name: "ลาเต้เย็น (Iced Latte)", description: "เอสเปรสโซ นมสด และน้ำแข็ง", price: 75, available: true },
  { id: "cappuccino-hot", name: "คาปูชิโน (Cappuccino)", description: "กาแฟรสนุ่มพร้อมฟองนมละเอียด", price: 75, available: true },
  { id: "thai-tea-iced", name: "ชาไทยเย็น (Iced Thai Tea)", description: "ชาไทยสูตรเข้มข้น หอมหวานมัน", price: 60, available: false }
];

export default function App() {
  const [drinks, setDrinks] = useState(FALLBACK_DRINKS);
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedDrink, setSelectedDrink] = useState(null);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [apiNotice, setApiNotice] = useState("");

  // ดึงข้อมูลเมนูและคิวจาก API ตอนเปิดหน้าเว็บ (ใช้ AbortController ตามบทที่ 6.7)
  useEffect(() => {
    const controller = new AbortController();

    async function loadInitialData() {
      try {
        const [drinksRes, ordersRes] = await Promise.all([
          fetchDrinks({ signal: controller.signal }),
          fetchOrders({ signal: controller.signal })
        ]);
        if (drinksRes?.data) setDrinks(drinksRes.data);
        if (ordersRes?.data) setOrders(ordersRes.data);
        setApiNotice("");
      } catch (err) {
        if (err.name === "AbortError") return;
        setApiNotice("ยังไม่ได้เชื่อมต่อเซิร์ฟเวอร์ Backend (พอร์ต 3000)");
      } finally {
        setLoadingQueue(false);
      }
    }

    loadInitialData();
    return () => controller.abort();
  }, []);

  // ส่งคำสั่งซื้อไปที่ API (หรือจำลองสร้างคิวถ้า Backend ยังไม่เปิด)
  async function handleCreateOrder(draft) {
    try {
      const response = await submitOrder(draft);
      const created = response.data;
      setOrders((prev) => [...prev, created]);
      return created;
    } catch (err) {
      // ถ้าเป็น Error 422 จากเซิร์ฟเวอร์ ให้โยนกลับไปแสดงที่ฟอร์ม
      if (err.status) throw err;

      // กรณี Backend ยังไม่รัน ให้จำลองสร้างคิวใน React เพื่อให้ทดสอบ UI ได้
      const mockOrder = {
        id: Date.now(),
        queueNumber: orders.length + 1,
        ...draft,
        status: "received (local preview)"
      };
      setOrders((prev) => [...prev, mockOrder]);
      return mockOrder;
    }
  }

  async function handleAdvanceStatus(orderId, nextStatus, staffKey) {
    const response = await updateOrderStatus(orderId, nextStatus, staffKey);
    const updated = response.data;
    setOrders((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  }

  const visibleDrinks = drinks.filter((drink) =>
    drink.name.toLocaleLowerCase("th").includes(query.trim().toLocaleLowerCase("th"))
  );

  return (
    <div>
      <header className="site-header">
        <div>
          <h1>Campus Coffee Queue</h1>
          <p>ระบบสั่งกาแฟในมหาวิทยาลัย</p>
        </div>
      </header>

      <main className="container">
        <section aria-labelledby="menu-title">
          <h2 id="menu-title">รายการเครื่องดื่ม</h2>
          <SearchForm query={query} onQueryChange={setQuery} />
          <DrinkList drinks={visibleDrinks} onSelect={setSelectedDrink} />
        </section>

        <OrderForm
          key={selectedDrink?.id ?? "none"}
          drinks={drinks}
          selectedDrink={selectedDrink}
          onCreateOrder={handleCreateOrder}
        />

        <QueueBoard
         orders={orders}
         drinks={drinks}
         loading={loadingQueue}
         error={apiNotice}
         onAdvanceStatus={handleAdvanceStatus}
        />
      </main>
    </div>
  );
}