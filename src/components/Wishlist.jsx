import { money } from '../services/pricing/index.js'
import { getProduct } from '../services/catalog/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

export default function Wishlist({ wishlist, onRemove, onMoveToCart }) {
  const products = wishlist.map(getProduct).filter(Boolean)

  return (
    <section id="wishlist">
      <div className="section-head">
        <h2>Wishlist</h2>
        <p>{products.length} saved</p>
      </div>
      {products.length === 0 ? (
        <div className="ds-card wishlist-empty">
          <p>Your wishlist is empty</p>
          <a href="#">Back to products</a>
        </div>
      ) : (
        <div className="ds-card wishlist-list">
          {products.map((p) => (
            <div className="wishlist-item" key={p.id}>
              <span className="line-name">
                <ProductImage product={p} className="thumb" />
                <span>
                  <span className="wishlist-name">{p.name}</span>
                  <span className="price">{money(p.price)}</span>
                </span>
              </span>
              <span className="wishlist-actions">
                <Button size="small" aria-label={`Remove ${p.name} from wishlist`} onClick={() => onRemove(p.id)}>
                  Remove
                </Button>
                <Button size="small" variant="contained" aria-label={`Move ${p.name} to cart`} onClick={() => onMoveToCart(p.id)}>
                  Move to cart
                </Button>
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
