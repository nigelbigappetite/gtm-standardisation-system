# 🎯 CURSOR PROMPT TEMPLATE
# Copy-paste this into Cursor to build the GTM Standardisation System

---

## PROMPT 1: Initial Setup (Use this first)

```
I need you to build a complete GTM-to-Supabase event tracking standardisation system for my business.

PROJECT OVERVIEW:
I'm building a unified event tracking architecture that:
- Uses an event dictionary CSV as the single source of truth
- Auto-generates GTM tags, triggers, variables, and dataLayer snippets
- Sends event payloads to GA4, Meta Pixel, and Supabase
- Stores all user interactions in a structured Supabase database for analysis

FOLDER STRUCTURE TO CREATE:
gtm-standardisation/
├── dictionary/
│   └── event_dictionary.csv        # I'll upload this
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql # You generate this
│   └── functions/
│       └── track-event/
│           └── index.ts            # You generate this
├── gtm/
│   └── config.json                 # You generate this (GTM import format)
├── frontend/
│   └── dataLayerTemplates.js       # You generate this
├── automation/
│   └── generateSystem.js           # Main generator script
├── docs/
│   └── IMPLEMENTATION_GUIDE.md     # You generate this
├── package.json
├── README.md
├── QUICK_REFERENCE.md
└── .cursorrules

TECHNICAL REQUIREMENTS:

1. CSV PARSER (automation/generateSystem.js):
   - Use Node.js with papaparse library
   - Read dictionary/event_dictionary.csv
   - Parse columns: Event Name, Description, GA4 Equivalent, Meta Equivalent, Parameters, Parameter Mapping (JSON), Notes
   - Extract all unique parameters for creating Data Layer Variables

2. GTM CONFIG GENERATOR (gtm/config.json):
   - Generate in GTM Container Import JSON format (exportFormatVersion: 2)
   - For EACH event, create:
     * Custom Event Trigger (matches event name)
     * GA4 Event Tag (gaawe type) with parameters from Parameter Mapping JSON
     * Meta Pixel Tag (html type with fbq() call)
     * Supabase HTTP Tag (html type with fetch() to Edge Function)
   - Create Data Layer Variables for ALL parameters (type: "v")
   - Create constant variables: GA4 Measurement ID, Meta Pixel ID, Supabase Edge Function URL, Supabase Anon Key
   - Use placeholder IDs like {account_id}, {container_id} that users will replace

3. SUPABASE SCHEMA (supabase/migrations/001_initial_schema.sql):
   - CREATE TABLE events with columns:
     * id (UUID primary key)
     * event_name (TEXT, indexed)
     * description (TEXT)
     * platform (TEXT, default 'Website')
     * page_url, page_title, referrer (TEXT)
     * timestamp (TIMESTAMPTZ, indexed DESC)
     * user_id, session_id (TEXT, indexed where not null)
     * parameters (JSONB with GIN index)
     * context (JSONB with GIN index)
     * created_at (TIMESTAMPTZ)
   - CREATE VIEW event_summary (event counts, unique users, date ranges)
   - CREATE VIEW daily_event_counts (daily aggregations)
   - CREATE FUNCTION get_events_by_date_range(start, end, optional event filter)
   - Enable Row Level Security with policies for service_role, authenticated users, and public insert

4. EDGE FUNCTION (supabase/functions/track-event/index.ts):
   - TypeScript Deno Edge Function
   - Import from: "https://deno.land/std@0.168.0/http/server.ts" and 'https://esm.sh/@supabase/supabase-js@2'
   - Handle CORS preflight (OPTIONS)
   - Accept JSON payload: event_name, context, properties, page_url, page_title, referrer, timestamp, user_id, session_id
   - Validate event_name is required
   - Insert into events table using Supabase client
   - Return JSON response with success/error

5. FRONTEND TRACKING (frontend/dataLayerTemplates.js):
   - Generate a tracking function for EACH event: track_event_name(params)
   - Each function does: window.dataLayer.push({ event: 'event_name', ...params, timestamp: new Date().toISOString() })
   - Include utility functions:
     * initBigAppetiteTracking(options) - main initializer
     * enableAutoPageTracking() - detects SPA route changes, fires page_view events
     * enableAutoClickTracking() - listens for clicks on [data-gtm-event] elements
     * enableScrollTracking(thresholds) - tracks scroll depth at 25%, 50%, 75%, 90%
   - Export all functions for ES6 module usage
   - Include comprehensive JSDoc comments

6. DOCUMENTATION:
   - README.md: Full architecture overview, quick start, usage examples
   - IMPLEMENTATION_GUIDE.md: Step-by-step setup for Supabase, GTM, and frontend
   - QUICK_REFERENCE.md: Cheat sheet with commands, SQL queries, code snippets
   - .cursorrules: Project context for future AI assistance

7. PACKAGE.JSON:
   - Scripts: "generate" (runs generateSystem.js), "test", "docs"
   - Dependencies: papaparse
   - Engine: node >=18.0.0

CSV FORMAT:
My event dictionary CSV has these columns:
- Event Name (Standardised): e.g., "page_view_menu"
- Description: e.g., "Menu page viewed"
- GA4 Equivalent: e.g., "page_view"
- Meta Equivalent: e.g., "PageView"
- Slerp Equivalent (if any): Can ignore this column
- Parameters (Standardised): Comma-separated list, e.g., "page_title, page_url, referrer"
- Parameter Mapping (per platform): JSON object with GA4, Meta, and Supabase mappings
- Notes / Context: Implementation notes

IMPORTANT DETAILS:
- The Parameter Mapping column contains JSON that might span multiple lines in the CSV
- GTM tags should fire "oncePerEvent"
- Supabase tags should use fetch() with keepalive: true
- Meta tags should use fbq('track', 'EventName', {...params})
- All generated files should include "Auto-generated from event dictionary" header comments
- Create a GENERATION_SUMMARY.json with stats (event count, parameter count, etc.)

OUTPUT STYLE:
- Use clear console logging with emojis (🚀, ✅, 📊, etc.)
- Write production-ready code with error handling
- Include comprehensive comments
- Follow best practices for GTM, Supabase, and JavaScript

Can you start by creating the folder structure and the main generator script (automation/generateSystem.js)?
```

