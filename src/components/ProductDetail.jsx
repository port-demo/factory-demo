import { money, pairedProducts } from '../cart.js'

export default function ProductDetail({ product, cart, onAdd, onBack }) {
  const paired = pairedProducts(product.id, cart)

  return (
    <section className="detail">
      <button className="back" onClick={onBack}>
        ← Back to products
      </button>
      <article className="detail-main">
        <div className="emoji">{product.emoji}</div>
        <div>
          <h2>{product.name}</h2>
          <p>{money(product.price)}</p>
          <button className="primary" onClick={() => onAdd(product.id)}>
            Add to cart
          </button>
        </div>
      </article>
      {paired.length > 0 && (
        <section className="bought-together" aria-label="Frequently bought together">
          <h3>Frequently bought together</h3>
          <div className="bought-together-items">
            {paired.map((p) => (
              <article className="card" key={p.id}>
                <div className="emoji">{p.emoji}</div>
                <h3>{p.name}</h3>
                <p>{money(p.price)}</p>
                <button onClick={() => onAdd(p.id)}>Add to cart</button>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  )
}
