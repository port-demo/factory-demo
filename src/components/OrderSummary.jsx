import { useEffect } from 'react'
import { money } from '../services/pricing/index.js'
import Button from '../design/Button.jsx'
import ProductImage from './ProductImage.jsx'

// Order summary for a "Buy now" purchase of one product. summary comes from buyNowSummary().
export default function OrderSummary({ summary, onConfirm, onCancel }) {
  const { product, qty } = summary

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="overlay" onClick={onCancel}>
      <div
        className="ds-card order-summary"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-summary-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="order-summary-title">Order summary</h2>
        <div className="line">
          <span className="line-name">
            <ProductImage product={product} className="thumb" />
            <span>{product.name}</span>
          </span>
          <span>Qty {qty}</span>
          <span>{money(summary.subtotal)}</span>
        </div>
        <hr />
        <div className="row"><span>Shipping</span><span>{money(summary.shipping)}</span></div>
        <div className="row total"><span>Total</span><span>{money(summary.total)}</span></div>
        <div className="order-actions">
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="contained" onClick={onConfirm} autoFocus>
            Confirm order
          </Button>
        </div>
      </div>
    </div>
  )
}
