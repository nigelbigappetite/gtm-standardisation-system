# Quick Reference Cheat Sheet

## 🚀 Essential Commands

```bash
# Generate all files from dictionary
npm run generate

# Deploy to Supabase
supabase db push                           # Deploy schema
supabase functions deploy track-event      # Deploy Edge Function
supabase status                            # Get credentials

# View logs
supabase functions logs track-event
```

## 📊 Event Dictionary Columns

| Column | Purpose | Example |
|--------|---------|---------|
| Event Name | Canonical name | `page_view_menu` |
| Description | Human-readable | `Menu page viewed` |
| GA4 Equivalent | GA4 event name | `page_view` |
| Meta Equivalent | Pixel event | `PageView` |
| Parameters | Required vars | `page_title, page_url` |
| Parameter Mapping | Platform-specific JSON | See examples |
| Notes | Dev instructions | `Fire on SPA change` |

## 🏷️ GTM Variable Names

```
{{GA4 Measurement ID}}          - Your GA4 property ID
{{Meta Pixel ID}}              - Your Facebook Pixel ID
{{Supabase Edge Function URL}} - https://xxx.supabase.co/functions/v1/track-event
{{Supabase Anon Key}}         - Your Supabase anon/public key
{{DLV - parameter_name}}      - Data Layer Variables (auto-created)
```

## 💻 Frontend Tracking Examples

### Manual Tracking
```javascript
import { track_event_name } from './dataLayerTemplates.js';

track_page_view_menu({
  page_title: document.title,
  page_url: window.location.href
});

track_add_to_cart({
  item_id: 'wings-001',
  item_name: 'Buffalo Wings',
  quantity: 2,
  price: 14.99
});
```

### Auto Tracking with Data Attributes
```html
<button 
  data-gtm-event="menu_click"
  data-gtm-params='{"button_text":"View Menu"}'>
  Click Me
</button>
```

### Initialize Tracking
```javascript
import { initBigAppetiteTracking } from './dataLayerTemplates.js';

initBigAppetiteTracking({
  autoPageViews: true,
  autoClicks: true,
  scrollTracking: true,
  sessionTracking: true
});
```

## 🗄️ Supabase SQL Queries

### Recent Events
```sql
SELECT * FROM events 
ORDER BY timestamp DESC 
LIMIT 20;
```

### Event Summary
```sql
SELECT * FROM event_summary 
ORDER BY event_count DESC;
```

### Daily Counts
```sql
SELECT * FROM daily_event_counts 
WHERE event_date = CURRENT_DATE;
```

### Events by Date Range
```sql
SELECT * FROM get_events_by_date_range(
  '2025-01-01'::timestamptz,
  '2025-01-31'::timestamptz
);
```

### User Journey
```sql
SELECT 
  event_name,
  timestamp,
  page_url
FROM events
WHERE user_id = 'user_123'
ORDER BY timestamp;
```

### Conversion Funnel
```sql
SELECT 
  COUNT(DISTINCT CASE WHEN event_name = 'page_view_menu' THEN session_id END) as viewed_menu,
  COUNT(DISTINCT CASE WHEN event_name = 'add_to_cart' THEN session_id END) as added_cart,
  COUNT(DISTINCT CASE WHEN event_name = 'purchase' THEN session_id END) as purchased
FROM events
WHERE timestamp >= NOW() - INTERVAL '7 days';
```

## 🔍 Testing Checklist

### GTM Preview Mode
- [ ] GA4 Config tag fires
- [ ] Custom event triggers work
- [ ] All parameters populate
- [ ] Tags fire on correct triggers

### GA4 DebugView
- [ ] Events appear in real-time
- [ ] Parameters are captured
- [ ] Event names match dictionary

### Meta Pixel
- [ ] Base code loads
- [ ] Custom events fire
- [ ] Test Events show activity

### Supabase
```bash
# Test Edge Function
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/track-event \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"event_name":"test","properties":{}}'

# Check database
supabase db diff
```

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Events not in Supabase | Check Edge Function logs, verify URL/key |
| GTM won't connect | Clear cache, try incognito, disable ad blockers |
| Missing parameters | Check Data Layer Variables, verify naming |
| Duplicate events | Review trigger conditions, check for multiple loads |
| GA4 not showing | Verify Measurement ID, wait 24h for reports |

## 📝 Common Parameter Names

```javascript
// Page Context
page_title, page_url, page_location, referrer

// User Actions
button_text, cta_position, link_text, destination_url

// E-commerce
item_id, item_name, quantity, price, value, currency
transaction_id, cart_value, delivery_method

// Form Events
form_id, form_name, email (hash this!)

// Media
video_url, video_title, percent_watched

// Custom
session_id, user_id, brand, location
```

## 🔗 Important URLs

```
GTM Container: https://tagmanager.google.com/#/container/accounts/ACCOUNT_ID/containers/CONTAINER_ID
GA4 Property: https://analytics.google.com/analytics/web/#/pXXXXXX/admin
Meta Events Manager: https://business.facebook.com/events_manager2/
Supabase Dashboard: https://supabase.com/dashboard/project/YOUR_PROJECT_REF
```

## 📦 File Locations

```
Event Dictionary:     dictionary/event_dictionary.csv
GTM Import:          gtm/config.json
Supabase Schema:     supabase/migrations/001_initial_schema.sql
Edge Function:       supabase/functions/track-event/index.ts
Frontend Code:       frontend/dataLayerTemplates.js
Full Documentation:  docs/IMPLEMENTATION_GUIDE.md
```

## 🎯 Event Naming Conventions

```
Format: action_object_context

Examples:
✅ page_view_menu          - Good: clear, specific
✅ button_click_cta       - Good: describes action
✅ form_submit_signup     - Good: includes context
❌ click                  - Bad: too generic
❌ menuPage              - Bad: camelCase not snake_case
❌ view-menu             - Bad: use underscore not hyphen
```

## 🔐 Security Notes

- ❌ Never send PII (emails, names, addresses) without hashing
- ❌ Never send credit card details
- ✅ Use session IDs not user IDs when possible
- ✅ Keep service_role key secret (server-side only)
- ✅ Only use anon key in frontend code
- ✅ Enable Row Level Security in Supabase

## 📞 Getting Help

1. Check `IMPLEMENTATION_GUIDE.md`
2. Review `GENERATION_SUMMARY.json`
3. Check GTM Preview Mode
4. View Supabase function logs
5. Ask your team's analytics lead

---

**Quick Links:**
- [Full Documentation](./docs/IMPLEMENTATION_GUIDE.md)
- [Project README](./README.md)
- [Supabase Docs](https://supabase.com/docs)
- [GTM Docs](https://support.google.com/tagmanager)
