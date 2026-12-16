import { money } from '../services/pricing/index.js'
import { productPath } from '../routes.js'
import Button from '../design/Button.jsx'
import Label from '../design/Label.jsx'
import ProductImage from './ProductImage.jsx'
import { categoryHue } from './categoryHue.js'

export default function ProductCard({ product: p, onAdd }) {
  return (
    <article className="ds-card card">
      <a className="card-link" href={productPath(p.id)}>
        <ProductImage product={p} />
        <div className="card-body">
          <Label hue={categoryHue(p.category)}>{p.category}</Label>
          <h3 title={p.name}>{p.name}</h3>
          <p className="price">{money(p.price)}</p>
        </div>
      </a>
      <Button variant="contained" onClick={() => onAdd(p.id)}>
        Add to cart
      </Button>
    </article>
  )
}
