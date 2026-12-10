// 1. ข้อมูลเมนูของร้าน (ใช้ Array ของ Object ตามบทที่ 3.11)
const menu = [
  { id: "espresso-hot", name: "เอสเปรสโซ (Espresso)", price: 60, available: true },
  { id: "americano-iced", name: "อเมริกาโนเย็น (Iced Americano)", price: 65, available: true },
  { id: "latte-iced", name: "ลาเต้เย็น (Iced Latte)", price: 75, available: true },
  { id: "thai-tea-iced", name: "ชาไทยเย็น (Iced Thai Tea)", price: 60, available: true }
];

// 2. ฟังก์ชันตรวจสอบข้อมูลคำสั่งซื้อ (Pure Logic ตามบทที่ 3.10 และ 3.13)
function validateOrderDraft(draft) {
  const errors = {};

  if (!draft.customerName || draft.customerName.trim().length < 2) {
    errors.customerName = "กรุณากรอกชื่อผู้รับแก้วอย่างน้อย 2 ตัวอักษร";
  }

  const selectedDrink = menu.find((item) => item.id === draft.drinkId);
  if (!selectedDrink) {
    errors.drinkId = "กรุณาเลือกเครื่องดื่มที่มีในรายการ";
  } else if (!selectedDrink.available) {
    errors.drinkId = "เครื่องดื่มนี้หมดชั่วคราว";
  }

  const sweetness = Number(draft.sweetness);
  if (!Number.isInteger(sweetness) || sweetness < 0 || sweetness > 100) {
    errors.sweetness = "เลือกระดับความหวานตั้งแต่ 0 ถึง 100";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    drink: selectedDrink
  };
}

// 3. ฟังก์ชันคำนวณราคาส่วนลด (ตามโจทย์ปฏิบัติการบทที่ 3.9 และ 3.13)
function calculateDiscountedPrice(price, discountPercent = 0) {
  return price - (price * discountPercent) / 100;
}

// 4. เชื่อมต่อกับหน้าเว็บ (DOM Manipulation & Event Handling ตามบทที่ 3.4)
const orderForm = document.querySelector("#order-form");
const statusMessage = document.querySelector("#order-status");
const queueList = document.querySelector("#queue-list");
let queueCounter = 1;

function renderOrderStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#8a1c1c" : "#1b5e20";
}

if (orderForm) {
  orderForm.addEventListener("submit", (event) => {
    event.preventDefault(); // ป้องกันไม่ให้หน้าเว็บรีเฟรช

    const formData = new FormData(orderForm);
    const draft = {
      customerName: formData.get("customerName"),
      drinkId: formData.get("drinkId"),
      sweetness: formData.get("sweetness")
    };

    console.info("กำลังตรวจคำสั่งซื้อ:", draft);
    const result = validateOrderDraft(draft);

    if (!result.valid) {
      const firstError = Object.values(result.errors)[0];
      console.warn("ข้อมูลไม่ผ่านการตรวจสอบ:", result.errors);
      renderOrderStatus(firstError, true);
      return;
    }

    // คำนวณราคาและเพิ่มรายการลงคิวบนหน้าจอ
    const finalPrice = calculateDiscountedPrice(result.drink.price, 0);
    const li = document.createElement("li");
    li.textContent = `คิว #${queueCounter} — คุณ${draft.customerName.trim()} : ${result.drink.name} (หวาน ${draft.sweetness}%) - ${finalPrice} บาท`;
    queueList.appendChild(li);

    renderOrderStatus(`บันทึกคำสั่งซื้อสำเร็จ! คุณได้รับคิวหมายเลข #${queueCounter}`, false);
    queueCounter++;
    orderForm.reset();
  });
}

// 5. กรณีทดสอบใน Console (ตามปฏิบัติการบทที่ 3.13 ข้อ 1-3)
console.log("--- ทดสอบกติกาคำสั่งซื้อ (บทที่ 3.13) ---");
console.log("1. คำสั่งซื้อถูกต้อง:", validateOrderDraft({ customerName: "มะลิ", drinkId: "latte-iced", sweetness: 50 }));
console.log("2. ไม่มีชื่อผู้รับแก้ว:", validateOrderDraft({ customerName: "", drinkId: "latte-iced", sweetness: 50 }));
console.log("3. ความหวาน 0, 50, 100, 101:", [0, 50, 100, 101].map((s) => ({
  sweetness: s,
  valid: validateOrderDraft({ customerName: "มะลิ", drinkId: "latte-iced", sweetness: s }).valid
})));