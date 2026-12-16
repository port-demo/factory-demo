import { getProduct, getRecommendations } from '../services/catalog/index.js'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import Label from '../design/Label.jsx'
import ProductImage from './ProductImage.jsx'
import ProductCard from './ProductCard.jsx'
import { categoryHue } from './categoryHue.js'

export default function ProductPage({ id, onAdd }) {
  const product = id === null ? undefined : getProduct(id)

  if (!product) {
    return (
      <section className="product-page">
        <a className="back-link" href="#products">← Back to the shop</a>
        <h2 className="not-found">Product not found</h2>
        <p className="product-description">We could not find that product. <a href="#products">Browse all products</a>.</p>
      </section>
    )
  }

  const recommended = getRecommendations(product.id)
  return (
    <section className="product-page">
      <a className="back-link" href="#products">← Back to products</a>
      <article className="ds-card product-detail">
        <ProductImage product={product} className="product-detail-img" />
        <div className="product-detail-info">
          <Label hue={categoryHue(product.category)}>{product.category}</Label>
          <h2>{product.name}</h2>
          <p className="price product-detail-price">{money(product.price)}</p>
          <p className="product-description">{product.description}</p>
          <Button variant="contained" onClick={() => onAdd(product.id)}>
            Add to cart
          </Button>
        </div>
      </article>
      <section className="recommended" aria-labelledby="recommended-title">
        <div className="section-head">
          <h2 id="recommended-title">Recommended products</h2>
        </div>
        <div className="grid">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={onAdd} />
          ))}
        </div>
      </section>
    </section>
  )
}
