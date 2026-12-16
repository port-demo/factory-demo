// The app has no router: the view is chosen by the URL hash. Unknown or empty hashes show the shop.
export function viewFromHash(hash) {
  return hash === '#about' ? 'about' : 'shop'
}
