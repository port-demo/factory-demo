import { useEffect, useState } from 'react'
import { listCategoryCounts, filterProducts, parseCategories } from './services/catalog/index.js'
import { getCurrentUser } from './services/profile/index.js'
import { loadCart, addToCart, itemCount } from './services/cart/index.js'
import { FREE_SHIPPING_THRESHOLD, money } from './services/pricing/index.js'
import PortGlyph from './design/PortGlyph.jsx'
import Button from './design/Button.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import ProductFilters from './components/ProductFilters.jsx'
import Cart from './components/Cart.jsx'
import LiveBadge from './components/LiveBadge.jsx'

const typesFromLink = () => parseCategories(new URLSearchParams(window.location.search).get('type') ?? '')

function writeTypesToLink(types) {
  const url = new URL(window.location.href)
  if (types.length > 0) url.searchParams.set('type', types.join(','))
  else url.searchParams.delete('type')
  // URLSearchParams would encode the comma; keep the link readable.
  const search = url.search.replace(/%2C/g, ',')
  window.history.replaceState(null, '', url.pathname + search + url.hash)
}

export default function App() {
  const user = getCurrentUser()
  const [cart, setCart] = useState(loadCart)
  const count = itemCount(cart)
  const [selectedTypes, setSelectedTypes] = useState(typesFromLink)
  const products = filterProducts(selectedTypes)

  useEffect(() => writeTypesToLink(selectedTypes), [selectedTypes])
  const toggleType = (type) =>
    setSelectedTypes((cur) => parseCategories((cur.includes(type) ? cur.filter((t) => t !== type) : [...cur, type]).join(',')))
  const clearTypes = () => setSelectedTypes([])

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
        <ProductGrid
          products={products}
          filtered={selectedTypes.length > 0}
          onClearFilters={clearTypes}
          onAdd={(id) => setCart((c) => addToCart(c, id))}
        >
          <ProductFilters counts={listCategoryCounts()} selected={selectedTypes} onToggle={toggleType} onClear={clearTypes} />
        </ProductGrid>
        <Cart cart={cart} setCart={setCart} />
      </main>
    </div>
  )
}
