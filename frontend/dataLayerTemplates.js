/**
 * Big Appetite GTM DataLayer Templates
 * Auto-generated from event dictionary
 * 
 * Usage: Import this file and call the tracking functions in your application
 */

// Initialize dataLayer
window.dataLayer = window.dataLayer || [];

/**
 * Push event to dataLayer
 * @param {Object} eventData - Event data object
 */
function pushEvent(eventData) {
  window.dataLayer.push(eventData);
}

// ========================================
// EVENT TRACKING FUNCTIONS
// ========================================

/**
 * Homepage viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on initial load and SPA route change.
 * @param {Object} params - Event parameters
 */
export function track_page_view_home(params = {}) {
  pushEvent({
    event: 'page_view_home',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User submits the pop-up lead form
 * GA4: generate_lead | Meta: Lead
 * Note: Used for lead-gen conversions
 * @param {Object} params - Event parameters
 */
export function track_form_submit___(params = {}) {
  pushEvent({
    event: 'form_submit 🆕',
  form_id: params.form_id || 'example_id_123',
  form_name: params.form_name || 'Example Name',
  page_location: params.page_location || 'example_value',
  email: params.email || 'user@example.com',
    timestamp: new Date().toISOString()
  });
}

/**
 * Click subscribe/join
 * GA4: generate_lead | Meta: Lead
 * Note: CRM trigger
 * @param {Object} params - Event parameters
 */
export function track_subscribe_click(params = {}) {
  pushEvent({
    event: 'subscribe_click',
  button_text: params.button_text || 'example_value',
  page_location: params.page_location || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Menu page viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_menu(params = {}) {
  pushEvent({
    event: 'page_view_menu',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Find us page viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_find_us(params = {}) {
  pushEvent({
    event: 'page_view_find_us',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Allergens page viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_allergens(params = {}) {
  pushEvent({
    event: 'page_view_allergens',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Wingpedia hub viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_wingpedia(params = {}) {
  pushEvent({
    event: 'page_view_wingpedia',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Shop merch page viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_shop_merch(params = {}) {
  pushEvent({
    event: 'page_view_shop_merch',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Earn with us page viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_earn_with_us(params = {}) {
  pushEvent({
    event: 'page_view_earn_with_us',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Wings at work page viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_wings_at_work(params = {}) {
  pushEvent({
    event: 'page_view_wings_at_work',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Student perks page viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_student_perks(params = {}) {
  pushEvent({
    event: 'page_view_student_perks',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Privacy policy viewed
 * GA4: page_view | Meta: PageView
 * Note: Fire on SPA route change as well.
 * @param {Object} params - Event parameters
 */
export function track_page_view_privacy(params = {}) {
  pushEvent({
    event: 'page_view_privacy',
  page_title: params.page_title || 'example_value',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User clicks 'View menu' CTA
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_menu_click(params = {}) {
  pushEvent({
    event: 'menu_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Find your shack' CTA
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_find_shack_click(params = {}) {
  pushEvent({
    event: 'find_shack_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Chat with us' link/button
 * GA4: cta_click | Meta: Contact
 * @param {Object} params - Event parameters
 */
export function track_chat_with_us_click(params = {}) {
  pushEvent({
    event: 'chat_with_us_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Find us' link
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_find_us_click(params = {}) {
  pushEvent({
    event: 'find_us_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Earn with us' link
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_earn_with_us_click(params = {}) {
  pushEvent({
    event: 'earn_with_us_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Wings at work' link
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_wings_at_work_click(params = {}) {
  pushEvent({
    event: 'wings_at_work_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Student perks' link
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_student_perks_click(params = {}) {
  pushEvent({
    event: 'student_perks_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Allergens' link
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_allergens_click(params = {}) {
  pushEvent({
    event: 'allergens_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Read Wingpedia' link
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_wingpedia_click(params = {}) {
  pushEvent({
    event: 'wingpedia_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks 'Shop merch' link
 * GA4: cta_click | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_shop_merch_click(params = {}) {
  pushEvent({
    event: 'shop_merch_click',
  button_text: params.button_text || 'example_value',
  page_url: params.page_url || 'https://example.com',
  cta_position: params.cta_position || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks Apple store badge
 * GA4: app_store_click | Meta: ViewContent
 * Note: Use to optimise app acquisition.
 * @param {Object} params - Event parameters
 */
export function track_app_download_click_apple(params = {}) {
  pushEvent({
    event: 'app_download_click_apple',
  store: params.store || 'example_value',
  page_url: params.page_url || 'https://example.com',
    timestamp: new Date().toISOString()
  });
}

/**
 * Clicks Google store badge
 * GA4: app_store_click | Meta: ViewContent
 * Note: Use to optimise app acquisition.
 * @param {Object} params - Event parameters
 */
export function track_app_download_click_google(params = {}) {
  pushEvent({
    event: 'app_download_click_google',
  store: params.store || 'example_value',
  page_url: params.page_url || 'https://example.com',
    timestamp: new Date().toISOString()
  });
}

/**
 * Get Free Wings popup opens
 * GA4: view_promotion | Meta: ViewContent
 * Note: Popup title should be 'Get 6 free wings'.
 * @param {Object} params - Event parameters
 */
export function track_popup_open(params = {}) {
  pushEvent({
    event: 'popup_open',
  popup_id: params.popup_id || 'example_id_123',
  popup_title: params.popup_title || 'example_value',
  trigger_source: params.trigger_source || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User submits the 'Get 6 free wings' popup form
 * GA4: form_submit | Meta: Lead
 * Note: Ensure button_text is 'Get free wings'.
 * @param {Object} params - Event parameters
 */
export function track_popup_submit(params = {}) {
  pushEvent({
    event: 'popup_submit',
  name: params.name || 'Example Name',
  email: params.email || 'user@example.com',
  postcode: params.postcode || 'example_value',
  button_text: params.button_text || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User closes the popup without submitting
 * GA4: dismiss_promotion | Meta: ClosePopup
 * Note: Useful for measuring popup friction.
 * @param {Object} params - Event parameters
 */
export function track_popup_close(params = {}) {
  pushEvent({
    event: 'popup_close',
  popup_id: params.popup_id || 'example_id_123',
  popup_title: params.popup_title || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User opens chat widget
 * GA4: view_search_results | Meta: Contact
 * Note: Fire on chat icon click.
 * @param {Object} params - Event parameters
 */
export function track_open_live_chat(params = {}) {
  pushEvent({
    event: 'open_live_chat',
  widget_name: params.widget_name || 'example_id_123',
  page_url: params.page_url || 'https://example.com',
    timestamp: new Date().toISOString()
  });
}

/**
 * User sends a message via live chat
 * GA4: generate_lead | Meta: Contact
 * Note: Do not capture message text; length only for privacy.
 * @param {Object} params - Event parameters
 */
export function track_chat_message_sent(params = {}) {
  pushEvent({
    event: 'chat_message_sent',
  widget_name: params.widget_name || 'example_id_123',
  message_length: params.message_length || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User views a specific product or flavour
 * GA4: view_item | Meta: ViewContent
 * @param {Object} params - Event parameters
 */
export function track_view_item(params = {}) {
  pushEvent({
    event: 'view_item',
  item_id: params.item_id || 'example_id_123',
  item_name: params.item_name || 'Example Name',
  category: params.category || 'example_value',
  price: params.price || '29.99',
  currency: params.currency || 'GBP',
    timestamp: new Date().toISOString()
  });
}

/**
 * User adds item(s) to cart
 * GA4: add_to_cart | Meta: AddToCart
 * @param {Object} params - Event parameters
 */
export function track_add_to_cart(params = {}) {
  pushEvent({
    event: 'add_to_cart',
  items: params.items || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User removes an item from the cart
 * GA4: remove_from_cart | Meta: RemoveFromCart
 * @param {Object} params - Event parameters
 */
export function track_remove_from_cart(params = {}) {
  pushEvent({
    event: 'remove_from_cart',
  item_id: params.item_id || 'example_id_123',
  item_name: params.item_name || 'Example Name',
  quantity: params.quantity || '1',
  price: params.price || '29.99',
    timestamp: new Date().toISOString()
  });
}

/**
 * User customises a product (add-ons, options, quantity change)
 * GA4: select_item | Meta: CustomizeProduct
 * Note: Use array for 'customisations'.
 * @param {Object} params - Event parameters
 */
export function track_product_customisation(params = {}) {
  pushEvent({
    event: 'product_customisation',
  item_id: params.item_id || 'example_id_123',
  item_name: params.item_name || 'Example Name',
  customisations: params.customisations || 'example_value',
  quantity: params.quantity || '1',
  price: params.price || '29.99',
  flavour: params.flavour || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User starts checkout
 * GA4: begin_checkout | Meta: InitiateCheckout
 * @param {Object} params - Event parameters
 */
export function track_begin_checkout(params = {}) {
  pushEvent({
    event: 'begin_checkout',
  items: params.items || 'example_value',
  cart_value: params.cart_value || '29.99',
  currency: params.currency || 'GBP',
  item_count: params.item_count || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User enters shipping or delivery details
 * GA4: add_shipping_info | Meta: AddShippingInfo
 * @param {Object} params - Event parameters
 */
export function track_add_shipping_info(params = {}) {
  pushEvent({
    event: 'add_shipping_info',
  delivery_method: params.delivery_method || 'example_value',
  delivery_fee: params.delivery_fee || 'example_value',
  postcode: params.postcode || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User enters payment details
 * GA4: add_payment_info | Meta: AddPaymentInfo
 * Note: Do not send PII or card details.
 * @param {Object} params - Event parameters
 */
export function track_add_payment_info(params = {}) {
  pushEvent({
    event: 'add_payment_info',
  payment_method: params.payment_method || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Completed order
 * GA4: purchase | Meta: Purchase
 * Note: Nested 'items' array required.
 * @param {Object} params - Event parameters
 */
export function track_purchase(params = {}) {
  pushEvent({
    event: 'purchase',
  transaction_id: params.transaction_id || 'example_id_123',
  value: params.value || '29.99',
  currency: params.currency || 'GBP',
  items: params.items || 'example_value',
  delivery_method: params.delivery_method || 'example_value',
  tax: params.tax || 'example_value',
  discounts: params.discounts || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Refund processed for an order
 * GA4: refund | Meta: Refund
 * @param {Object} params - Event parameters
 */
export function track_refund(params = {}) {
  pushEvent({
    event: 'refund',
  transaction_id: params.transaction_id || 'example_id_123',
  value: params.value || '29.99',
  currency: params.currency || 'GBP',
  items: params.items || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * New browsing session begins
 * GA4: session_start | Meta: PageView
 * Note: Fire once per session.
 * @param {Object} params - Event parameters
 */
export function track_session_start(params = {}) {
  pushEvent({
    event: 'session_start',
  session_id: params.session_id || 'example_id_123',
  page_url: params.page_url || 'https://example.com',
  referrer: params.referrer || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * UTM parameters detected and normalised
 * GA4: view_item_list | Meta: ViewContent
 * Note: Normalize source for OS attribution.
 * @param {Object} params - Event parameters
 */
export function track_utm_source_detected(params = {}) {
  pushEvent({
    event: 'utm_source_detected',
  utm_source: params.utm_source || 'example_value',
  utm_medium: params.utm_medium || 'example_value',
  utm_campaign: params.utm_campaign || 'example_value',
  utm_term: params.utm_term || 'example_value',
  utm_content: params.utm_content || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * User scrolls past a threshold
 * GA4: scroll | Meta: ViewContent
 * Note: Use thresholds: 25, 50, 75, 90.
 * @param {Object} params - Event parameters
 */
export function track_scroll_depth(params = {}) {
  pushEvent({
    event: 'scroll_depth',
  percent_scrolled: params.percent_scrolled || 'example_value',
  page_url: params.page_url || 'https://example.com',
    timestamp: new Date().toISOString()
  });
}

/**
 * User stays on page for given duration buckets
 * GA4: user_engagement | Meta: ViewContent
 * Note: Buckets: 10s, 30s, 60s, 120s.
 * @param {Object} params - Event parameters
 */
export function track_time_on_page(params = {}) {
  pushEvent({
    event: 'time_on_page',
  time_bucket: params.time_bucket || 'example_value',
  page_url: params.page_url || 'https://example.com',
    timestamp: new Date().toISOString()
  });
}

/**
 * Outbound link click (socials, delivery apps)
 * GA4: click | Meta: ViewContent
 * Note: Include Instagram, X, TikTok, Deliveroo/UberEats/JustEat.
 * @param {Object} params - Event parameters
 */
export function track_link_click(params = {}) {
  pushEvent({
    event: 'link_click',
  link_text: params.link_text || 'example_value',
  destination_url: params.destination_url || 'https://example.com',
    timestamp: new Date().toISOString()
  });
}

/**
 * Successful Supabase sync confirmation
 * GA4: generate_lead | Meta: ViewContent
 * Note: Internal heartbeat from OS.
 * @param {Object} params - Event parameters
 */
export function track_data_sync_success(params = {}) {
  pushEvent({
    event: 'data_sync_success',
  event_name: params.event_name || 'Example Name',
  status: params.status || 'example_value',
    timestamp: new Date().toISOString()
  });
}

/**
 * Client-side error occurred (tracking, form, API)
 * GA4: exception | Meta: Error
 * Note: Do not include PII.
 * @param {Object} params - Event parameters
 */
export function track_error_event(params = {}) {
  pushEvent({
    event: 'error_event',
  error_type: params.error_type || 'example_value',
  message: params.message || 'example_value',
  page_url: params.page_url || 'https://example.com',
    timestamp: new Date().toISOString()
  });
}


// ========================================
// AUTO-TRACKING UTILITIES
// ========================================

/**
 * Enable automatic page view tracking on SPA route changes
 */
export function enableAutoPageTracking() {
  let lastUrl = window.location.href;
  
  const checkUrlChange = () => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      
      // Fire page view event based on URL
      const path = window.location.pathname;
      
      // Map URL patterns to page view events
      const pageMap = {
        '/': 'page_view_home',
        '/home': 'page_view_home',
        '/menu': 'page_view_menu',
        '/find-us': 'page_view_find_us',
        '/allergens': 'page_view_allergens',
        '/wingpedia': 'page_view_wingpedia',
        '/shop': 'page_view_shop_merch',
        '/earn-with-us': 'page_view_earn_with_us',
        '/wings-at-work': 'page_view_wings_at_work',
        '/student-perks': 'page_view_student_perks',
        '/privacy': 'page_view_privacy'
      };
      
      const eventName = pageMap[path];
      if (eventName && window[`track_${eventName}`]) {
        window[`track_${eventName}`]({
          page_title: document.title,
          page_url: window.location.href,
          referrer: document.referrer
        });
      }
    }
  };
  
  // Monitor for route changes
  setInterval(checkUrlChange, 500);
  
  // Also monitor history API
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;
  
  history.pushState = function() {
    originalPushState.apply(history, arguments);
    checkUrlChange();
  };
  
  history.replaceState = function() {
    originalReplaceState.apply(history, arguments);
    checkUrlChange();
  };
  
  window.addEventListener('popstate', checkUrlChange);
}

/**
 * Enable automatic click tracking via data attributes
 * Usage: <button data-gtm-event="menu_click" data-gtm-params='{"button_text":"View Menu"}'>
 */
export function enableAutoClickTracking() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-gtm-event]');
    if (!target) return;
    
    const eventName = target.getAttribute('data-gtm-event');
    const eventParams = target.getAttribute('data-gtm-params');
    
    if (eventName) {
      const params = eventParams ? JSON.parse(eventParams) : {};
      
      // Add automatic parameters
      params.page_url = window.location.href;
      params.button_text = params.button_text || target.textContent.trim();
      
      // Call tracking function if it exists
      const trackFn = window[`track_${eventName}`];
      if (typeof trackFn === 'function') {
        trackFn(params);
      } else {
        // Fallback to direct dataLayer push
        pushEvent({
          event: eventName,
          ...params,
          timestamp: new Date().toISOString()
        });
      }
    }
  });
}

/**
 * Track scroll depth at defined thresholds
 */
export function enableScrollTracking(thresholds = [25, 50, 75, 90]) {
  const tracked = new Set();
  
  const checkScroll = () => {
    const scrollPercent = Math.round(
      (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
    );
    
    thresholds.forEach(threshold => {
      if (scrollPercent >= threshold && !tracked.has(threshold)) {
        tracked.add(threshold);
        pushEvent({
          event: 'scroll_depth',
          percent_scrolled: threshold,
          page_url: window.location.href,
          timestamp: new Date().toISOString()
        });
      }
    });
  };
  
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(checkScroll, 100);
  });
}

/**
 * Initialize all tracking
 */
export function initBigAppetiteTracking(options = {}) {
  console.log('🍗 Big Appetite Tracking initialized');
  
  if (options.autoPageViews !== false) {
    enableAutoPageTracking();
  }
  
  if (options.autoClicks !== false) {
    enableAutoClickTracking();
  }
  
  if (options.scrollTracking) {
    enableScrollTracking(options.scrollThresholds);
  }
  
  // Track session start
  if (options.sessionTracking !== false) {
    pushEvent({
      event: 'session_start',
      session_id: Math.random().toString(36).substring(7),
      page_url: window.location.href,
      referrer: document.referrer,
      timestamp: new Date().toISOString()
    });
  }
}

// Auto-initialize if configured
if (window.bigAppetiteAutoInit) {
  initBigAppetiteTracking(window.bigAppetiteConfig || {});
}
