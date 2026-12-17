import { addToCart } from '../services/cart/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'
import { safeRecommend } from './safeRecommend.js'

// "You may also like" under the cart lines. Renders nothing for an empty cart or if recommending fails.
export default function Recommendations({ cart, setCart }) {
  const recs = safeRecommend(cart)
  if (recs.length === 0) return null

  return (
    <section className="recs" aria-label="You may also like">
      <h3>You may also like</h3>
      {recs.map((product) => (
        <div className="rec" key={product.id}>
          <ProductImage product={product} className="thumb" />
          <span className="rec-info">
            <span className="rec-name">{product.name}</span>
            <span className="rec-price">{money(product.price)}</span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => setCart(addToCart(cart, product.id))}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
