import { useState } from 'react'
import { listProducts } from './services/catalog/index.js'
import { getCurrentUser } from './services/profile/index.js'
import { loadCart, addToCart, itemCount } from './services/cart/index.js'
import { FREE_SHIPPING_THRESHOLD, buyNowSummary, money } from './services/pricing/index.js'
import PortGlyph from './design/PortGlyph.jsx'
import Button from './design/Button.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import OrderSummary from './components/OrderSummary.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'

export default function App() {
  const user = getCurrentUser()
  const [cart, setCart] = useState(loadCart)
  const count = itemCount(cart)
  // "Buy now" never touches the cart: it only holds the summary being shown and the confirmation.
  const [buyNow, setBuyNow] = useState(null)
  const [placed, setPlaced] = useState(false)

  const openBuyNow = (id) => {
    const summary = buyNowSummary(id)
    if (!summary) return
    setPlaced(false)
    setBuyNow(summary)
  }
  const confirmBuyNow = () => {
    setBuyNow(null)
    setPlaced(true)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <h1>
            <PortGlyph size={28} />
            Port Shop
          </h1>
          <LiveBadge />
        </div>
        <div className="header-actions">
          <span className="user-chip">
            <span className="avatar" aria-hidden="true">{user.name[0]}</span>
            <span className="user-name">{user.name}</span>
          </span>
          <a className="cart-link" href="#cart">
            <Button size="small">
              Cart <span className="counter">{count}</span>
            </Button>
          </a>
        </div>
      </header>
      <p className="promo">
        Free shipping on orders over <strong>{money(FREE_SHIPPING_THRESHOLD)}</strong>
      </p>
      {placed && (
        <p className="order-placed" role="status">
          Order placed
          <Button size="small" onClick={() => setPlaced(false)}>Dismiss</Button>
        </p>
      )}
      <main className="layout">
        <ProductGrid products={listProducts()} onAdd={(id) => setCart((c) => addToCart(c, id))} onBuyNow={openBuyNow} />
        <Cart cart={cart} setCart={setCart} />
      </main>
      {buyNow && <OrderSummary summary={buyNow} onConfirm={confirmBuyNow} onCancel={() => setBuyNow(null)} />}
    </div>
  )
}
