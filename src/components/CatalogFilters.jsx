import Button from '../design/Button.jsx'

export default function CatalogFilters({ filters, categories, onChange, onClear }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })
  const active = Object.values(filters).some((v) => v !== '')
  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
      <label className="filter filter-search">
        <span>Search</span>
        <input type="search" value={filters.query} onChange={set('query')} placeholder="Search name or category" />
      </label>
      <label className="filter">
        <span>Category</span>
        <select value={filters.category} onChange={set('category')}>
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="filter filter-price">
        <span>Min price</span>
        <input type="number" min="0" step="any" inputMode="decimal" value={filters.minPrice} onChange={set('minPrice')} placeholder="0" />
      </label>
      <label className="filter filter-price">
        <span>Max price</span>
        <input type="number" min="0" step="any" inputMode="decimal" value={filters.maxPrice} onChange={set('maxPrice')} placeholder="Any" />
      </label>
      {active && (
        <Button size="medium" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </form>
  )
}
