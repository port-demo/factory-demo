import { recommend, money } from '../cart.js'

export default function Recommendations({ cart, onAdd }) {
  const picks = recommend(cart)

  return (
    <section className="recommendations" aria-label="Recommended for you">
      <h2>Recommended for you</h2>
      <div className="recommendations-list">
        {picks.map((p) => (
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
