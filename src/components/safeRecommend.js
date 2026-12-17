import { recommend } from '../services/recommendations/index.js'

// Recommendations are optional: if the service throws, show none instead of breaking the cart.
// `recommendFn` is a parameter so the failure case can be tested.
export function safeRecommend(cart, recommendFn = recommend) {
  try {
    return recommendFn(cart)
  } catch {
    return []
  }
}
