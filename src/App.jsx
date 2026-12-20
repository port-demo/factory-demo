import { useEffect, useState } from 'react'
import { listProducts } from './services/catalog/index.js'
import { getCurrentUser } from './services/profile/index.js'
import { loadCart, saveCart, subscribeCart, addToCart, itemCount } from './services/cart/index.js'
import { isCartView, cartTabLinkProps } from './cartView.js'
import { FREE_SHIPPING_THRESHOLD, money } from './services/pricing/index.js'
import PortGlyph from './design/PortGlyph.jsx'
import Button from './design/Button.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'

export default function App() {
  const user = getCurrentUser()
  const [cart, setCart] = useState(loadCart)
  const count = itemCount(cart)

  // Every tab saves its cart and follows the changes other tabs save.
  useEffect(() => saveCart(cart), [cart])
  useEffect(() => subscribeCart(setCart), [])

  if (isCartView(window.location.search)) {
    return (
      <div className="app">
        <header className="header">
          <div className="brand">
            <h1>
              <PortGlyph size={28} />
              Port Shop
            </h1>
          </div>
          <div className="header-actions">
            <a href="./">Continue shopping</a>
          </div>
        </header>
        <main className="layout layout-cart">
          <Cart cart={cart} setCart={setCart} />
        </main>
      </div>
    )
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
          <a className="cart-link" {...cartTabLinkProps()}>
            <Button size="small" iconOnly tabIndex={-1} aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 2h5v5M14 2L7.5 8.5M12 10v3.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-8a.5.5 0 0 1 .5-.5H6" />
              </svg>
            </Button>
          </a>
        </div>
      </header>
      <p className="promo">
        Free shipping on orders over <strong>{money(FREE_SHIPPING_THRESHOLD)}</strong>
      </p>
      <main className="layout">
        <ProductGrid products={listProducts()} onAdd={(id) => setCart((c) => addToCart(c, id))} />
        <Cart cart={cart} setCart={setCart} />
      </main>
    </div>
  )
}
