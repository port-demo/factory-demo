import { money } from '../services/pricing/index.js'
import { isWishlisted } from '../services/wishlist/index.js'
import Button from '../design/Button.jsx'
import Label from '../design/Label.jsx'
import ProductImage from './ProductImage.jsx'

// One hue per category. Hues come from the design system's categorical palette.
const CATEGORY_HUE = {
  Bags: 'purple',
  Drinkware: 'turquoise',
  Audio: 'ocean-blue',
  Home: 'orange',
  Stationery: 'yellow',
  Apparel: 'pink',
  Fitness: 'green',
  Tech: 'blue',
  Accessories: 'brown',
}

function Star({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        d="M12 3.5l2.6 5.3 5.9.9-4.25 4.15 1 5.85L12 16.9l-5.25 2.8 1-5.85L3.5 9.7l5.9-.9L12 3.5z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function ProductGrid({ products, onAdd, wishlist, onToggleWishlist }) {
  return (
    <section>
      <div className="section-head">
        <h2>Products</h2>
        <p>{products.length} items</p>
      </div>
      <div className="grid">
        {products.map((p) => {
          const hue = CATEGORY_HUE[p.category] ?? 'grey'
          const starred = isWishlisted(wishlist, p.id)
          return (
            <article className="ds-card card" key={p.id}>
              <div className="card-media">
                <ProductImage product={p} />
                <button
                  type="button"
                  className={starred ? 'star-toggle starred' : 'star-toggle'}
                  aria-pressed={starred}
                  aria-label={starred ? 'Remove from wishlist' : 'Add to wishlist'}
                  title={starred ? 'Remove from wishlist' : 'Add to wishlist'}
                  onClick={() => onToggleWishlist(p.id)}
                >
                  <Star filled={starred} />
                </button>
              </div>
              <div className="card-body">
                <Label hue={hue}>{p.category}</Label>
                <h3 title={p.name}>{p.name}</h3>
                <p className="price">{money(p.price)}</p>
              </div>
              <Button variant="contained" onClick={() => onAdd(p.id)}>
                Add to cart
              </Button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
