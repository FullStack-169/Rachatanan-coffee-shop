const drinks = [
  { id: "espresso-hot", name: "เอสเปรสโซ (Espresso)", description: "กาแฟเข้มข้นสกัดสดใหม่", price: 60, available: true },
  { id: "americano-iced", name: "อเมริกาโนเย็น (Iced Americano)", description: "เอสเปรสโซ 2 ช็อต ผสมน้ำเย็น", price: 65, available: true },
  { id: "latte-iced", name: "ลาเต้เย็น (Iced Latte)", description: "เอสเปรสโซ นมสด และน้ำแข็ง", price: 75, available: true },
  { id: "cappuccino-hot", name: "คาปูชิโน (Cappuccino)", description: "กาแฟรสนุ่มพร้อมฟองนมละเอียด", price: 75, available: true },
  { id: "thai-tea-iced", name: "ชาไทยเย็น (Iced Thai Tea)", description: "ชาไทยสูตรเข้มข้น หอมหวานมัน", price: 60, available: false }
];

const orders = [];
let nextId = 1;

export const coffeeRepository = {
  async findAllDrinks() {
    return drinks;
  },

  async findDrinkById(id) {
    return drinks.find((d) => d.id === id) ?? null;
  },

  async findAllOrders() {
    return orders;
  },

  async createOrder({ drinkId, customerName, sweetness }) {
    const newOrder = {
      id: nextId,
      queueNumber: nextId,
      drinkId,
      customerName,
      sweetness,
      status: "received",
      createdAt: new Date().toISOString()
    };
    nextId += 1;
    orders.push(newOrder);
    return newOrder;
  }
};