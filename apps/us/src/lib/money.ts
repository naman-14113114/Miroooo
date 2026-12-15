export const cents = (value: number) => Math.round((value + Number.EPSILON) * 100);
export const roundMoney = (value: number) => cents(value) / 100;

export function formatPriceAmount(amount: number): string {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export const formatUSD = formatPriceAmount;
export const formatGBP = formatPriceAmount;

export const savingPercent = (price: number, compareAt: number) =>
  compareAt > 0 ? Math.round((1 - price / compareAt) * 100) : 0;
