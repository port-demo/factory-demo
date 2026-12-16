import { recommend } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "Recommended for you": up to 4 products not in the cart. Recomputed from the cart on every render,
// so adding an item refreshes the list. variant 'grid' sits above the product grid, 'cart' in the cart panel.
export default function Recommendations({ cart, onAdd, variant }) {
  const items = recommend(cart)
  if (items.length === 0) return null
  return (
    <section className={`recommendations recommendations-${variant}`} aria-label="Recommended for you">
      <h2 className="recommendations-title">Recommended for you</h2>
      <ul className="recommendations-list">
        {items.map((p) => (
          <li className="recommendation" key={p.id}>
            <ProductImage product={p} className="thumb" />
            <span className="recommendation-text">
              <span className="recommendation-name" title={p.name}>{p.name}</span>
              <span className="price">{money(p.price)}</span>
            </span>
            <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
              Add to cart
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
