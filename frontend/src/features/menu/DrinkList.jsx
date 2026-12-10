import { DrinkCard } from "./DrinkCard";

export function DrinkList({ drinks, onSelect }) {
  if (drinks.length === 0) {
    return <p role="status">ไม่พบเครื่องดื่มที่ตรงกับคำค้นหา</p>;
  }

  return (
    <div className="menu-grid">
      {drinks.map((drink) => (
        <DrinkCard key={drink.id} drink={drink} onSelect={onSelect} />
      ))}
    </div>
  );
}