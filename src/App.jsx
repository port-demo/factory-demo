import { useState } from 'react'
import { products } from './data/products.js'
import { user, initialCart } from './data/user.js'
import { addToCart, FREE_SHIPPING_THRESHOLD, money } from './cart.js'
import ProductDetail from './components/ProductDetail.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'

export default function App() {
  const [cart, setCart] = useState(initialCart)
  const [selectedId, setSelectedId] = useState(null)
  const selected = products.find((p) => p.id === selectedId)
  const onAdd = (id) => setCart((c) => addToCart(c, id))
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
        {selected ? (
          <ProductDetail product={selected} cart={cart} onAdd={onAdd} onBack={() => setSelectedId(null)} />
        ) : (
          <ProductGrid products={products} onAdd={onAdd} onOpen={setSelectedId} />
        )}
        <Cart cart={cart} setCart={setCart} />
      </main>
    </div>
  )
}
