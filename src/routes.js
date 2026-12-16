// Address-based routing for the shop, using the URL hash so no server or library is needed.
// '#product/3' is the page of product 3. Anything else ('', '#cart', '#products') is the product list.
export const productPath = (id) => `#product/${id}`

export const parseRoute = (hash = '') => {
  const m = /^#product\/(.*)$/.exec(hash)
  if (!m) return { name: 'home' }
  return { name: 'product', id: /^\d+$/.test(m[1]) ? Number(m[1]) : null }
}

// Changes only when the shown page changes, not for in-page anchors like '#cart'.
export const routeKey = (route) => (route.name === 'product' ? `product:${route.id}` : 'home')
