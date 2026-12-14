import { listSimilarProducts } from '../services/recommendations/index.js'
import { money } from '../services/pricing/index.js'
import ProductImage from './ProductImage.jsx'

// "Similar products" under the product detail. Renders nothing when there is nothing to recommend.
export default function SimilarProducts({ product, onOpen }) {
  const similar = listSimilarProducts(product.id)
  if (similar.length === 0) return null
  return (
    <section className="similar" aria-labelledby="similar-heading">
      <h2 id="similar-heading">Similar products</h2>
      <div className="similar-grid">
        {similar.map((p) => (
          <article className="ds-card card" key={p.id}>
            <div className="card-image" onClick={() => onOpen(p.id)}>
              <ProductImage product={p} />
            </div>
            <div className="card-body">
              <h3 title={p.name}>
                <button type="button" className="link-button" onClick={() => onOpen(p.id)}>
                  {p.name}
                </button>
              </h3>
              <p className="price">{money(p.price)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
