import { recommendations, money } from '../cart.js'

export default function Recommendations({ cart, onAdd }) {
  const items = recommendations(cart)
  if (items.length === 0) return null

  return (
    <section className="recommendations" aria-label="Recommended for you">
      <h3>Recommended for you</h3>
      <div className="rec-grid">
        {items.map((p) => (
          <div className="rec-card" key={p.id}>
            <span className="rec-emoji">{p.emoji}</span>
            <span className="rec-name">{p.name}</span>
            <span className="rec-price">{money(p.price)}</span>
            <button onClick={() => onAdd(p.id)}>Add to cart</button>
          </div>
        ))}
      </div>
    </section>
  )
}
