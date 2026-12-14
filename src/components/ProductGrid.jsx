import ProductCard from './ProductCard.jsx'

export default function ProductGrid({ products, onAdd }) {
  return (
    <section>
      <div className="section-head">
        <h2>Products</h2>
        <p>{products.length} items</p>
      </div>
      <div className="grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}
