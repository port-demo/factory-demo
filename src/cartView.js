// The full-page cart view lives at the shop's own URL with ?view=cart, so it opens in a new tab with no router.
const CART_VIEW_HREF = '?view=cart'

export const isCartView = (search) => new URLSearchParams(search).get('view') === 'cart'

// Attributes for the "open the cart in a new tab" link next to the Cart button.
export const cartTabLinkProps = () => ({
  href: CART_VIEW_HREF,
  target: '_blank',
  rel: 'noopener noreferrer',
  'aria-label': 'Open cart in a new tab',
  title: 'Open cart in a new tab',
})
