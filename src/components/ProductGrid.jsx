import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import Label from '../design/Label.jsx'
import ProductImage from './ProductImage.jsx'

// One hue per category: the emerald, gold and steel pairs in tokens.css.
const CATEGORY_HUE = {
  Bags: 'steel',
  Drinkware: 'emerald',
  Audio: 'gold',
  Home: 'emerald',
  Stationery: 'gold',
  Apparel: 'steel',
  Fitness: 'emerald',
  Tech: 'steel',
  Accessories: 'gold',
}

export default function ProductGrid({ products, onAdd }) {
  return (
    <section>
      <div className="section-head">
        <h2>The Emperor's Wares</h2>
        <p>{products.length} treasures</p>
      </div>
      <div className="grid">
        {products.map((p) => {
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
                Claim for Doom
              </Button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
