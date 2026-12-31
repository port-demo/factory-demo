import { useState } from 'react'
import { listProducts } from './services/catalog/index.js'
import { getCurrentUser, recordViewed, recordAdded } from './services/profile/index.js'
import { loadCart, addToCart, itemCount } from './services/cart/index.js'
import { FREE_SHIPPING_THRESHOLD, money } from './services/pricing/index.js'
import PortGlyph from './design/PortGlyph.jsx'
import Button from './design/Button.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'

export default function App() {
  const user = getCurrentUser()
  const [cart, setCart] = useState(loadCart)
  const [, setHistoryTick] = useState(0) // history changes re-rank the recommendations
  const count = itemCount(cart)

  const onView = (id) => {
    recordViewed(id)
    setHistoryTick((t) => t + 1)
  }
  const onAdd = (id) => {
    recordAdded(id)
    setCart((c) => addToCart(c, id))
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
      <main className="layout">
        <ProductGrid products={listProducts()} onAdd={onAdd} onView={onView} />
        <Cart cart={cart} setCart={setCart} onAdd={onAdd} />
      </main>
    </div>
  )
}
