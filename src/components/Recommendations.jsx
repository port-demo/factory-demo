import { addToCart } from '../services/cart/index.js'
import { recommendFor } from '../services/recommendation/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

export default function Recommendations({ cart, setCart }) {
  const products = recommendFor(cart)
  if (products.length === 0) return null

  return (
    <section className="recommendations" aria-labelledby="recommendations-title">
      <h3 id="recommendations-title">You might also like</h3>
      {products.map((product) => (
        <div className="line" key={product.id}>
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span className="rec-info">
              <span>{product.name}</span>
              <span className="price">{money(product.price)}</span>
            </span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => setCart(addToCart(cart, product.id))}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
