import { recommendProducts } from '../services/catalog/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

export default function Recommendations({ cart, onAdd }) {
  const products = recommendProducts(cart.map((l) => l.productId))
  if (products.length === 0) return null

  return (
    <section className="recommendations" aria-labelledby="recommendations-title">
      <h3 id="recommendations-title">You might also like</h3>
      {products.map((product) => (
        <div className="recommendation" key={product.id}>
          <ProductImage product={product} className="thumb" />
          <span className="recommendation-name">{product.name}</span>
          <span className="recommendation-price">{money(product.price)}</span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
