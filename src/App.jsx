import { useState } from 'react'
import { products } from './data/products.js'
import { user, initialCart } from './data/user.js'
import { addToCart, FREE_SHIPPING_THRESHOLD, money } from './cart.js'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'

export default function App() {
  const [cart, setCart] = useState(initialCart)
  const addProduct = (id) => setCart((c) => addToCart(c, id))
  const count = cart.reduce((n, l) => n + l.qty, 0)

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
        <ProductGrid products={products} onAdd={addProduct} />
        <Cart cart={cart} setCart={setCart} onAdd={addProduct} />
      </main>
    </div>
  )
}
