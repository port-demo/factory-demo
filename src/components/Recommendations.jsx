import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

export default function Recommendations({ products, onAdd }) {
  if (products.length === 0) return null
  return (
    <section className="recs" aria-label="Recommended for you">
      <h3>You might also like</h3>
      {products.map((p) => (
        <div className="rec" key={p.id}>
          <ProductImage product={p} className="thumb" />
          <span className="rec-info">
            <span className="rec-name" title={p.name}>{p.name}</span>
            <span className="price">{money(p.price)}</span>
          </span>
          <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
