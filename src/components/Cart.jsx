import { setQty, addToCart } from '../services/cart/index.js'
import { listRecommendations } from '../services/catalog/index.js'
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

const MAX_RECOMMENDATIONS = 3

export default function Cart({ cart, setCart }) {
  const items = lineItems(cart)
  const recommendations = listRecommendations(
    [...new Set(items.map(({ product }) => product.category))],
    items.map(({ product }) => product.id),
    MAX_RECOMMENDATIONS,
  )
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
      {recommendations.length > 0 && (
        <section className="recommendations" aria-label="Recommended for you">
          <h3>Recommended for you</h3>
          {recommendations.map((p) => (
            <div className="recommendation" key={p.id}>
              <ProductImage product={p} className="thumb" />
              <span className="recommendation-info">
                <span className="recommendation-name">{p.name}</span>
                <span className="price">{money(p.price)}</span>
              </span>
              <Button size="small" aria-label={`Add ${p.name} to cart`} onClick={() => setCart(addToCart(cart, p.id))}>
                Add to cart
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
