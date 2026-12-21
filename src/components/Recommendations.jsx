import { recommend } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "You might also like": suggestions from the cart and the products the user viewed. Renders only.
export default function Recommendations({ cart, viewed, onAdd }) {
  const items = recommend(cart, viewed)
  if (items.length === 0) return null

  return (
    <section className="recs" aria-labelledby="recs-title">
      <h3 id="recs-title">You might also like</h3>
      {items.map((product) => (
        <div className="rec" key={product.id}>
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span className="rec-text">
              <span className="rec-name" title={product.name}>{product.name}</span>
              <span className="price">{money(product.price)}</span>
            </span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product.id)}>
            Add to cart
          </Button>
        </div>
      ))}
    </section>
  )
}
