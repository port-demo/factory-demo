import { useState } from 'react'
import { filterProducts } from '../services/catalog/index.js'
import { money } from '../services/pricing/index.js'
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

export default function ProductGrid({ products, onAdd }) {
  const [query, setQuery] = useState('')
  const visible = filterProducts(products, query)

  return (
    <section>
      <div className="section-head">
        <h2>Products</h2>
        <div className="section-tools">
          <input
            type="search"
            className="search-input"
            aria-label="Filter products"
            placeholder="Filter products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <p aria-live="polite">{visible.length} items</p>
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="empty-state" role="status">
          <p>No products match</p>
          <Button size="small" onClick={() => setQuery('')}>
            Clear
          </Button>
        </div>
      ) : (
        <div className="grid">
          {visible.map((p) => {
            const hue = CATEGORY_HUE[p.category] ?? 'grey'
            return (
              <article className="ds-card card" key={p.id}>
                <ProductImage product={p} />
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
      )}
    </section>
  )
}
