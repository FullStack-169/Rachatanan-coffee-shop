export function DrinkCard({ drink, onSelect }) {
  return (
    <article className="drink-card">
      <div>
        <h3>{drink.name}</h3>
        <p>{drink.description}</p>
      </div>
      <div>
        <p className="price">
          {drink.price} บาท {!drink.available && <span className="sold-out">(หมด)</span>}
        </p>
        <button
          type="button"
          className="btn-link"
          disabled={!drink.available}
          onClick={() => onSelect(drink)}
        >
          {drink.available ? "เลือกเมนูนี้" : "สินค้าหมด"}
        </button>
      </div>
    </article>
  );
}