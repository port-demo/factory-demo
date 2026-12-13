import { setQty, addToCart } from '../services/cart/index.js'
import { listCategories } from '../services/catalog/index.js'
import { suggestProducts } from '../services/recommendations/index.js'
import {
  lineItems,
  subtotal,
  shipping,
  total,
  money,
  freeShippingProgress,
  FREE_SHIPPING_THRESHOLD,
} from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProgressBar from '../design/ProgressBar.jsx'

export default function Cart({ cart, setCart, preferredCategories, onTogglePreference }) {
  const items = lineItems(cart)
  const suggestions = suggestProducts(cart, preferredCategories)
  const { remaining, percent, unlocked } = freeShippingProgress(cart)

  return (
    <aside className="ds-card cart" id="cart">
      <h2>Your cart</h2>
      {items.length === 0 && <p className="cart-empty">Your cart is empty.</p>}
      {items.map(({ product, qty, total: lineTotal }) => (
        <div className="line" key={product.id}>
          <span>{product.name}</span>
          <span className="qty">
            <Button size="small" iconOnly aria-label={`Remove one ${product.name}`} onClick={() => setCart(setQty(cart, product.id, qty - 1))}>
              −
            </Button>
            {qty}
            <Button size="small" iconOnly aria-label={`Add one ${product.name}`} onClick={() => setCart(setQty(cart, product.id, qty + 1))}>
              +
            </Button>
          </span>
          <span>{money(lineTotal)}</span>
        </div>
      ))}
      {items.length > 0 && (
        <div className={`shipping-tracker${unlocked ? ' unlocked' : ''}`}>
          <p className="shipping-tracker-text">
            {unlocked ? 'Free shipping unlocked' : `You're ${money(remaining)} away from free shipping`}
          </p>
          <ProgressBar
            percent={percent}
            done={unlocked}
            label="Progress towards free shipping"
            max={FREE_SHIPPING_THRESHOLD}
            now={Math.min(subtotal(cart), FREE_SHIPPING_THRESHOLD)}
          />
        </div>
      )}
      <section className="suggestions" aria-label="You might also like">
        <h3>You might also like</h3>
        {suggestions.length === 0 && <p className="cart-empty">No suggestions right now.</p>}
        {suggestions.map((product) => (
          <div className="line" key={product.id}>
            <span>{product.name}</span>
            <span>{money(product.price)}</span>
            <Button size="small" iconOnly aria-label={`Add ${product.name} to cart`} onClick={() => setCart(addToCart(cart, product.id))}>
              +
            </Button>
          </div>
        ))}
        <details className="preferences">
          <summary>Your preferences</summary>
          <div className="pref-chips">
            {listCategories().map((category) => (
              <Button
                size="small"
                key={category}
                aria-pressed={preferredCategories.includes(category)}
                onClick={() => onTogglePreference(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </details>
      </section>
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(subtotal(cart))}</span></div>
      <div className="row"><span>Shipping</span><span>{money(shipping(cart))}</span></div>
      <div className="row total"><span>Total</span><span>{money(total(cart))}</span></div>
    </aside>
  )
}
