import { recommendations, money } from '../cart.js'

export default function Recommendations({ cart, onAdd }) {
  const items = recommendations(cart)
  if (items.length === 0) return null

  return (
    <section className="recommendations" aria-label="Recommended for you">
      <h3>Recommended for you</h3>
      <div className="recommendations-list">
        {items.map((p) => (
          <article className="card" key={p.id}>
            <div className="emoji">{p.emoji}</div>
            <h3>{p.name}</h3>
            <p>{money(p.price)}</p>
            <button onClick={() => onAdd(p.id)}>Add to cart</button>
          </article>
        ))}
      </div>
    </section>
  )
}
