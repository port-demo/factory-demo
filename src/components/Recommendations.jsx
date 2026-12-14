import ProductCard from './ProductCard.jsx'

// Renders what recommendation-service picked. No rules here.
export default function Recommendations({ products, onAdd }) {
  if (products.length === 0) return null
  return (
    <section className="recommendations" aria-labelledby="recommendations-title">
      <div className="section-head">
        <h2 id="recommendations-title">Recommended for you</h2>
      </div>
      <div className="grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}
