import { addToCart } from '../services/cart/index.js'
import { recommend } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

export default function Recommendations({ cart, setCart }) {
  const items = recommend(cart)
  if (items.length === 0) return null

  return (
    <section className="recommendations" aria-labelledby="recommendations-title">
      <h3 id="recommendations-title">Recommended for you</h3>
      {items.map((product) => (
        <div className="line" key={product.id}>
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span>
              {product.name}
              <span className="rec-price">{money(product.price)}</span>
            </span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => setCart(addToCart(cart, product.id))}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
