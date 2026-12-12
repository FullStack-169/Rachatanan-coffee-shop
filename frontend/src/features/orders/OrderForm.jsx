import { useState } from "react";

function validateDraft(draft, drinks) {
  const errors = {};
  if (!draft.customerName || draft.customerName.trim().length < 2) {
    errors.customerName = "กรุณากรอกชื่อผู้รับแก้วอย่างน้อย 2 ตัวอักษร";
  }
  const foundDrink = drinks.find((d) => d.id === draft.drinkId);
  if (!foundDrink) {
    errors.drinkId = "กรุณาเลือกเครื่องดื่ม";
  } else if (!foundDrink.available) {
    errors.drinkId = "เครื่องดื่มนี้หมดชั่วคราว";
  }
  const sweetness = Number(draft.sweetness);
  if (!Number.isInteger(sweetness) || sweetness < 0 || sweetness > 100) {
    errors.sweetness = "ระดับความหวานต้องอยู่ระหว่าง 0 ถึง 100";
  }
  return errors;
}

export function OrderForm({ drinks, selectedDrink, onCreateOrder }) {
  const [customerName, setCustomerName] = useState("");
  const [drinkId, setDrinkId] = useState(selectedDrink?.id ?? "");
  const [sweetness, setSweetness] = useState(50);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: "idle", message: "" });

  const isSubmitting = status.type === "submitting";

  async function handleSubmit(event) {
    event.preventDefault();
    const draft = {
      customerName: customerName.trim(),
      drinkId,
      sweetness: Number(sweetness)
    };

    const errors = validateDraft(draft, drinks);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatus({ type: "error", message: "กรุณาแก้ไขข้อมูลที่ไฮไลต์ให้ถูกต้อง" });
      return;
    }

    setStatus({ type: "submitting", message: "กำลังส่งคำสั่งซื้อ..." });

    try {
      const created = await onCreateOrder(draft);
      setStatus({
        type: "success",
        message: `สั่งซื้อสำเร็จ! คิวของคุณคือหมายเลข #${created.queueNumber}`
      });
      setCustomerName("");
      setSweetness(50);
      setFieldErrors({});
    } catch (err) {
      if (err.status === 422 && err.problem?.errors) {
        const serverErrors = {};
        for (const [key, messages] of Object.entries(err.problem.errors)) {
          serverErrors[key] = Array.isArray(messages) ? messages[0] : messages;
        }
        setFieldErrors(serverErrors);
      }
      setStatus({
        type: "error",
        message: err.message || "ไม่สามารถส่งคำสั่งซื้อได้"
      });
    }
  }

  return (
    <section className="order-section" aria-labelledby="order-title">
      <h2 id="order-title">สั่งเครื่องดื่ม</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="customer-name">ชื่อผู้รับแก้ว</label>
          <input
            id="customer-name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.customerName)}
            placeholder="เช่น มะลิ"
            disabled={isSubmitting}
          />
          {fieldErrors.customerName && (
            <p role="alert" style={{ color: "#8a1c1c", fontSize: "0.9rem", margin: "0.25rem 0 0" }}>
              {fieldErrors.customerName}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="drink-select">เลือกเครื่องดื่ม</label>
          <select
            id="drink-select"
            value={drinkId}
            onChange={(e) => setDrinkId(e.target.value)}
            aria-invalid={Boolean(fieldErrors.drinkId)}
            disabled={isSubmitting}
          >
            <option value="">-- กรุณาเลือกเครื่องดื่ม --</option>
            {drinks.map((drink) => (
              <option key={drink.id} value={drink.id} disabled={!drink.available}>
                {drink.name} ({drink.price} บาท) {!drink.available ? "- หมด" : ""}
              </option>
            ))}
          </select>
          {fieldErrors.drinkId && (
            <p role="alert" style={{ color: "#8a1c1c", fontSize: "0.9rem", margin: "0.25rem 0 0" }}>
              {fieldErrors.drinkId}
            </p>
          )}
        </div>

        <fieldset className="field">
          <legend>ระดับความหวาน</legend>
          {[0, 50, 100].map((level) => (
            <label key={level}>
              <input
                type="radio"
                name="sweetness"
                value={level}
                checked={Number(sweetness) === level}
                onChange={() => setSweetness(level)}
                disabled={isSubmitting}
              />{" "}
              {level === 0 ? "ไม่หวาน (0%)" : level === 50 ? "หวานน้อย (50%)" : "หวานปกติ (100%)"}
            </label>
          ))}
        </fieldset>

        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          {isSubmitting ? "กำลังบันทึก..." : "ยืนยันคำสั่งซื้อ"}
        </button>

        {status.message && (
          <p
            aria-live="polite"
            style={{
              marginTop: "1rem",
              fontWeight: 600,
              color: status.type === "error" ? "#8a1c1c" : "#1b5e20"
            }}
          >
            {status.message}
          </p>
        )}
      </form>
    </section>
  );
}