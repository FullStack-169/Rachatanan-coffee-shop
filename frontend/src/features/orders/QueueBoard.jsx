import { useState } from "react";

const STATUS_LABELS = {
  received: "รับออเดอร์แล้ว",
  preparing: "กำลังชง",
  ready: "พร้อมเสิร์ฟ",
  completed: "รับเครื่องดื่มแล้ว"
};

const NEXT_STATUS = {
  received: "preparing",
  preparing: "ready",
  ready: "completed"
};

export function QueueBoard({ orders, drinks, loading, error, onAdvanceStatus }) {
  const [staffKey, setStaffKey] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  if (loading) {
    return <p aria-busy="true">กำลังโหลดรายการคิว...</p>;
  }

  async function handleNextStatus(order) {
    const nextStatus = NEXT_STATUS[order.status];
    if (!nextStatus) return;

    setActionError("");
    setBusyId(order.id);
    try {
      await onAdvanceStatus(order.id, nextStatus, staffKey);
    } catch (err) {
      setActionError(err.problem?.detail || err.message || "เปลี่ยนสถานะไม่สำเร็จ");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="order-section" style={{ marginTop: "2rem" }} aria-labelledby="queue-title">
      <h2 id="queue-title">คิวรับเครื่องดื่มปัจจุบัน</h2>

      <div className="field" style={{ maxWidth: "360px", marginBottom: "1rem" }}>
        <label htmlFor="staff-key">รหัสผ่านพนักงาน (สำหรับอัปเดตคิว)</label>
        <input
          id="staff-key"
          type="password"
          value={staffKey}
          onChange={(e) => setStaffKey(e.target.value)}
          placeholder="กรอกรหัสพนักงาน (เช่น barista-secret-2026)"
        />
      </div>

      {actionError && (
        <p role="alert" style={{ color: "#8a1c1c", fontWeight: 600 }}>
          {actionError}
        </p>
      )}

      {error && (
        <p style={{ color: "#8a1c1c", fontSize: "0.9rem" }}>
          หมายเหตุ: {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p role="status">ยังไม่มีคิวสั่งเครื่องดื่มในขณะนี้</p>
      ) : (
        <ol>
          {orders.map((order) => {
            const drink = drinks.find((d) => d.id === order.drinkId);
            const nextStatus = NEXT_STATUS[order.status];
            return (
              <li key={order.id} style={{ marginBottom: "0.75rem" }}>
                <strong>คิว #{order.queueNumber}</strong> — คุณ{order.customerName} :{" "}
                {drink ? drink.name : order.drinkId} (หวาน {order.sweetness}%) —{" "}
                <em>สถานะ: {STATUS_LABELS[order.status] || order.status}</em>
                {nextStatus && (
                  <button
                    type="button"
                    style={{ marginLeft: "0.75rem", padding: "0.25rem 0.6rem" }}
                    disabled={busyId === order.id}
                    onClick={() => handleNextStatus(order)}
                  >
                    {busyId === order.id
                      ? "กำลังอัปเดต..."
                      : `เปลี่ยนเป็น "${STATUS_LABELS[nextStatus]}"`}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}