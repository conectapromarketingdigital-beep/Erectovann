/**
 * Centralized analytics helper.
 * Maps internal event names to Meta Pixel and TikTok Pixel events.
 * Safe to call even if pixels are not loaded — all calls are guarded.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: {
      track: (event: string, payload?: Record<string, unknown>) => void;
      page: () => void;
    };
  }
}

export interface TrackPayload {
  content_name?: string;
  content_type?: string;
  value?: number;
  currency?: string;
  city?: string;
  step_name?: string;
  checkout_type?: 'amostra_gratis' | 'tratamento_2_meses';
  [key: string]: unknown;
}

type InternalEvent =
  | 'page_view'
  | 'view_vsl'
  | 'start_checkout'
  | 'delivery_step'
  | 'offer_view'
  | 'offer_click_add_to_cart'
  | 'payment_click';

interface PixelMapping {
  meta: string;
  tiktok: string;
}

const EVENT_MAP: Record<InternalEvent, PixelMapping> = {
  page_view:               { meta: 'PageView',         tiktok: 'PageView' },
  view_vsl:                { meta: 'ViewContent',       tiktok: 'ViewContent' },
  start_checkout:          { meta: 'InitiateCheckout',  tiktok: 'InitiateCheckout' },
  delivery_step:           { meta: 'AddPaymentInfo',    tiktok: 'AddPaymentInfo' },
  offer_view:              { meta: 'ViewContent',       tiktok: 'ViewContent' },
  offer_click_add_to_cart: { meta: 'AddToCart',         tiktok: 'AddToCart' },
  payment_click:           { meta: 'Purchase',          tiktok: 'CompletePayment' },
};

const BASE_PAYLOAD: TrackPayload = {
  content_name: 'Erectovan',
  content_type: 'product',
  currency: 'BRL',
};

function safeMetaTrack(event: string, payload: TrackPayload): void {
  try {
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', event, { ...BASE_PAYLOAD, ...payload });
    }
  } catch {
    // never break the funnel
  }
}

function safeTikTokTrack(event: string, payload: TrackPayload): void {
  try {
    if (typeof window !== 'undefined' && window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track(event, { ...BASE_PAYLOAD, ...payload });
    }
  } catch {
    // never break the funnel
  }
}

/**
 * Fire a tracking event to both Meta and TikTok pixels.
 * @param internalEvent - internal event name from InternalEvent union
 * @param payload - optional structured payload
 */
export function trackEvent(internalEvent: InternalEvent, payload: TrackPayload = {}): void {
  const mapping = EVENT_MAP[internalEvent];
  if (!mapping) return;
  safeMetaTrack(mapping.meta, payload);
  safeTikTokTrack(mapping.tiktok, payload);
}

/**
 * Fire a page view to both pixels.
 * Call this on every route change.
 */
export function trackPageView(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
  } catch { /* noop */ }
  try {
    if (typeof window !== 'undefined' && window.ttq && typeof window.ttq.page === 'function') {
      window.ttq.page();
    }
  } catch { /* noop */ }
}

/**
 * Safe redirect that fires a pixel event before navigating.
 * Uses navigator.sendBeacon as a best-effort approach, then redirects.
 */
export function trackAndRedirect(
  internalEvent: InternalEvent,
  url: string,
  payload: TrackPayload = {},
): void {
  trackEvent(internalEvent, payload);
  // Give pixels ~300ms to flush, then open the URL
  setTimeout(() => {
    window.open(url, '_blank', 'noopener,noreferrer');
  }, 300);
}
