export function QueueBoard({ orders, drinks, loading, error }) {
  if (loading) {
    return <p aria-busy="true">กำลังโหลดรายการคิว...</p>;
  }

  return (
    <section className="order-section" style={{ marginTop: "2rem" }} aria-labelledby="queue-title">
      <h2 id="queue-title">คิวรับเครื่องดื่มปัจจุบัน</h2>
      {error && (
        <p style={{ color: "#8a1c1c", fontSize: "0.9rem" }}>
          หมายเหตุ: {error} (กำลังแสดงข้อมูลในหน่วยความจำชั่วคราว)
        </p>
      )}
      {orders.length === 0 ? (
        <p role="status">ยังไม่มีคิวสั่งเครื่องดื่มในขณะนี้</p>
      ) : (
        <ol>
          {orders.map((order) => {
            const drink = drinks.find((d) => d.id === order.drinkId);
            return (
              <li key={order.id} style={{ marginBottom: "0.5rem" }}>
                <strong>คิว #{order.queueNumber}</strong> — คุณ{order.customerName} :{" "}
                {drink ? drink.name : order.drinkId} (หวาน {order.sweetness}%) —{" "}
                <em>สถานะ: {order.status}</em>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}