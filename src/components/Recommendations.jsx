import { recommend } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "You might also like": renders what recommend() returns for the cart. Hidden when there is nothing to suggest.
export default function Recommendations({ cart, onAdd }) {
  const picks = recommend(cart)
  if (picks.length === 0) return null

  return (
    <section className="recommendations" aria-labelledby="recommendations-title">
      <hr />
      <h3 id="recommendations-title">You might also like</h3>
      {picks.map((product) => (
        <div className="line" key={product.id}>
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span className="rec-info">
              <span className="rec-name">{product.name}</span>
              <span className="rec-price">{money(product.price)}</span>
            </span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
