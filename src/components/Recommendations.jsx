import { recommend } from '../services/recommendation/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'

export default function Recommendations({ cart, onAdd }) {
  const items = recommend(cart)
  if (items.length === 0) return null

  return (
    <aside className="ds-card recommendations" aria-label="Recommendations">
      <h2>You might also like</h2>
      {items.map((p) => (
        <div className="line" key={p.id}>
          <span>
            {p.name}
            <span className="price"> · {money(p.price)}</span>
          </span>
          <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
            Add
          </Button>
        </div>
      ))}
    </aside>
  )
}
