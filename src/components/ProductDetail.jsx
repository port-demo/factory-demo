import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import Label from '../design/Label.jsx'
import ProductImage from './ProductImage.jsx'
import SimilarProducts from './SimilarProducts.jsx'
import { CATEGORY_HUE } from './ProductGrid.jsx'

export default function ProductDetail({ product, onAdd, onBack, onOpen }) {
  return (
    <section>
      <Button size="small" onClick={onBack}>
        ← All products
      </Button>
      <article className="ds-card detail">
        <ProductImage product={product} />
        <div className="detail-body">
          <Label hue={CATEGORY_HUE[product.category] ?? 'grey'}>{product.category}</Label>
          <h2>{product.name}</h2>
          <p className="price">{money(product.price)}</p>
          <Button variant="contained" onClick={() => onAdd(product.id)}>
            Add to cart
          </Button>
        </div>
      </article>
      <SimilarProducts product={product} onOpen={onOpen} />
    </section>
  )
}
