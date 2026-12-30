import { useMemo } from 'react'
import { getRecommendations } from '../services/recommendations/index.js'
import { addToCart } from '../services/cart/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// Suggestions for the current cart. Recomputed whenever the cart changes; one click adds one unit.
export default function Recommendations({ userId, cart, setCart }) {
  const products = useMemo(() => getRecommendations(userId, cart), [userId, cart])
  if (products.length === 0) return null

  return (
    <section className="ds-card recs" aria-labelledby="recs-title">
      <h2 id="recs-title">Recommended for you</h2>
      {products.map((p) => (
        <div className="rec" key={p.id}>
          <ProductImage product={p} className="thumb" />
          <span className="rec-info">
            <span className="rec-name" title={p.name}>{p.name}</span>
            <span className="price">{money(p.price)}</span>
          </span>
          <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => setCart(addToCart(cart, p.id))}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
