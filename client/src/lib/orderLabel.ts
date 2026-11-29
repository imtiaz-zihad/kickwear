// Friendly order number: KW10100. Old orders (no number yet) keep their short id.
export const orderLabel = (o: { _id: string; orderNo?: number | null }): string =>
  o.orderNo ? `KW${o.orderNo}` : o._id.slice(-6).toUpperCase();