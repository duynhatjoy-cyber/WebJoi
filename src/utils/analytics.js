const ANALYTICS_LOG_KEY = 'joi_analytics_events';

/**
 * Fires standardized E-commerce / Booking funnel events to GA4 (gtag/dataLayer),
 * Meta Pixel (fbq), and TikTok Pixel (ttq), while keeping a session debug log.
 */
export function trackFunnelEvent(eventName, payload = {}) {
  const entry = {
    event: eventName,
    timestamp: new Date().toISOString(),
    ...payload
  };

  try {
    if (typeof window !== 'undefined') {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push(entry);
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, payload);
      }
      if (typeof window.fbq === 'function') {
        const fbMap = {
          page_view: 'PageView',
          view_property: 'ViewContent',
          search_availability: 'Search',
          select_room_rate: 'AddToCart',
          begin_checkout: 'InitiateCheckout',
          add_payment_info: 'AddPaymentInfo',
          booking_confirmed: 'Purchase'
        };
        window.fbq('track', fbMap[eventName] || eventName, payload);
      }
      if (window.ttq && typeof window.ttq.track === 'function') {
        window.ttq.track(eventName, payload);
      }
    }

    const prev = JSON.parse(sessionStorage.getItem(ANALYTICS_LOG_KEY) || '[]');
    sessionStorage.setItem(ANALYTICS_LOG_KEY, JSON.stringify([...prev.slice(-24), entry]));
  } catch {
    // Ignore analytics or storage errors
  }
}
