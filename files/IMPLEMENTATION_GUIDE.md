# Implementation Guide

Complete step-by-step guide for implementing the Big Appetite GTM Standardisation System.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Supabase Configuration](#supabase-configuration)
4. [Google Tag Manager Setup](#google-tag-manager-setup)
5. [Website Integration](#website-integration)
6. [Testing & Validation](#testing--validation)
7. [Deployment Checklist](#deployment-checklist)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Accounts

- [ ] Google Tag Manager account with container access
- [ ] Google Analytics 4 property
- [ ] Meta Business Manager with Pixel configured
- [ ] Supabase project (free tier works)
- [ ] Node.js 18+ installed locally

### Required Access

- [ ] Website codebase access
- [ ] Ability to deploy code changes
- [ ] GTM container "Publish" permissions
- [ ] Supabase project "Owner" or "Developer" role

## Initial Setup

### 1. Clone Project Files

```bash
# Download all generated files
cd your-project-directory
# Copy the gtm-standardisation folder to your project
```

### 2. Install Dependencies

```bash
cd gtm-standardisation
npm install
```

### 3. Review Event Dictionary

Open `dictionary/event_dictionary.csv` and verify all events match your requirements.

**Checklist**:
- [ ] All page view events listed
- [ ] All CTA click events defined
- [ ] E-commerce events included
- [ ] Custom business events added
- [ ] Parameter names are consistent

### 4. Regenerate Files (if needed)

If you modified the dictionary:

```bash
cd automation
node generateSystem.js
```

## Supabase Configuration

### Step 1: Install Supabase CLI

```bash
# macOS
brew install supabase/tap/supabase

# Windows
scoop install supabase

# Linux
brew install supabase/tap/supabase
```

### Step 2: Login to Supabase

```bash
supabase login
```

### Step 3: Link to Your Project

```bash
# Initialize in your project
supabase init

# Link to your Supabase project
supabase link --project-ref YOUR_PROJECT_REF
```

**Get your project ref**:
1. Go to https://supabase.com/dashboard
2. Select your project
3. Settings → General → Reference ID

### Step 4: Deploy Database Schema

```bash
# Push the migration
supabase db push

# Verify it worked
supabase db diff
```

**Expected output**: Migration `001_initial_schema` applied successfully.

### Step 5: Deploy Edge Function

```bash
# Deploy the track-event function
cd ..  # Back to project root
supabase functions deploy track-event --project-ref YOUR_PROJECT_REF

# Test it's working
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/track-event \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "apikey: YOUR_ANON_KEY" \
  -d '{
    "event_name": "test_event",
    "properties": {"test": "value"}
  }'
```

**Expected response**:
```json
{"success":true,"data":{...}}
```

### Step 6: Get Your Credentials

```bash
supabase status
```

**Save these values** (you'll need them for GTM):
- `API URL` - Your Supabase URL
- `anon key` - Your anon/public key
- `service_role key` - Keep this secret!

## Google Tag Manager Setup

### Step 1: Export Current Container (Backup)

1. Go to GTM → **Admin** → **Export Container**
2. Select **Latest version**
3. Download JSON file
4. **Store this backup safely**

### Step 2: Import New Configuration

1. GTM → **Admin** → **Import Container**
2. **Choose container file**: Select `gtm/config.json`
3. **Choose workspace**: Select "Default Workspace"
4. **Choose import option**: Select **Merge** (important!)
5. **Choose conflicting items**: Select **Rename conflicting tags, triggers, and variables**
6. Click **Confirm**

**Expected result**: ~129 tags, ~45 triggers, ~53 variables imported.

### Step 3: Configure Variables

Go to **Variables** tab and update these **Constant Variables**:

| Variable Name | New Value | Where to Find It |
|--------------|-----------|------------------|
| `GA4 Measurement ID` | `G-XXXXXXXXXX` | GA4 → Admin → Data Streams |
| `Meta Pixel ID` | `1234567890123456` | Meta Events Manager → Data Sources |
| `Supabase Edge Function URL` | `https://YOUR_PROJECT.supabase.co/functions/v1/track-event` | From `supabase status` |
| `Supabase Anon Key` | `eyJhbGc...` | From `supabase status` |

**How to update**:
1. Click the variable name
2. Change the **Value** field
3. Click **Save**

### Step 4: Create GA4 Configuration Tag

If you don't already have one:

1. **Tags** → **New**
2. **Tag Type**: Google Analytics: GA4 Configuration
3. **Measurement ID**: `{{GA4 Measurement ID}}`
4. **Triggering**: All Pages
5. Name it: `GA4 Config`
6. **Save**

### Step 5: Install Meta Pixel Base Code

If not already installed:

1. **Tags** → **New**
2. **Tag Type**: Custom HTML
3. **HTML**:
```html
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '{{Meta Pixel ID}}');
</script>
```
4. **Triggering**: All Pages
5. Name it: `Meta Pixel Base Code`
6. **Save**

### Step 6: Test in Preview Mode

1. Click **Preview** in GTM
2. Enter your website URL
3. Click **Connect**
4. **Verify**:
   - [ ] GA4 Config tag fires on page load
   - [ ] Meta Pixel base code loads
   - [ ] Custom event triggers are ready
5. Click **Disconnect** when done

### Step 7: Publish Container

1. Click **Submit** (top right)
2. Add **Version Name**: "Big Appetite Standardisation v1.0"
3. Add **Description**: "Initial deployment of standardised event tracking"
4. Click **Publish**

## Website Integration

### Option A: Modern JavaScript (ES6 Modules)

**1. Copy the tracking file to your project**:
```bash
cp frontend/dataLayerTemplates.js src/utils/tracking.js
```

**2. Import and initialize**:
```javascript
// In your main app file (App.js, main.js, etc.)
import { initBigAppetiteTracking } from './utils/tracking.js';

// Initialize tracking when app loads
document.addEventListener('DOMContentLoaded', () => {
  initBigAppetiteTracking({
    autoPageViews: true,
    autoClicks: true,
    scrollTracking: true,
    sessionTracking: true
  });
});
```

**3. Track custom events**:
```javascript
import { track_add_to_cart } from './utils/tracking.js';

function handleAddToCart(item) {
  track_add_to_cart({
    item_id: item.id,
    item_name: item.name,
    price: item.price,
    quantity: 1
  });
}
```

### Option B: Legacy Script Tag

**1. Add to your HTML head**:
```html
<head>
  <!-- Existing head content -->
  
  <!-- Big Appetite Tracking -->
  <script src="/js/tracking.js"></script>
  <script>
    // Auto-initialize
    window.bigAppetiteAutoInit = true;
    window.bigAppetiteConfig = {
      autoPageViews: true,
      autoClicks: true,
      scrollTracking: true
    };
  </script>
</head>
```

**2. Track events inline**:
```html
<button onclick="track_menu_click({button_text: 'View Menu', cta_position: 'hero'})">
  View Menu
</button>
```

### Option C: React Integration

**1. Create tracking hook**:
```javascript
// hooks/useTracking.js
import { useEffect } from 'react';
import { initBigAppetiteTracking } from '../utils/tracking';

export function useTracking() {
  useEffect(() => {
    initBigAppetiteTracking({
      autoPageViews: true,
      autoClicks: true,
      scrollTracking: true
    });
  }, []);
}
```

**2. Use in App component**:
```javascript
import { useTracking } from './hooks/useTracking';

function App() {
  useTracking();
  
  return (
    // Your app
  );
}
```

**3. Track events in components**:
```javascript
import { track_add_to_cart } from '../utils/tracking';

function ProductCard({ product }) {
  const handleAddToCart = () => {
    track_add_to_cart({
      item_id: product.id,
      item_name: product.name,
      price: product.price,
      quantity: 1
    });
    // Your add to cart logic
  };
  
  return (
    <button onClick={handleAddToCart}>Add to Cart</button>
  );
}
```

### Option D: Automatic Tracking with Data Attributes

**Add to any clickable element**:
```html
<!-- Menu CTA -->
<button 
  data-gtm-event="menu_click"
  data-gtm-params='{"button_text":"View Menu","cta_position":"hero"}'>
  View Our Menu
</button>

<!-- Add to Cart -->
<button 
  data-gtm-event="add_to_cart"
  data-gtm-params='{"item_id":"wings-001","item_name":"Buffalo Wings","price":"14.99"}'>
  Add to Cart
</button>

<!-- External Link -->
<a 
  href="https://deliveroo.co.uk/menu/..."
  data-gtm-event="link_click"
  data-gtm-params='{"link_text":"Order on Deliveroo","destination_url":"https://deliveroo.co.uk"}'>
  Order on Deliveroo
</a>
```

## Testing & Validation

### Test 1: GTM Preview Mode

1. Open GTM → **Preview**
2. Navigate to your website
3. **Verify**:
   - [ ] Page view events fire on route change
   - [ ] Click events fire when clicking CTAs
   - [ ] All tags (GA4, Meta, Supabase) fire together
   - [ ] Variables populate with correct data

### Test 2: GA4 DebugView

1. Open GA4 → **Admin** → **DebugView**
2. Navigate your website with GTM Preview active
3. **Verify**:
   - [ ] Events appear in real-time
   - [ ] Event parameters are captured
   - [ ] Events match your dictionary

### Test 3: Meta Events Manager

1. Open Meta Events Manager → **Test Events**
2. Navigate your website
3. **Verify**:
   - [ ] PageView events fire
   - [ ] Custom events appear
   - [ ] Parameters are sent correctly

### Test 4: Supabase Database

```sql
-- Check recent events
SELECT 
  event_name,
  page_title,
  timestamp,
  parameters
FROM events
ORDER BY timestamp DESC
LIMIT 20;

-- Verify all event types are logging
SELECT 
  event_name,
  COUNT(*) as count
FROM events
GROUP BY event_name
ORDER BY count DESC;
```

**Expected**: Events appear within 1-2 seconds of triggering.

### Test 5: Browser Console

Open browser DevTools → Console and verify:
- [ ] No tracking errors
- [ ] `dataLayer` is populated correctly
- [ ] Supabase requests return 200 status

```javascript
// Check dataLayer
console.log(window.dataLayer);

// Should show array of events
```

## Deployment Checklist

### Pre-Deployment

- [ ] All tests passing in staging environment
- [ ] GTM container published
- [ ] Supabase schema deployed
- [ ] Edge Function deployed and responding
- [ ] Website tracking code integrated
- [ ] Team trained on new event structure
- [ ] Documentation shared with stakeholders

### Deployment Day

- [ ] Deploy website changes to production
- [ ] Verify GTM container is published (not in Preview)
- [ ] Monitor error logs for 30 minutes
- [ ] Check first events in Supabase
- [ ] Verify GA4 real-time events
- [ ] Test critical user journeys
- [ ] Announce completion to team

### Post-Deployment (First Week)

- [ ] Daily check of event volumes
- [ ] Review Supabase error logs
- [ ] Validate data accuracy in GA4
- [ ] Check Meta Pixel data quality
- [ ] Create initial analytics dashboards
- [ ] Document any issues and fixes
- [ ] Collect team feedback

### Post-Deployment (First Month)

- [ ] Full data quality audit
- [ ] Compare with previous tracking system
- [ ] Identify missing or incorrect events
- [ ] Optimize trigger conditions if needed
- [ ] Create custom Supabase views for reporting
- [ ] Train additional team members
- [ ] Plan next iteration improvements

## Troubleshooting

### Issue: Events not in Supabase

**Symptoms**: Events fire in GTM but don't appear in Supabase database.

**Diagnosis**:
```bash
# Check Edge Function logs
supabase functions logs track-event --project-ref YOUR_REF

# Test Edge Function directly
curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/track-event \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "apikey: YOUR_ANON_KEY" \
  -d '{"event_name":"test","properties":{}}'
```

**Solutions**:
1. Verify Supabase URLs in GTM variables
2. Check CORS configuration
3. Verify anon key is correct
4. Check browser console for fetch errors
5. Ensure Edge Function is deployed

### Issue: GTM Preview Won't Connect

**Solutions**:
1. Clear browser cache and cookies
2. Disable browser extensions (especially ad blockers)
3. Try incognito/private mode
4. Use Chrome (best GTM support)
5. Check if GTM container snippet is on page

### Issue: GA4 Events Not Showing

**Solutions**:
1. Verify GA4 Measurement ID is correct
2. Check GA4 Config tag fires first
3. Wait 24-48 hours for non-debug reports
4. Use DebugView for real-time testing
5. Check tag firing conditions

### Issue: Meta Pixel Not Tracking

**Solutions**:
1. Verify Pixel ID is correct
2. Check base code loaded before custom events
3. Use Meta Pixel Helper browser extension
4. Check Meta Events Manager → Test Events
5. Verify custom parameters format

### Issue: Parameters Missing

**Symptoms**: Events fire but missing data.

**Solutions**:
1. Check dataLayer has all parameters
2. Verify GTM variable names match exactly
3. Check Data Layer Variable settings
4. Use GTM Preview to inspect variable values
5. Verify parameter names in dictionary

### Issue: Duplicate Events

**Symptoms**: Same event fires multiple times.

**Solutions**:
1. Check for multiple trigger conditions
2. Verify tracking code isn't loaded twice
3. Check for conflicting old tracking code
4. Review trigger firing conditions
5. Use "Once per page" if appropriate

### Issue: High Edge Function Costs

**Symptoms**: Unexpected Supabase bills.

**Solutions**:
1. Implement request batching
2. Add rate limiting to frontend
3. Cache frequently-queried data
4. Review and optimize function code
5. Consider upgrading Supabase plan

## Getting Help

### Internal Resources

- Event Dictionary: `dictionary/event_dictionary.csv`
- Generated Summary: `GENERATION_SUMMARY.json`
- This Guide: `docs/IMPLEMENTATION_GUIDE.md`

### External Resources

- [GTM Documentation](https://support.google.com/tagmanager)
- [GA4 Documentation](https://support.google.com/analytics)
- [Supabase Docs](https://supabase.com/docs)
- [Meta Pixel Documentation](https://developers.facebook.com/docs/meta-pixel)

### Support Contacts

- **GTM Issues**: Your GTM Admin
- **Supabase Issues**: Supabase Support
- **Website Integration**: Your Dev Team Lead
- **Analytics Questions**: Your Analytics Team

---

**Last Updated**: 2025-11-02  
**Version**: 1.0  
**Maintained By**: Big Appetite Co. Analytics Team
