import { useEffect, useState } from 'react'
import { listProducts } from './services/catalog/index.js'
import { getCurrentUser } from './services/profile/index.js'
import { loadCart, addToCart, itemCount } from './services/cart/index.js'
import { loadWishlist, toggleWishlist, removeFromWishlist, wishlistCount } from './services/wishlist/index.js'
import { FREE_SHIPPING_THRESHOLD, money } from './services/pricing/index.js'
import PortGlyph from './design/PortGlyph.jsx'
import Button from './design/Button.jsx'
import ProductGrid from './components/ProductGrid.jsx'
import Cart from './components/Cart.jsx'
import Wishlist from './components/Wishlist.jsx'
import LiveBadge from './components/LiveBadge.jsx'

const onWishlistPage = () => window.location.hash === '#wishlist'

export default function App() {
  const user = getCurrentUser()
  const [cart, setCart] = useState(loadCart)
  const [wishlist, setWishlist] = useState(loadWishlist)
  const [showWishlist, setShowWishlist] = useState(onWishlistPage)
  const count = itemCount(cart)

  useEffect(() => {
    const onHashChange = () => setShowWishlist(onWishlistPage())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const moveToCart = (id) => {
    setCart((c) => addToCart(c, id))
    setWishlist(removeFromWishlist(wishlist, id))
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
          <a className="cart-link" href="#wishlist">
            <Button size="small">
              Wishlist <span className="counter">{wishlistCount(wishlist)}</span>
            </Button>
          </a>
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
        {showWishlist ? (
          <Wishlist wishlist={wishlist} onRemove={(id) => setWishlist(removeFromWishlist(wishlist, id))} onMoveToCart={moveToCart} />
        ) : (
          <ProductGrid
            products={listProducts()}
            onAdd={(id) => setCart((c) => addToCart(c, id))}
            wishlist={wishlist}
            onToggleSave={(id) => setWishlist(toggleWishlist(wishlist, id))}
          />
        )}
        <Cart cart={cart} setCart={setCart} />
      </main>
    </div>
  )
}
