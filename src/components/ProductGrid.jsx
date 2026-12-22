import { useState } from 'react'
import { productColors } from '../services/catalog/index.js'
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

function ProductCard({ product: p, onAdd }) {
  const hue = CATEGORY_HUE[p.category] ?? 'grey'
  const colors = productColors(p)
  const [color, setColor] = useState(colors[0])
  return (
    <article className="ds-card card">
      <ProductImage product={p} />
      <div className="card-body">
        <Label hue={hue}>{p.category}</Label>
        <h3 title={p.name}>{p.name}</h3>
        <p className="price">{money(p.price)}</p>
        {colors.length > 0 && (
          <label className="color-field">
            <span>Color</span>
            <select className="color-select" value={color} onChange={(e) => setColor(e.target.value)}>
              {colors.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <Button variant="contained" onClick={() => onAdd(p.id, color)}>
        Add to cart
      </Button>
    </article>
  )
}

export default function ProductGrid({ products, onAdd }) {
  return (
    <section>
      <div className="section-head">
        <h2>Products</h2>
        <p>{products.length} items</p>
      </div>
      <div className="grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}
