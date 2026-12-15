import { recommend } from '../services/recommendation/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

export default function Recommendations({ cart, onAdd }) {
  const items = recommend(cart)
  if (items.length === 0) return null

  return (
    <section className="ds-card recommendations" aria-labelledby="recommendations-title">
      <h2 id="recommendations-title">Recommended for you</h2>
      {items.map((p) => (
        <div className="rec" key={p.id}>
          <ProductImage product={p} className="thumb" />
          <span className="rec-info">
            <span className="rec-name" title={p.name}>{p.name}</span>
            <span className="price">{money(p.price)}</span>
          </span>
          <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
