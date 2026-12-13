import { money } from '../cart.js'

export default function Recommendations({ products, onAdd }) {
  if (products.length === 0) return null
  return (
    <section className="recommendations" aria-labelledby="recommendations-title">
      <h2 id="recommendations-title">Recommended for you</h2>
      <div className="carousel">
        {products.map((p) => (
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
