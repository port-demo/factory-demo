import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "You might also like": renders the products it is given, each with an add-to-cart button.
export default function Suggestions({ products, onAdd, compact = false }) {
  if (products.length === 0) return null
  return (
    <section className={`suggestions${compact ? ' suggestions-compact' : ''}`} aria-label="You might also like">
      <h2>You might also like</h2>
      <div className="suggestions-list">
        {products.map((p) => (
          <article className="suggestion" key={p.id}>
            <ProductImage product={p} className="thumb" />
            <div className="suggestion-body">
              <h3 title={p.name}>{p.name}</h3>
              <p className="price">{money(p.price)}</p>
            </div>
            <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
              Add
            </Button>
          </article>
        ))}
      </div>
    </section>
  )
}
