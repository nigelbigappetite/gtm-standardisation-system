#!/usr/bin/env node

/**
 * GTM Event Dictionary Parser & Code Generator (Enhanced)
 * Reads event_dictionary.csv and generates complete GTM setup
 */

const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

// Parse CSV with papaparse
function parseCSV(filePath) {
  const csvData = fs.readFileSync(filePath, 'utf-8');
  const result = Papa.parse(csvData, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim()
  });
  
  return result.data;
}

// Clean and parse JSON from CSV cell
function parseParameterMapping(mappingStr) {
  if (!mappingStr || mappingStr.trim() === '') return null;
  
  try {
    // Remove extra quotes and normalize JSON
    let cleaned = mappingStr
      .trim()
      .replace(/^"/, '')
      .replace(/"$/, '')
      .replace(/""/g, '"')
      .replace(/\n\s*/g, ' ');
    
    return JSON.parse(cleaned);
  } catch (e) {
    console.warn(`Failed to parse parameter mapping: ${e.message}`);
    return null;
  }
}

// Process events from CSV
function processEventDictionary(csvPath) {
  console.log('📖 Reading event dictionary...');
  const rawEvents = parseCSV(csvPath);
  
  const processedEvents = rawEvents.map(row => {
    const parameters = row['Parameters (Standardised)']
      ? row['Parameters (Standardised)'].split(',').map(p => p.trim()).filter(p => p)
      : [];
    
    const parameterMapping = parseParameterMapping(row['Parameter Mapping (per platform)']);
    
    return {
      event_name: row['Event Name (Standardised)'] || '',
      description: row['Description'] || '',
      ga4_event: row['GA4 Equivalent'] || '',
      meta_event: row['Meta Equivalent'] || '',
      slerp_event: row['Slerp Equivalent (if any)'] || '',
      parameters: parameters,
      parameter_mapping: parameterMapping,
      notes: row['Notes / Context'] || ''
    };
  }).filter(e => e.event_name); // Filter out empty rows
  
  console.log(`✅ Parsed ${processedEvents.length} events`);
  return processedEvents;
}

// Generate GTM Container Import JSON
function generateGTMConfig(events) {
  console.log('🏗️  Generating GTM configuration...');
  
  const config = {
    exportFormatVersion: 2,
    exportTime: new Date().toISOString(),
    containerVersion: {
      path: "accounts/{account_id}/containers/{container_id}/versions/0",
      accountId: "{account_id}",
      containerId: "{container_id}",
      name: "Big Appetite GTM Standardisation",
      description: "Auto-generated from event dictionary on " + new Date().toISOString(),
      tag: [],
      trigger: [],
      variable: []
    }
  };
  
  let tagId = 1;
  let triggerId = 1;
  let variableId = 1;
  
  // Create common variables
  const commonVariables = [
    { name: 'GA4 Measurement ID', type: 'const', value: 'G-XXXXXXXXXX' },
    { name: 'Meta Pixel ID', type: 'const', value: 'YOUR_PIXEL_ID' },
    { name: 'Supabase Edge Function URL', type: 'const', value: 'https://your-project.supabase.co/functions/v1/track-event' },
    { name: 'Supabase Anon Key', type: 'const', value: 'YOUR_ANON_KEY' }
  ];
  
  commonVariables.forEach(v => {
    config.containerVersion.variable.push({
      accountId: "{account_id}",
      containerId: "{container_id}",
      variableId: String(variableId++),
      name: v.name,
      type: "c",
      parameter: [
        {
          type: "TEMPLATE",
          key: "value",
          value: v.value
        }
      ]
    });
  });
  
  // Create Data Layer Variables for all parameters
  const allParameters = new Set();
  events.forEach(event => {
    event.parameters.forEach(param => allParameters.add(param));
  });
  
  allParameters.forEach(paramName => {
    config.containerVersion.variable.push({
      accountId: "{account_id}",
      containerId: "{container_id}",
      variableId: String(variableId++),
      name: `DLV - ${paramName}`,
      type: "v",
      parameter: [
        {
          type: "INTEGER",
          key: "dataLayerVersion",
          value: "2"
        },
        {
          type: "BOOLEAN",
          key: "setDefaultValue",
          value: "false"
        },
        {
          type: "TEMPLATE",
          key: "name",
          value: paramName
        }
      ]
    });
  });
  
  // Generate tags and triggers for each event
  events.forEach(event => {
    if (!event.event_name) return;
    
    // Create Custom Event Trigger
    const trigger = {
      accountId: "{account_id}",
      containerId: "{container_id}",
      triggerId: String(triggerId++),
      name: `CE - ${event.event_name}`,
      type: "customEvent",
      customEventFilter: [
        {
          type: "equals",
          parameter: [
            {
              type: "TEMPLATE",
              key: "arg0",
              value: "{{_event}}"
            },
            {
              type: "TEMPLATE",
              key: "arg1",
              value: event.event_name
            }
          ]
        }
      ]
    };
    config.containerVersion.trigger.push(trigger);
    
    // GA4 Event Tag
    if (event.ga4_event && event.parameter_mapping?.GA4) {
      const ga4Params = [];
      Object.entries(event.parameter_mapping.GA4).forEach(([key, value]) => {
        ga4Params.push({
          key: key,
          value: String(value)
        });
      });
      
      config.containerVersion.tag.push({
        accountId: "{account_id}",
        containerId: "{container_id}",
        tagId: String(tagId++),
        name: `GA4 - ${event.event_name}`,
        type: "gaawe",
        parameter: [
          {
            type: "TEMPLATE",
            key: "eventName",
            value: event.ga4_event
          },
          {
            type: "LIST",
            key: "eventParameters",
            list: ga4Params.map(p => ({
              type: "MAP",
              map: [
                {
                  type: "TEMPLATE",
                  key: "name",
                  value: p.key
                },
                {
                  type: "TEMPLATE",
                  key: "value",
                  value: p.value
                }
              ]
            }))
          },
          {
            type: "TEMPLATE",
            key: "measurementId",
            value: "{{GA4 Measurement ID}}"
          }
        ],
        firingTriggerId: [trigger.triggerId],
        tagFiringOption: "oncePerEvent",
        monitoringMetadata: {
          type: "map"
        }
      });
    }
    
    // Meta Pixel Custom HTML Tag
    if (event.meta_event && event.parameter_mapping?.Meta) {
      const metaParams = JSON.stringify(event.parameter_mapping.Meta, null, 2)
        .replace(/"/g, '\\"')
        .split('\n')
        .map(line => line.replace(/{{/g, '\\{\\{').replace(/}}/g, '\\}\\}'))
        .join('\\n');
      
      config.containerVersion.tag.push({
        accountId: "{account_id}",
        containerId: "{container_id}",
        tagId: String(tagId++),
        name: `Meta - ${event.event_name}`,
        type: "html",
        parameter: [
          {
            type: "TEMPLATE",
            key: "html",
            value: `<script>
  fbq('track', '${event.meta_event}', ${JSON.stringify(event.parameter_mapping.Meta, null, 2)});
</script>`
          },
          {
            type: "BOOLEAN",
            key: "supportDocumentWrite",
            value: "false"
          }
        ],
        firingTriggerId: [trigger.triggerId],
        tagFiringOption: "oncePerEvent"
      });
    }
    
    // Supabase HTTP Tag
    if (event.parameter_mapping?.Supabase) {
      config.containerVersion.tag.push({
        accountId: "{account_id}",
        containerId: "{container_id}",
        tagId: String(tagId++),
        name: `Supabase - ${event.event_name}`,
        type: "html",
        parameter: [
          {
            type: "TEMPLATE",
            key: "html",
            value: `<script>
(function() {
  var payload = {
    event_name: '${event.event_name}',
    description: '${event.description}',
    context: ${JSON.stringify(event.parameter_mapping.Supabase.context || {})},
    properties: ${JSON.stringify(event.parameter_mapping.Supabase.properties || {})},
    timestamp: new Date().toISOString(),
    page_url: window.location.href,
    page_title: document.title,
    referrer: document.referrer
  };
  
  fetch('{{Supabase Edge Function URL}}', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer {{Supabase Anon Key}}',
      'apikey': '{{Supabase Anon Key}}'
    },
    body: JSON.stringify(payload),
    keepalive: true
  }).catch(function(err) {
    console.error('Supabase tracking failed:', err);
  });
})();
</script>`
          },
          {
            type: "BOOLEAN",
            key: "supportDocumentWrite",
            value: "false"
          }
        ],
        firingTriggerId: [trigger.triggerId],
        tagFiringOption: "oncePerEvent"
      });
    }
  });
  
  console.log(`✅ Generated ${config.containerVersion.tag.length} tags, ${config.containerVersion.trigger.length} triggers, ${config.containerVersion.variable.length} variables`);
  return config;
}

// Generate Supabase Schema (same as before)
function generateSupabaseSchema(events) {
  console.log('🗄️  Generating Supabase schema...');
  
  const schema = `-- Big Appetite GTM Event Tracking Schema
-- Auto-generated from event dictionary at ${new Date().toISOString()}

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Main events table
CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  
  -- Event identification
  event_name TEXT NOT NULL,
  description TEXT,
  platform TEXT DEFAULT 'Website',
  
  -- Page context
  page_url TEXT,
  page_title TEXT,
  referrer TEXT,
  
  -- Timing
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  
  -- User & Session
  user_id TEXT,
  session_id TEXT,
  
  -- Event data (flexible JSON storage)
  parameters JSONB,
  context JSONB,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_event_name ON events(event_name);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_events_user_id ON events(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_events_session_id ON events(session_id) WHERE session_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_events_parameters_gin ON events USING GIN (parameters);
CREATE INDEX IF NOT EXISTS idx_events_context_gin ON events USING GIN (context);

-- Event summary view
CREATE OR REPLACE VIEW event_summary AS
SELECT 
  event_name,
  COUNT(*) as event_count,
  COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL) as unique_users,
  COUNT(DISTINCT session_id) FILTER (WHERE session_id IS NOT NULL) as unique_sessions,
  MIN(timestamp) as first_occurrence,
  MAX(timestamp) as last_occurrence,
  DATE(MAX(timestamp)) as last_seen_date
FROM events
GROUP BY event_name
ORDER BY event_count DESC;

-- Daily event counts view
CREATE OR REPLACE VIEW daily_event_counts AS
SELECT 
  DATE(timestamp) as event_date,
  event_name,
  COUNT(*) as event_count,
  COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL) as unique_users
FROM events
GROUP BY DATE(timestamp), event_name
ORDER BY event_date DESC, event_count DESC;

-- Function to get events by date range
CREATE OR REPLACE FUNCTION get_events_by_date_range(
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  event_filter TEXT DEFAULT NULL
)
RETURNS TABLE (
  event_name TEXT,
  event_count BIGINT,
  unique_users BIGINT,
  unique_sessions BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.event_name,
    COUNT(*) as event_count,
    COUNT(DISTINCT e.user_id) FILTER (WHERE e.user_id IS NOT NULL) as unique_users,
    COUNT(DISTINCT e.session_id) FILTER (WHERE e.session_id IS NOT NULL) as unique_sessions
  FROM events e
  WHERE e.timestamp BETWEEN start_date AND end_date
    AND (event_filter IS NULL OR e.event_name = event_filter)
  GROUP BY e.event_name
  ORDER BY event_count DESC;
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Policy: Service role full access
CREATE POLICY "Service role has full access"
  ON events
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users read their own events
CREATE POLICY "Users can read own events"
  ON events
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid()::TEXT);

-- Policy: Public insert (for tracking from frontend)
CREATE POLICY "Public can insert events"
  ON events
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Comments
COMMENT ON TABLE events IS 'Stores all tracked events from GTM across Big Appetite brands';
COMMENT ON COLUMN events.event_name IS 'Standardised event name from event dictionary';
COMMENT ON COLUMN events.parameters IS 'Event-specific parameters as JSON';
COMMENT ON COLUMN events.context IS 'Additional context (currency, brand, etc.)';
`;
  
  return schema;
}

// Generate Edge Function (same as before but enhanced)
function generateEdgeFunction() {
  console.log('⚡ Generating Supabase Edge Function...');
  
  const edgeFunction = `import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface TrackEventPayload {
  event_name: string
  description?: string
  context?: Record<string, any>
  properties?: Record<string, any>
  page_url?: string
  page_title?: string
  referrer?: string
  timestamp?: string
  user_id?: string
  session_id?: string
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase configuration')
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Parse request body
    const body: TrackEventPayload = await req.json()
    
    const {
      event_name,
      description,
      context = {},
      properties = {},
      page_url,
      page_title,
      referrer,
      timestamp,
      user_id,
      session_id
    } = body

    // Validate required fields
    if (!event_name) {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'event_name is required' 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Insert event into database
    const { data, error } = await supabase
      .from('events')
      .insert([
        {
          event_name,
          description,
          platform: 'Website',
          page_url,
          page_title,
          referrer,
          timestamp: timestamp || new Date().toISOString(),
          user_id,
          session_id,
          parameters: properties,
          context: context
        }
      ])
      .select()

    if (error) {
      console.error('Database insert error:', error)
      return new Response(
        JSON.stringify({ 
          success: false,
          error: error.message 
        }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Success response
    return new Response(
      JSON.stringify({ 
        success: true,
        data: data?.[0]
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Edge function error:', error)
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
`;
  
  return edgeFunction;
}

// Generate DataLayer Templates
function generateDataLayerTemplates(events) {
  console.log('📝 Generating dataLayer templates...');
  
  let templates = `/**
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

`;
  
  events.forEach(event => {
    if (!event.event_name) return;
    
    const exampleParams = {};
    event.parameters.forEach(param => {
      // Generate realistic example values
      if (param.includes('email')) exampleParams[param] = 'user@example.com';
      else if (param.includes('id')) exampleParams[param] = 'example_id_123';
      else if (param.includes('name')) exampleParams[param] = 'Example Name';
      else if (param.includes('url')) exampleParams[param] = 'https://example.com';
      else if (param.includes('value') || param.includes('price')) exampleParams[param] = 29.99;
      else if (param.includes('currency')) exampleParams[param] = 'GBP';
      else if (param.includes('quantity')) exampleParams[param] = 1;
      else exampleParams[param] = 'example_value';
    });
    
    const paramsList = event.parameters.length > 0 
      ? event.parameters.map(p => `  ${p}: params.${p} || '${exampleParams[p]}'`).join(',\n')
      : '';
    
    templates += `/**
 * ${event.description}
 * GA4: ${event.ga4_event} | Meta: ${event.meta_event}${event.notes ? `\n * Note: ${event.notes}` : ''}
 * @param {Object} params - Event parameters
 */
export function track_${event.event_name.replace(/[^a-zA-Z0-9_]/g, '_')}(params = {}) {
  pushEvent({
    event: '${event.event_name}',
${paramsList}${paramsList ? ',' : ''}
    timestamp: new Date().toISOString()
  });
}

`;
  });
  
  templates += `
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
      if (eventName && window[\`track_\${eventName}\`]) {
        window[\`track_\${eventName}\`]({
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
      const trackFn = window[\`track_\${eventName}\`];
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
`;
  
  return templates;
}

// Main execution
function main() {
  const rootDir = path.join(__dirname, '..');
  const dictionaryPath = path.join(rootDir, 'dictionary', 'event_dictionary.csv');
  const gtmDir = path.join(rootDir, 'gtm');
  const supabaseDir = path.join(rootDir, 'supabase');
  const frontendDir = path.join(rootDir, 'frontend');
  
  console.log('🚀 Big Appetite GTM Standardisation Generator\n');
  
  // Parse dictionary
  const events = processEventDictionary(dictionaryPath);
  
  // Generate GTM config
  const gtmConfig = generateGTMConfig(events);
  fs.writeFileSync(
    path.join(gtmDir, 'config.json'),
    JSON.stringify(gtmConfig, null, 2)
  );
  console.log('✅ Saved: gtm/config.json\n');
  
  // Generate Supabase schema
  const schema = generateSupabaseSchema(events);
  fs.writeFileSync(
    path.join(supabaseDir, 'migrations', '001_initial_schema.sql'),
    schema
  );
  console.log('✅ Saved: supabase/migrations/001_initial_schema.sql\n');
  
  // Generate Edge Function
  const edgeFunction = generateEdgeFunction();
  fs.writeFileSync(
    path.join(supabaseDir, 'functions', 'track-event', 'index.ts'),
    edgeFunction
  );
  console.log('✅ Saved: supabase/functions/track-event/index.ts\n');
  
  // Generate DataLayer templates
  const dataLayerTemplates = generateDataLayerTemplates(events);
  fs.writeFileSync(
    path.join(frontendDir, 'dataLayerTemplates.js'),
    dataLayerTemplates
  );
  console.log('✅ Saved: frontend/dataLayerTemplates.js\n');
  
  // Generate summary
  const summary = {
    generated_at: new Date().toISOString(),
    total_events: events.length,
    events_with_ga4: events.filter(e => e.ga4_event).length,
    events_with_meta: events.filter(e => e.meta_event).length,
    total_parameters: [...new Set(events.flatMap(e => e.parameters))].length,
    events: events.map(e => ({
      name: e.event_name,
      description: e.description,
      ga4: e.ga4_event,
      meta: e.meta_event,
      parameters: e.parameters
    }))
  };
  fs.writeFileSync(
    path.join(rootDir, 'GENERATION_SUMMARY.json'),
    JSON.stringify(summary, null, 2)
  );
  
  console.log('🎉 Generation complete!\n');
  console.log('📊 Summary:');
  console.log(`   - ${summary.total_events} events tracked`);
  console.log(`   - ${summary.events_with_ga4} GA4 integrations`);
  console.log(`   - ${summary.events_with_meta} Meta Pixel integrations`);
  console.log(`   - ${summary.total_parameters} unique parameters\n`);
  console.log('📋 Next steps:');
  console.log('   1. Import gtm/config.json into Google Tag Manager');
  console.log('   2. Update GTM variables with your actual IDs');
  console.log('   3. Deploy: supabase db push');
  console.log('   4. Deploy: supabase functions deploy track-event');
  console.log('   5. Integrate frontend/dataLayerTemplates.js into your website\n');
}

// Run if executed directly
if (require.main === module) {
  main();
}

module.exports = {
  processEventDictionary,
  generateGTMConfig,
  generateSupabaseSchema,
  generateEdgeFunction,
  generateDataLayerTemplates
};
