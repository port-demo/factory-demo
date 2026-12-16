import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// Home row: "Recommended for you" cards with a button to clear the history behind them.
export function RecommendationsRow({ products, personalized, canClear, onAdd, onClear }) {
  return (
    <section className="recs">
      <div className="section-head">
        <h2>{personalized ? 'Recommended for you' : 'Popular right now'}</h2>
        <Button size="small" onClick={onClear} disabled={!canClear}>
          Clear my history
        </Button>
      </div>
      <p className="recs-note">
        {personalized
          ? 'Based on your purchases and what you added to your cart. Stored only on this device.'
          : 'No history yet, so here are our most popular items.'}
      </p>
      <div className="grid">
        {products.map((p) => (
          <article className="ds-card card" key={p.id}>
            <ProductImage product={p} />
            <div className="card-body">
              <h3 title={p.name}>{p.name}</h3>
              <p className="price">{money(p.price)}</p>
            </div>
            <Button variant="contained" onClick={() => onAdd(p.id)}>
              Add to cart
            </Button>
          </article>
        ))}
      </div>
    </section>
  )
}

// Cart list: "You might also like", compact.
export function RecommendationsList({ products, onAdd }) {
  if (products.length === 0) return null
  return (
    <div className="recs-list">
      <hr />
      <h3>You might also like</h3>
      {products.map((p) => (
        <div className="line" key={p.id}>
          <span className="line-name">
            <ProductImage product={p} className="thumb" />
            <span>
              {p.name}
              <span className="recs-price">{money(p.price)}</span>
            </span>
          </span>
          <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p.id)}>
            Add
          </Button>
        </div>
      ))}
    </div>
  )
}
