import Button from '../design/Button.jsx'

export default function ProductFilters({ counts, selected, onToggle, onClear }) {
  return (
    <div className="filters" role="group" aria-label="Filter by product type">
      {counts.map(({ category, count }) => {
        const active = selected.includes(category)
        return (
          <Button
            key={category}
            size="small"
            className={active ? 'filter filter-active' : 'filter'}
            aria-pressed={active}
            onClick={() => onToggle(category)}
          >
            {category} <span className="filter-count">{count}</span>
          </Button>
        )
      })}
      {selected.length > 0 && (
        <Button size="small" className="filter-clear" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  )
}
