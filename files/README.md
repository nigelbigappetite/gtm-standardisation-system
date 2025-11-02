# Big Appetite GTM Standardisation System

A unified event tracking architecture that connects all Big Appetite Co. brands into a single GTM → Supabase data pipeline.

## 🎯 Overview

This system provides:
- **Single Source of Truth**: Event dictionary CSV drives all tracking configuration
- **Auto-Generation**: Automatically creates GTM tags, triggers, variables, and dataLayer code
- **Multi-Platform**: Sends events to GA4, Meta Pixel, and Supabase simultaneously
- **Scalable Analytics**: Structured database for cross-brand analysis and automation
- **Brand Consistency**: One framework, multiple brands (Wing Shack, 8-11, Everclean, etc.)

## 📁 Project Structure

```
gtm-standardisation/
├── dictionary/
│   └── event_dictionary.csv          # Master event taxonomy (source of truth)
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql   # Database schema
│   └── functions/
│       └── track-event/
│           └── index.ts              # Edge Function for receiving events
├── gtm/
│   └── config.json                   # GTM container import file
├── frontend/
│   └── dataLayerTemplates.js         # Frontend tracking snippets
├── automation/
│   ├── generateSystem.js             # Main generator script
│   └── parseDictionary.js            # Legacy parser
└── docs/
    └── IMPLEMENTATION_GUIDE.md       # Detailed setup instructions
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Google Tag Manager account
- Supabase project
- Access to your website codebase

### Installation

1. **Clone and install dependencies**:
```bash
cd gtm-standardisation
npm install
```

2. **Generate all files from dictionary**:
```bash
cd automation
node generateSystem.js
```

This creates:
- `gtm/config.json` - GTM container import
- `supabase/migrations/001_initial_schema.sql` - Database schema
- `supabase/functions/track-event/index.ts` - Edge Function
- `frontend/dataLayerTemplates.js` - Tracking code

### Setup Steps

#### 1. Configure Supabase

```bash
# Initialize Supabase (if not already done)
supabase init

# Push database schema
supabase db push

# Deploy Edge Function
supabase functions deploy track-event

# Get your Supabase URL and keys
supabase status
```

#### 2. Configure Google Tag Manager

1. Go to your GTM container
2. Click **Admin** → **Import Container**
3. Choose `gtm/config.json`
4. Select **Merge** and **Rename conflicting tags**
5. Click **Confirm**

#### 3. Update GTM Variables

In GTM, update these constant variables:

| Variable Name | Value |
|--------------|-------|
| `GA4 Measurement ID` | Your GA4 measurement ID (e.g., G-XXXXXXXXXX) |
| `Meta Pixel ID` | Your Meta Pixel ID |
| `Supabase Edge Function URL` | `https://YOUR_PROJECT.supabase.co/functions/v1/track-event` |
| `Supabase Anon Key` | Your Supabase anon key |

#### 4. Integrate Frontend Code

Add to your website's main JavaScript file:

```javascript
import { initBigAppetiteTracking } from './dataLayerTemplates.js';

// Initialize with default settings
initBigAppetiteTracking({
  autoPageViews: true,      // Auto-track SPA route changes
  autoClicks: true,          // Auto-track clicks with data attributes
  scrollTracking: true,      // Track scroll depth
  sessionTracking: true      // Track session starts
});
```

#### 5. Test Your Setup

1. **GTM Preview Mode**: 
   - In GTM, click **Preview**
   - Navigate your website
   - Verify tags fire correctly

2. **GA4 DebugView**:
   - Go to GA4 → **Admin** → **DebugView**
   - Check events are received

3. **Supabase Database**:
```sql
SELECT * FROM events ORDER BY timestamp DESC LIMIT 10;
```

## 📊 Event Dictionary

The `dictionary/event_dictionary.csv` is your single source of truth. Each row defines:

