import { useState } from 'react'
import { products, popularProductIds } from './data/products.js'
import { user, initialCart } from './data/user.js'
import { addToCart, FREE_SHIPPING_THRESHOLD, money } from './cart.js'
import { getRecommendations } from './recommendations.js'
import Recommendations from './components/Recommendations.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'

export default function App() {
  const [cart, setCart] = useState(initialCart)
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const recommended = getRecommendations(products, popularProductIds, cart)
  const onAdd = (id) => setCart((c) => addToCart(c, id))

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <h1>Factory Shop</h1>
          <LiveBadge />
        </div>
        <a className="profile" href="#cart">
          👤 {user.name} · 🛒 {count}
        </a>
      </header>
      <p className="promo">🚚 Free shipping on orders over {money(FREE_SHIPPING_THRESHOLD)}</p>
      <main className="layout">
        <div className="catalog">
          <Recommendations products={recommended} onAdd={onAdd} />
          <ProductGrid products={products} onAdd={onAdd} />
        </div>
        <Cart cart={cart} setCart={setCart} />
      </main>
    </div>
  )
}
