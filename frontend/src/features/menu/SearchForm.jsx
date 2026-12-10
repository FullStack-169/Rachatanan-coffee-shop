export function SearchForm({ query, onQueryChange }) {
  return (
    <div className="field" style={{ marginBottom: "1.5rem" }}>
      <label htmlFor="search-drink">ค้นหาเครื่องดื่ม</label>
      <input
        id="search-drink"
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="พิมพ์ชื่อเครื่องดื่ม เช่น ลาเต้, ชาไทย..."
      />
    </div>
  );
}