| Column | Description |
|--------|-------------|
| Event Name (Standardised) | Canonical event name used everywhere |
| Description | What the event represents |
| GA4 Equivalent | GA4 event name |
| Meta Equivalent | Meta Pixel event name |
| Parameters (Standardised) | Required dataLayer variables |
| Parameter Mapping (per platform) | JSON mapping for each platform |
| Notes / Context | Implementation notes |

### Example Event

```csv
page_view_home,Homepage viewed,page_view,PageView,"page_title, page_url, referrer",{...},"Fire on initial load and SPA route change"
```

## 🔄 Updating Events

When you need to add or modify events:

1. **Edit the dictionary**:
```bash
# Edit dictionary/event_dictionary.csv
# Add new rows or update existing ones
```

2. **Regenerate all files**:
```bash
cd automation
node generateSystem.js
```

3. **Import to GTM**:
   - Export current GTM container (backup)
   - Import new `gtm/config.json`
   - Merge configuration

4. **Update database** (if schema changed):
```bash
supabase db push
```

5. **Redeploy Edge Function** (if logic changed):
```bash
supabase functions deploy track-event
```

## 💻 Frontend Usage

### Manual Event Tracking

```javascript
import { track_menu_click, track_add_to_cart } from './dataLayerTemplates.js';

// Track a menu click
track_menu_click({
  button_text: 'View Full Menu',
  page_url: window.location.href,
  cta_position: 'hero'
});

// Track add to cart
track_add_to_cart({
  item_id: 'wings-001',
  item_name: 'Classic Buffalo Wings',
  quantity: 2,
  price: 14.99
});
```

### Automatic Click Tracking

Add data attributes to any clickable element:

```html
<button 
  data-gtm-event="menu_click"
  data-gtm-params='{"button_text":"View Menu","cta_position":"header"}'>
  View Menu
</button>

<a 
  href="/find-us" 
  data-gtm-event="find_shack_click"
  data-gtm-params='{"cta_position":"footer"}'>
  Find Your Shack
</a>
```

### SPA Page Tracking

Automatic for frameworks like React/Vue when using the auto-tracker:

```javascript
// Tracks route changes automatically
initBigAppetiteTracking({ autoPageViews: true });
```

Or manually trigger:

```javascript
import { track_page_view_menu } from './dataLayerTemplates.js';

// In your route change handler
track_page_view_menu({
  page_title: document.title,
  page_url: window.location.href,
  referrer: document.referrer
});
```

## 📈 Analytics & Reporting

### Supabase Queries

**Most popular events**:
```sql
SELECT * FROM event_summary ORDER BY event_count DESC;
```

**Events by date range**:
```sql
SELECT * FROM get_events_by_date_range(
  '2025-01-01'::timestamptz,
  '2025-01-31'::timestamptz
);
```

**User journey analysis**:
```sql
SELECT 
  session_id,
  event_name,
  timestamp,
  parameters->>'page_url' as page_url
FROM events
WHERE session_id = 'YOUR_SESSION_ID'
ORDER BY timestamp;
```

**Conversion funnel**:
```sql
SELECT 
  COUNT(DISTINCT CASE WHEN event_name = 'page_view_menu' THEN session_id END) as viewed_menu,
  COUNT(DISTINCT CASE WHEN event_name = 'add_to_cart' THEN session_id END) as added_to_cart,
  COUNT(DISTINCT CASE WHEN event_name = 'begin_checkout' THEN session_id END) as started_checkout,
  COUNT(DISTINCT CASE WHEN event_name = 'purchase' THEN session_id END) as completed_purchase
FROM events
WHERE timestamp >= NOW() - INTERVAL '7 days';
```

## 🔧 Troubleshooting

### Events not appearing in Supabase

1. Check Edge Function logs:
```bash
supabase functions logs track-event
```

2. Verify CORS is working:
```bash
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/track-event \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"event_name":"test_event","properties":{}}'
```

