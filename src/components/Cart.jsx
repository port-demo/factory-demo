import {
  lineItems,
  subtotal,
  shipping,
  total,
  setQty,
  money,
  recommend,
  freeShippingProgress,
  FREE_SHIPPING_THRESHOLD,
} from '../cart.js'

export default function Cart({ cart, setCart, onAdd }) {
  const items = lineItems(cart)
  const recommendations = recommend(cart)
  const { remaining, percent, unlocked } = freeShippingProgress(cart)

  return (
    <aside className="cart" id="cart">
      <h2>Your cart</h2>
      {items.length === 0 && <p>Your cart is empty.</p>}
      {items.map(({ product, qty, total: lineTotal }) => (
        <div className="line" key={product.id}>
          <span>
            {product.emoji} {product.name}
          </span>
          <span className="qty">
            <button onClick={() => setCart(setQty(cart, product.id, qty - 1))}>−</button>
            {qty}
            <button onClick={() => setCart(setQty(cart, product.id, qty + 1))}>+</button>
          </span>
          <span>{money(lineTotal)}</span>
        </div>
      ))}
      {items.length > 0 && (
        <div className={`shipping-tracker${unlocked ? ' unlocked' : ''}`}>
          <p className="shipping-tracker-text">
            {unlocked ? "You've unlocked free shipping 🎉" : `You're ${money(remaining)} away from free shipping`}
          </p>
          <div
            className="shipping-bar"
            role="progressbar"
            aria-label="Progress towards free shipping"
            aria-valuemin={0}
            aria-valuemax={FREE_SHIPPING_THRESHOLD}
            aria-valuenow={Math.min(subtotal(cart), FREE_SHIPPING_THRESHOLD)}
          >
            <div className="shipping-bar-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}
      {recommendations.length > 0 && (
        <section className="recommendations" aria-label="Recommended products">
          <h3>You might also like</h3>
          <div className="recommendations-list">
            {recommendations.map((p) => (
              <div className="rec-card" key={p.id}>
                <span className="rec-emoji">{p.emoji}</span>
                <span className="rec-name">{p.name}</span>
                <span className="rec-price">{money(p.price)}</span>
                <button onClick={() => onAdd(p.id)}>Add</button>
              </div>
            ))}
          </div>
        </section>
      )}
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(subtotal(cart))}</span></div>
      <div className="row"><span>Shipping</span><span>{money(shipping(cart))}</span></div>
      <div className="row total"><span>Total</span><span>{money(total(cart))}</span></div>
    </aside>
  )
}
