export function bondPrice(redemption: number, coupon: number, periods: number, rate: number) {
  if (rate === 0) return redemption + coupon * periods;
  const discountedExponent = -periods * Math.log1p(rate);
  return redemption * Math.exp(discountedExponent) + (coupon === 0 ? 0 : coupon * -Math.expm1(discountedExponent) / rate);
}

export function solvePeriodicYield(price: number, redemption: number, coupon: number, periods: number) {
  let low = -0.99999999;
  let high = 1;
  while (bondPrice(redemption, coupon, periods, high) > price) high *= 2;
  if (bondPrice(redemption, coupon, periods, low) < price) return null;
  for (let i = 0; i < 140; i++) {
    const middle = (low + high) / 2;
    if (bondPrice(redemption, coupon, periods, middle) > price) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}
