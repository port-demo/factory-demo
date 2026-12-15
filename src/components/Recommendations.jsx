import { recommend } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "You might also like": computed from the cart in the browser, no network call. Hidden when nothing qualifies.
export default function Recommendations({ cart, onAdd }) {
  const items = recommend(cart)
  if (items.length === 0) return null

  return (
    <section className="ds-card recs" aria-labelledby="recs-title">
      <h2 id="recs-title">You might also like</h2>
      {items.map((product) => (
        <div className="rec" key={product.id}>
          <ProductImage product={product} className="thumb" />
          <span className="rec-body">
            <span className="rec-name" title={product.name}>{product.name}</span>
            <span className="price">{money(product.price)}</span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