---

## PROMPT 2: After Folder Structure Created (Upload your CSV)

```
Perfect! Now I'm uploading my event dictionary CSV file.

[Upload file: dictionary_gtm_-_Sheet1__1_.csv]

Please:
1. Verify you can read the CSV correctly
2. Show me how many events were parsed
3. Run the generator to create all files
4. Show me a summary of what was generated
```

---

## PROMPT 3: Review and Test

```
Great! Now let's verify everything:

1. Show me the GTM config.json structure (first 50 lines)
2. Show me one example event's tracking function from dataLayerTemplates.js
3. Show me the Supabase events table schema
4. Create a simple test script to verify the generator works

Also, add these final touches:
- A deploy.sh script that automates the setup
- A START_HERE.md that guides users to the right documentation
- A DELIVERABLES.md that lists all files and their purposes
```

---

## PROMPT 4: Customization Examples (Use these after initial build)

### Add a New Event
```
Add a new event to the system:
- Event name: newsletter_signup
- Description: User signs up for newsletter
- GA4 event: generate_lead
- Meta event: Lead
- Parameters: email (hashed), newsletter_type, page_url
- Add it to the event dictionary and regenerate
```

### Create a React Hook
```
Create a React hook (useTracking.js) that:
1. Imports all tracking functions from dataLayerTemplates.js
2. Initializes tracking on mount
3. Provides easy access to track functions
4. Returns tracking methods for components to use
```

### Generate SQL Queries
```
Create 5 useful SQL queries for analyzing events:
1. Top 10 most common events
2. Conversion funnel (view menu → add to cart → checkout → purchase)
3. User journey for a specific session
4. Daily event trends
5. Average time between events
```

### Add Testing
```
Create a test suite for the system:
1. Unit tests for the CSV parser
2. Integration test that validates GTM config JSON structure
3. Test that checks all events have required parameters
4. Mock test for Edge Function
```

---

## PROMPT 5: Troubleshooting (If issues arise)

```
I'm having an issue with [SPECIFIC PROBLEM].

Here's what's happening:
[Describe the issue]

Can you:
1. Diagnose the problem
2. Show me what's wrong in the code
3. Provide a fix
4. Explain why it happened
```

---

## 🎯 QUICK START FOR CURSOR

### Option A: All-in-One Prompt (Recommended)
Copy **PROMPT 1** above, paste into Cursor, wait for folder structure, then upload CSV with **PROMPT 2**.

### Option B: Step-by-Step
1. Start with: "Create a folder structure for a GTM event tracking system with these folders: dictionary/, gtm/, supabase/, frontend/, automation/, docs/"
2. Then: "Create a Node.js script that parses a CSV and generates GTM JSON"
3. Then: "Generate a Supabase schema for events tracking"
4. Then: "Create an Edge Function to receive events"
5. Then: "Generate frontend tracking functions"
6. Finally: "Create documentation files"

---

## 💡 TIPS FOR BEST RESULTS

1. **Upload CSV early**: Right after Cursor creates the folder structure
2. **Be specific**: Reference exact file names and paths
3. **Ask for verification**: "Show me the first 10 lines of the generated GTM config"
4. **Iterate**: If something isn't right, ask Cursor to fix just that part
5. **Use the .cursorrules**: After initial generation, Cursor will use this for context

---

## 🔄 REGENERATION PROMPT (When you update the CSV)

```
I've updated the event dictionary CSV with new events. Please:
1. Re-run the generator script
2. Show me what changed (new events, modified events, deleted events)
3. Regenerate all files
4. Update GENERATION_SUMMARY.json with new stats
```

---

## 📝 NOTES

- These prompts are designed to work with Cursor Composer mode
- You can break PROMPT 1 into smaller pieces if needed
- Always upload your CSV when Cursor asks for it
- The system I already built for you matches what these prompts would generate
- Use these prompts to modify or extend the existing system

---

## ✅ SUCCESS CHECKLIST

After running the prompts, you should have:
- [ ] 18+ files generated
- [ ] GTM config with 129 tags
- [ ] Supabase schema and Edge Function
- [ ] Frontend tracking library
- [ ] Complete documentation
- [ ] Working generator script
- [ ] Automated deploy script

---

Ready to paste into Cursor! Start with PROMPT 1. 🚀
