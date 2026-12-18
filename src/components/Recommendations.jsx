import { recommend } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// Hidden when the cart is empty or nothing qualifies.
export default function Recommendations({ cart, onAdd }) {
  const items = recommend(cart)
  if (items.length === 0) return null

  return (
    <section className="recommendations" aria-label="Recommended for you">
      <h3>Recommended for you</h3>
      {items.map((p) => (
        <div className="line" key={p.id}>
          <span className="line-name">
            <ProductImage product={p} className="thumb" />
            <span>
              {p.name}
              <span className="price"> {money(p.price)}</span>
            </span>
          </span>
          <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
