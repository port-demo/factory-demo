import { getRecommendations } from '../services/recommendation/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// "You may also like" list for the cart page. The ranking lives in recommendation-service.
export default function Recommendations({ cart, viewedIds, onAdd }) {
  const items = getRecommendations(cart, viewedIds)
  if (items.length === 0) return null

  return (
    <section className="recommendations" aria-labelledby="reco-title">
      <h3 id="reco-title">You may also like</h3>
      {items.map((product) => (
        <div className="reco-line" key={product.id}>
          <ProductImage product={product} className="thumb" />
          <span className="reco-info">
            <span className="reco-name" title={product.name}>{product.name}</span>
            <span className="price">{money(product.price)}</span>
          </span>
          <Button size="small" aria-label={`Add ${product.name} to cart`} onClick={() => onAdd(product.id)}>
            Add
          </Button>
        </div>
      ))}
    </section>
  )
}
