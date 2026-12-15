import { tryGetRecommendations } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "Recommended for you". Renders nothing when there is nothing to recommend or the service fails.
// layout: 'list' (compact rows, in the cart) or 'row' (cards, above the product grid).
export default function Recommendations({ cart, viewed, onAdd, layout = 'list' }) {
  const products = tryGetRecommendations(cart, undefined, undefined, viewed)
  if (products.length === 0) return null

  return (
    <section className={`recommendations recommendations-${layout}`} aria-label="Recommended for you">
      <h3 className="recommendations-title">Recommended for you</h3>
      <ul className="recommendations-items">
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
