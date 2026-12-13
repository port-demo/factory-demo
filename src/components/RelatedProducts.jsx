import { relatedProducts, money } from '../cart.js'

export default function RelatedProducts({ cart, onAdd }) {
  const related = relatedProducts(cart)

  return (
    <section className="related" aria-label="Customers also bought">
      <h3>Customers also bought</h3>
      <div className="related-row">
        {related.map((p) => (
          <article className="related-item" key={p.id}>
            <div className="related-emoji">{p.emoji}</div>
            <span className="related-name">{p.name}</span>
            <span className="related-price">{money(p.price)}</span>
            <button onClick={() => onAdd(p.id)}>Add</button>
          </article>
        ))}
      </div>
    </section>
  )
}
