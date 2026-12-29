import { setQty } from '../services/cart/index.js'
import { recommend } from '../services/recommendations/index.js'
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
import ProductImage from './ProductImage.jsx'

export default function Cart({ cart, setCart, user, onAdd }) {
  const items = lineItems(cart)
  const suggestions = recommend(cart, user)
  const { remaining, percent, unlocked } = freeShippingProgress(cart)

  return (
    <aside className="ds-card cart" id="cart">
      <h2>Your cart</h2>
      {items.length === 0 && <p className="cart-empty">Your cart is empty.</p>}
      {items.map(({ product, qty, total: lineTotal }) => (
        <div className="line" key={product.id}>
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span>{product.name}</span>
          </span>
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
      {suggestions.products.length > 0 && (
        <section className="recs" aria-label={suggestions.popular ? 'Popular items' : 'You might also like'}>
          <h3>{suggestions.popular ? 'Popular items' : 'You might also like'}</h3>
          {suggestions.products.map((product) => (
            <div className="rec" key={product.id}>
              <span className="line-name">
                <ProductImage product={product} className="thumb" />
                <span className="rec-text">
                  <span className="rec-name">{product.name}</span>
                  <span className="price">{money(product.price)}</span>
                </span>
              </span>
              <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product.id)}>
                Add
              </Button>
            </div>
          ))}
        </section>
      )}
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(subtotal(cart))}</span></div>
      <div className="row"><span>Shipping</span><span>{money(shipping(cart))}</span></div>
      <div className="row total"><span>Total</span><span>{money(total(cart))}</span></div>
    </aside>
  )
}
