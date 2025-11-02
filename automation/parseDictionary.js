#!/usr/bin/env node

/**
 * GTM Event Dictionary Parser & Code Generator
 * Reads event_dictionary.csv and generates:
 * - GTM config JSON
 * - Supabase schema
 * - DataLayer templates
 * - Edge function code
 */

const fs = require('fs');
const path = require('path');

// Parse CSV manually (no external dependencies)
function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  
  const events = [];
  let currentRow = [];
  let inQuotes = false;
  let currentCell = '';
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        currentRow.push(currentCell.trim());
        currentCell = '';
      } else {
        currentCell += char;
      }
    }
    
    // End of line
    currentRow.push(currentCell.trim());
    
    if (!inQuotes) {
      if (currentRow.length >= headers.length) {
        const event = {};
        headers.forEach((header, index) => {
          event[header] = currentRow[index] || '';
        });
        events.push(event);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += '\n'; // Multi-line cell
    }
  }
  
  return events;
}

// Parse parameter mapping JSON
function parseParameterMapping(mappingStr) {
  try {
    // Clean up the string
    const cleaned = mappingStr
      .replace(/\n/g, '')
      .replace(/\s+/g, ' ')
      .replace(/"{/g, '{')
      .replace(/}"/g, '}')
      .replace(/""/g, '"');
    return JSON.parse(cleaned);
  } catch (e) {
    return null;
  }
}

// Main processing function
function processEventDictionary(csvPath) {
  console.log('📖 Reading event dictionary...');
  const events = parseCSV(csvPath);
  
  const processedEvents = events.map(event => {
    const parameters = event['Parameters (Standardised)']
      .split(',')
      .map(p => p.trim())
      .filter(p => p);
    
    const parameterMapping = parseParameterMapping(event['Parameter Mapping (per platform)']);
    
    return {
      event_name: event['Event Name (Standardised)'],
      description: event['Description'],
      ga4_event: event['GA4 Equivalent'],
      meta_event: event['Meta Equivalent'],
      slerp_event: event['Slerp Equivalent (if any)'],
      parameters: parameters,
      parameter_mapping: parameterMapping,
      notes: event['Notes / Context']
    };
  });
  
  console.log(`✅ Parsed ${processedEvents.length} events`);
  return processedEvents;
}

// Generate GTM Config
function generateGTMConfig(events) {
  console.log('🏗️  Generating GTM configuration...');
  
  const config = {
    containerVersion: {
      path: "accounts/ACCOUNT_ID/containers/CONTAINER_ID/versions/VERSION_ID",
      accountId: "ACCOUNT_ID",
      containerId: "CONTAINER_ID",
      containerVersionId: "VERSION_ID",
      name: "Big Appetite GTM Standardisation",
      description: "Auto-generated from event dictionary",
      container: {},
      tag: [],
      trigger: [],
      variable: []
    }
  };
  
  // Add built-in variables
  const builtInVariables = [
    { name: 'Page URL', type: 'url', variableType: 'url' },
    { name: 'Page Title', type: 'pageTitle', variableType: 'PAGE_TITLE' },
    { name: 'Referrer', type: 'referrer', variableType: 'REFERRER' }
  ];
  
  // Create Data Layer Variables
  const dlvVariables = new Set();
  events.forEach(event => {
    event.parameters.forEach(param => {
      dlvVariables.add(param);
    });
  });
  
  let variableId = 1;
  dlvVariables.forEach(varName => {
    config.containerVersion.variable.push({
      accountId: "ACCOUNT_ID",
      containerId: "CONTAINER_ID",
      variableId: `${variableId++}`,
      name: `DLV - ${varName}`,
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
          value: varName
        }
      ]
    });
  });
  
  // Generate Tags and Triggers for each event
  let tagId = 1;
  let triggerId = 1;
  
  events.forEach(event => {
    if (!event.event_name) return;
    
    // Create Custom Event Trigger
    const trigger = {
      accountId: "ACCOUNT_ID",
      containerId: "CONTAINER_ID",
      triggerId: `${triggerId++}`,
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
        if (key && value) {
          ga4Params.push({
            type: "MAP",
            key: key,
            map: [
              {
                type: "TEMPLATE",
                key: "value",
                value: value
              }
            ]
          });
        }
      });
      
      config.containerVersion.tag.push({
        accountId: "ACCOUNT_ID",
        containerId: "CONTAINER_ID",
        tagId: `${tagId++}`,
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
            list: ga4Params
          },
          {
            type: "TEMPLATE",
            key: "measurementId",
            value: "{{GA4 Measurement ID}}"
          }
        ],
        firingTriggerId: [trigger.triggerId],
        tagFiringOption: "oncePerEvent"
      });
    }
    
    // Meta Pixel Tag
    if (event.meta_event && event.parameter_mapping?.Meta) {
      const metaParams = [];
      Object.entries(event.parameter_mapping.Meta).forEach(([key, value]) => {
        if (key && value) {
          metaParams.push({
            type: "MAP",
            key: key,
            map: [
              {
                type: "TEMPLATE",
                key: "value",
                value: value
              }
            ]
          });
        }
      });
      
      config.containerVersion.tag.push({
        accountId: "ACCOUNT_ID",
        containerId: "CONTAINER_ID",
        tagId: `${tagId++}`,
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
    
    // Supabase HTTP Request Tag
    if (event.parameter_mapping?.Supabase) {
      config.containerVersion.tag.push({
        accountId: "ACCOUNT_ID",
        containerId: "CONTAINER_ID",
        tagId: `${tagId++}`,
        name: `Supabase - ${event.event_name}`,
        type: "html",
        parameter: [
          {
            type: "TEMPLATE",
            key: "html",
            value: `<script>
(function() {
  var payload = ${JSON.stringify(event.parameter_mapping.Supabase, null, 2)};
  payload.timestamp = new Date().toISOString();
  payload.page_url = window.location.href;
  payload.page_title = document.title;
  
  fetch('{{Supabase Edge Function URL}}', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer {{Supabase Anon Key}}'
    },
    body: JSON.stringify(payload)
  }).catch(function(err) {
    console.error('Supabase tracking error:', err);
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

// Generate Supabase Schema
function generateSupabaseSchema(events) {
  console.log('🗄️  Generating Supabase schema...');
  
  const schema = `-- Big Appetite GTM Event Tracking Schema
-- Auto-generated from event dictionary

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Main events table
CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_name TEXT NOT NULL,
  description TEXT,
  platform TEXT DEFAULT 'Website',
  
  -- Page context
  page_url TEXT,
  page_title TEXT,
  referrer TEXT,
  
  -- Timing
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  
  -- User context
  user_id TEXT,
  session_id TEXT,
  
  -- Event parameters (flexible JSON storage)
  parameters JSONB,
  context JSONB,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Indexes for common queries
  INDEX idx_event_name ON events(event_name),
  INDEX idx_timestamp ON events(timestamp DESC),
  INDEX idx_user_id ON events(user_id),
  INDEX idx_session_id ON events(session_id),
  INDEX idx_parameters_gin ON events USING GIN (parameters)
);

-- Create a view for easy event analysis
CREATE OR REPLACE VIEW event_summary AS
SELECT 
  event_name,
  COUNT(*) as event_count,
  COUNT(DISTINCT user_id) as unique_users,
  COUNT(DISTINCT session_id) as unique_sessions,
  MIN(timestamp) as first_occurrence,
  MAX(timestamp) as last_occurrence
FROM events
GROUP BY event_name;

-- Create a function to get events by date range
CREATE OR REPLACE FUNCTION get_events_by_date_range(
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ
)
RETURNS TABLE (
  event_name TEXT,
  event_count BIGINT,
  unique_users BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.event_name,
    COUNT(*) as event_count,
    COUNT(DISTINCT e.user_id) as unique_users
  FROM events e
  WHERE e.timestamp BETWEEN start_date AND end_date
  GROUP BY e.event_name;
END;
$$ LANGUAGE plpgsql;

-- Add Row Level Security (RLS)
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Policy: Allow service role full access
CREATE POLICY "Service role has full access"
  ON events
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policy: Allow authenticated users to read their own events
CREATE POLICY "Users can read their own events"
  ON events
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid()::TEXT);

-- Comments for documentation
COMMENT ON TABLE events IS 'Stores all tracked events from GTM across Big Appetite brands';
COMMENT ON COLUMN events.event_name IS 'Standardised event name from the event dictionary';
COMMENT ON COLUMN events.parameters IS 'Event-specific parameters as JSON';
COMMENT ON COLUMN events.context IS 'Additional context like currency, brand, etc.';
`;
  
  return schema;
}

// Generate Edge Function
function generateEdgeFunction() {
  console.log('⚡ Generating Supabase Edge Function...');
  
  const edgeFunction = `import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Parse request body
    const body = await req.json()
    
    const {
      event_name,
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
        JSON.stringify({ error: 'event_name is required' }),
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
      console.error('Database error:', error)
      return new Response(
        JSON.stringify({ error: error.message }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true,
        data: data[0]
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Edge function error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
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
 * Usage: Copy the relevant dataLayer.push() snippet and integrate into your website
 */

// Helper function to push events
function pushEvent(eventData) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(eventData);
}

// ========================================
// EVENT TEMPLATES
// ========================================

`;
  
  events.forEach(event => {
    if (!event.event_name) return;
    
    const exampleParams = {};
    event.parameters.forEach(param => {
      // Generate example values
      if (param.includes('email')) exampleParams[param] = 'user@example.com';
      else if (param.includes('id')) exampleParams[param] = 'example_id_123';
      else if (param.includes('name')) exampleParams[param] = 'Example Name';
      else if (param.includes('url')) exampleParams[param] = 'https://example.com';
      else if (param.includes('value') || param.includes('price')) exampleParams[param] = '29.99';
      else if (param.includes('currency')) exampleParams[param] = 'GBP';
      else exampleParams[param] = 'example_value';
    });
    
    templates += `/**
 * ${event.description}
 * GA4: ${event.ga4_event} | Meta: ${event.meta_event}
 ${event.notes ? ` * Note: ${event.notes}` : ''}
 */
export function track_${event.event_name}(params = {}) {
  pushEvent({
    event: '${event.event_name}',
    ${Object.entries(exampleParams).map(([key, value]) => {
      if (value === 'window.location.href') {
        return `${key}: window.location.href`;
      }
      return `${key}: params.${key} || '${value}'`;
    }).join(',\n    ')},
    timestamp: new Date().toISOString()
  });
}

`;
  });
  
  templates += `
// ========================================
// CONVENIENCE METHODS
// ========================================

// Track page views automatically on SPA route changes
export function enableAutoPageTracking() {
  let lastUrl = window.location.href;
  
  const observer = new MutationObserver(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      
      // Determine which page view event to fire based on URL
      const path = window.location.pathname;
      
      if (path === '/' || path === '/home') {
        track_page_view_home();
      } else if (path.includes('/menu')) {
        track_page_view_menu();
      } else if (path.includes('/find')) {
        track_page_view_find_us();
      }
      // Add more route mappings as needed
    }
  });
  
  observer.observe(document, { subtree: true, childList: true });
}

// Track all clicks on elements with data-gtm-event attribute
export function enableAutoClickTracking() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-gtm-event]');
    if (!target) return;
    
    const eventName = target.getAttribute('data-gtm-event');
    const eventParams = target.getAttribute('data-gtm-params');
    
    if (eventName && window[\`track_\${eventName}\`]) {
      const params = eventParams ? JSON.parse(eventParams) : {};
      window[\`track_\${eventName}\`](params);
    }
  });
}

// Initialize tracking
export function initTracking() {
  console.log('Big Appetite GTM Tracking initialized');
  enableAutoPageTracking();
  enableAutoClickTracking();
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
    events: events.map(e => ({
      name: e.event_name,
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
  console.log('Next steps:');
  console.log('1. Import gtm/config.json into Google Tag Manager');
  console.log('2. Deploy Supabase schema: supabase db push');
  console.log('3. Deploy Edge Function: supabase functions deploy track-event');
  console.log('4. Integrate frontend/dataLayerTemplates.js into your website');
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
