import {
  lineItems,
  subtotal,
  shipping,
  total,
  setQty,
  money,
  freeShippingProgress,
  FREE_SHIPPING_THRESHOLD,
} from '../cart.js'
import { recommend } from '../recommendations.js'

export default function Cart({ cart, setCart, onAdd }) {
  const items = lineItems(cart)
  const { remaining, percent, unlocked } = freeShippingProgress(cart)
  const recommendations = recommend(cart)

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
      <section className="recommendations" aria-label="Recommended for you">
        <h3>Recommended for you</h3>
        {recommendations.map((p) => (
          <div className="recommendation" key={p.id}>
            <span>
              {p.emoji} {p.name} <span className="muted">{money(p.price)}</span>
            </span>
            <button onClick={() => onAdd(p.id)}>Add to cart</button>
          </div>
        ))}
      </section>
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(subtotal(cart))}</span></div>
      <div className="row"><span>Shipping</span><span>{money(shipping(cart))}</span></div>
      <div className="row total"><span>Total</span><span>{money(total(cart))}</span></div>
    </aside>
  )
}
