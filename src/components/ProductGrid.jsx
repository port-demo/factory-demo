import { money } from '../cart.js'

export default function ProductGrid({ products, onAdd, onOpen }) {
  return (
    <section className="grid">
      {products.map((p) => (
        <article className="card" key={p.id}>
          <button className="card-open" onClick={() => onOpen(p.id)} aria-label={`View ${p.name}`}>
            <div className="emoji">{p.emoji}</div>
            <h3>{p.name}</h3>
          </button>
          <p>{money(p.price)}</p>
          <button onClick={() => onAdd(p.id)}>Add to cart</button>
        </article>
      ))}
    </section>
  )
}
