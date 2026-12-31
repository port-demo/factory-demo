import { recommendForCart } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// Products suggested from the cart and past purchases. Renders only; the rules live in recommendations-service.
export default function Recommendations({ cart, onAdd }) {
  const products = recommendForCart(cart)
  if (products.length === 0) return null

  return (
    <section className="ds-card recommendations" aria-labelledby="recommendations-title">
      <h2 id="recommendations-title">Recommended for you</h2>
      <ul className="recommendation-list">
        {products.map((p) => (
          <li className="recommendation" key={p.id}>
            <ProductImage product={p} className="thumb" />
            <span className="recommendation-text">
              <span className="recommendation-name" title={p.name}>{p.name}</span>
              <span className="price">{money(p.price)}</span>
            </span>
            <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
              Add
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
