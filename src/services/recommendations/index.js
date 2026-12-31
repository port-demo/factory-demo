// recommendations-service public API. Other code imports from here only, never from ./recommendations.js.
import { listProducts, popularityOf } from '../catalog/index.js'
import { getHistory } from '../profile/index.js'
import { recommend } from './recommendations.js'

// Up to 4 products for this cart: the cart is a list of { productId, qty } lines (as cart-service returns it).
export const getRecommendations = (cart) =>
  recommend({ products: listProducts(), cart, history: getHistory(), popularity: popularityOf })
