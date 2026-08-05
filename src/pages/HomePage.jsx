export default function HomePage({ onNavigate }) {
  return (
    <div className="home-page">
      <h1>搬家必備工具</h1>
      <button className="home-btn" onClick={() => onNavigate('list')}>
        <span className="home-btn-icon">📋</span>
        <span>購物清單</span>
      </button>
      <button className="home-btn" onClick={() => onNavigate('todos')}>
        <span className="home-btn-icon">✅</span>
        <span>抵日待辦事項</span>
      </button>
    </div>
  );
}
