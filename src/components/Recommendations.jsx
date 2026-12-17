import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "Recommended for you" list in the cart panel. Renders what it is given; hidden when there is nothing to show.
export default function Recommendations({ products, onAdd }) {
  if (products.length === 0) return null
  return (
    <section className="recommendations" aria-label="Recommended for you">
      <h3>Recommended for you</h3>
      {products.map((p) => (
        <div className="recommendation" key={p.id}>
          <span className="line-name">
            <ProductImage product={p} className="thumb" />
            <span className="recommendation-text">
              <span className="recommendation-name">{p.name}</span>
              <span className="price">{money(p.price)}</span>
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
