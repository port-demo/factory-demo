import { recommend } from '../services/recommendation/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

export default function Recommendations({ cart, onAdd }) {
  const products = recommend(cart)
  if (products.length === 0) return null

  return (
    <section className="recommendations" aria-label="You might also like">
      <h3>You might also like</h3>
      {products.map((product) => (
        <div className="line" key={product.id}>
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span>
              {product.name}
              <span className="price"> {money(product.price)}</span>
            </span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
