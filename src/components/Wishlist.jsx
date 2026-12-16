import { money } from '../services/pricing/index.js'
import { wishlistItems } from '../services/wishlist/index.js'
import Button from '../design/Button.jsx'
import Label from '../design/Label.jsx'
import ProductImage from './ProductImage.jsx'

export default function Wishlist({ wishlist, onAdd, onRemove }) {
  const items = wishlistItems(wishlist)

  return (
    <section className="wishlist" id="wishlist" aria-labelledby="wishlist-title">
      <div className="section-head">
        <h2 id="wishlist-title">Wishlist</h2>
        <p>{items.length} {items.length === 1 ? 'item' : 'items'}</p>
      </div>
      {items.length === 0 && <p className="wishlist-empty">Star a product to save it here for later.</p>}
      {items.length > 0 && (
        <ul className="wishlist-list ds-card">
          {items.map(({ productId, product, available }) => (
            <li className={available ? 'wishlist-row' : 'wishlist-row unavailable'} key={productId}>
              <span className="line-name">
                {product && <ProductImage product={product} className="thumb" />}
                <span className="wishlist-name">
                  <span>{product ? product.name : `Product ${productId}`}</span>
                  {product && <span className="price">{money(product.price)}</span>}
                </span>
                {!available && <Label hue="grey">Unavailable</Label>}
              </span>
              <span className="wishlist-actions">
                <Button size="small" variant="contained" disabled={!available} onClick={() => onAdd(productId)}>
                  Add to cart
                </Button>
                <Button size="small" onClick={() => onRemove(productId)} aria-label={`Remove ${product ? product.name : `product ${productId}`} from wishlist`}>
                  Remove
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
