export function usCopy(text: string): string {
  return text
    .replaceAll('£2.99', '$2.99')
    .replaceAll('£49', '$59')
    .replaceAll('£10', '$10')
    .replace(/\bcolour/gi, match => match[0] === 'C' ? 'Color' : 'color')
    .replace(/\baluminium\b/gi, match => match[0] === 'A' ? 'Aluminum' : 'aluminum')
    .replace(/\bfulfilment\b/gi, match => match[0] === 'F' ? 'Fulfillment' : 'fulfillment')
    .replace(/\b(UK|British) (shipping|delivery|orders|customers|market)\b/gi, 'US $2');
}

export const usDelivery = 'Tracked shipping is $2.99 below $59 after discounts and free from $59. Orders are processed in 1–3 business days. Tracking is provided after dispatch.';

export function usFaq(question: string, answer: string): string {
  return /shipping|delivery timeframe/i.test(question) ? usDelivery : usCopy(answer);
}
