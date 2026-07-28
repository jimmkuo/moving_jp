export default function FilterBar({
  categories,
  statuses,
  activeCategory,
  activeStatus,
  onCategoryChange,
  onStatusChange,
}) {
  const catTabs = ['全部', ...categories];

  return (
    <div className="filter-bar">
      <div className="filter-row tabs">
        {catTabs.map((cat) => (
          <button
            key={cat}
            className={`tab ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => onCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="filter-row status-row">
        {['全部', ...statuses].map((st) => (
          <button
            key={st}
            className={`status-btn ${activeStatus === st ? 'active' : ''}`}
            onClick={() => onStatusChange(st)}
          >
            {st}
          </button>
        ))}
      </div>
    </div>
  );
}