3. Check GTM tag in Preview Mode
   - Is the Supabase tag firing?
   - Check browser console for errors

### GTM import fails

- Make sure you're using **Merge** import mode
- Check that your GTM account has permission
- Try importing as a new container first

### Missing parameters

- Verify the dataLayer includes all required parameters
- Check GTM variables are pulling from correct dataLayer keys
- Use GTM Preview to inspect dataLayer state

## 🏗️ Architecture

### Data Flow

```
Frontend Website
    ↓
dataLayer.push()
    ↓
Google Tag Manager (Listens for custom events)
    ↓
    ├─→ GA4 Tag → Google Analytics
    ├─→ Meta Tag → Facebook Pixel
    └─→ HTTP Tag → Supabase Edge Function
                        ↓
                   Supabase Database
```

### Event Structure

Every event follows this standardized structure:

```javascript
{
  event: 'event_name',           // Standardised event name
  parameter1: 'value',           // Event-specific parameters
  parameter2: 'value',
  timestamp: '2025-01-15T10:30:00.000Z'
}
```

### Supabase Event Record

```json
{
  "id": "uuid",
  "event_name": "add_to_cart",
  "description": "User adds item to cart",
  "platform": "Website",
  "page_url": "https://wingshack.com/menu",
  "page_title": "Menu | Wing Shack",
  "referrer": "https://google.com",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "user_id": "user_123",
  "session_id": "session_456",
  "parameters": {
    "item_id": "wings-001",
    "item_name": "Classic Buffalo Wings",
    "quantity": 2,
    "price": 14.99
  },
  "context": {
    "currency": "GBP",
    "brand": "Wing Shack"
  }
}
```

## 🔐 Security & Privacy

- **PII Protection**: Never send personally identifiable information to tracking systems
- **RLS Policies**: Supabase Row Level Security enabled by default
- **CORS**: Edge Function configured for web origins only
- **Data Retention**: Configure Supabase retention policies as needed

### GDPR Compliance

Add cookie consent before initializing tracking:

```javascript
// Wait for consent
if (userHasGivenConsent()) {
  initBigAppetiteTracking();
}

// Or gate specific platforms
initBigAppetiteTracking({
  autoPageViews: true,
  // Only enable if Meta consent given
  enableMeta: userConsentedToMeta()
});
```

## 🌐 Multi-Brand Setup

For multiple Big Appetite brands:

1. **Use brand context**:
```javascript
// Add brand to all events
window.bigAppetiteConfig = {
  context: {
    brand: 'Wing Shack',
    location: 'London'
  }
};
```

2. **Filter in Supabase**:
```sql
SELECT * FROM events 
WHERE context->>'brand' = 'Wing Shack';
```

3. **Brand-specific GA4 properties** (optional):
   - Create separate GA4 Measurement IDs per brand
   - Update GTM variable based on domain

## 📝 Best Practices

1. **Event Naming**: Use snake_case (e.g., `page_view_menu`)
2. **Parameter Naming**: Be consistent (always `page_url`, not `url` or `pageURL`)
3. **Test First**: Use GTM Preview before publishing
4. **Version Control**: Keep your event dictionary in Git
5. **Document Changes**: Add notes to dictionary when modifying events
6. **Monitor Health**: Set up alerts for Edge Function failures

## 🤝 Contributing

When adding new events:

1. Update `dictionary/event_dictionary.csv`
2. Run `node automation/generateSystem.js`
3. Test in GTM Preview
4. Document the event purpose
5. Update this README if needed

## 📞 Support

- **GTM Issues**: Check GTM Community or support
- **Supabase Issues**: See Supabase docs
- **System Issues**: Review GENERATION_SUMMARY.json for build details

## 📄 License

Internal use for Big Appetite Co. and its brands.

---

**Generated**: Auto-generated by Big Appetite GTM Standardisation System
**Last Updated**: 2025-11-02
