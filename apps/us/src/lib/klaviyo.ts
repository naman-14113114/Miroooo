export type KlaviyoCommand = [string, ...unknown[]];

declare global {
  interface Window {
    klaviyo?: KlaviyoCommand[];
    _klOnsite?: KlaviyoCommand[];
  }
}

export function isKlaviyoStorefront(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return (
    host === 'www.miroooo.us' ||
    host === 'miroooo.us' ||
    host === 'trymiroooo.com' ||
    host === 'www.trymiroooo.com' ||
    host.endsWith('.vercel.app') ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
}

// Klaviyo's supported queue is shared with the asynchronously loaded SDK.
// A separate window.klaviyo array can leave pre-load events stranded.
export function queueKlaviyo(command: KlaviyoCommand): boolean {
  if (!isKlaviyoStorefront()) return false;
  try {
    window._klOnsite = window._klOnsite || [];
    window._klOnsite.push(command);
    return true;
  } catch {
    // An unavailable marketing integration must never interrupt checkout.
    return false;
  }
}
