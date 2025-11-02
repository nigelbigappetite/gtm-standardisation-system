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
├── automation/
│   ├── generateSystem.js             # Main generator script
│   └── parseDictionary.js            # Legacy parser
├── gtm/
│   └── config.json                   # GTM container import file
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql   # Database schema
│   └── functions/
│       └── track-event/
│           └── index.ts              # Edge Function for receiving events
├── frontend/
│   └── dataLayerTemplates.js         # Frontend tracking snippets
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
git clone <your-repo-url>
cd gtm-standardisation
npm install
```

2. **Generate all files from dictionary**:
```bash
npm run generate
```

This creates:
- `gtm/config.json` - GTM container import
- `supabase/migrations/001_initial_schema.sql` - Database schema
- `supabase/functions/track-event/index.ts` - Edge Function
- `frontend/dataLayerTemplates.js` - Frontend tracking code

3. **Deploy**:
```bash
# Deploy to Supabase
supabase link --project-ref YOUR_PROJECT
supabase db push
supabase functions deploy track-event

# Import to GTM
# Go to GTM → Admin → Import Container → Select gtm/config.json
```

## 📊 System Capabilities

- **45 Events** tracked across:
  - Page views (11 events)
  - CTA clicks (12 events)
  - Social links (5 events)
  - E-commerce (9 events)
  - System events (8 events)

- **3 Platform Integrations**:
  - Google Analytics 4
  - Meta Pixel
  - Supabase Database

- **Auto-Generated Assets**:
  - 129 GTM tags
  - 45 GTM triggers
  - 53 GTM variables
  - Complete database schema
  - Edge Function API
  - Frontend tracking library

## 📚 Documentation

- **[IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md)** - Current implementation status and next steps
- **[files/IMPLEMENTATION_GUIDE.md](./files/IMPLEMENTATION_GUIDE.md)** - Complete step-by-step setup guide
- **[files/QUICK_REFERENCE.md](./files/QUICK_REFERENCE.md)** - Cheat sheet for commands and queries
- **[files/DELIVERABLES.md](./files/DELIVERABLES.md)** - Complete deliverables overview

## 🔄 Updating Events

When you need to add or modify events:

1. Edit `dictionary/event_dictionary.csv`
2. Run `npm run generate`
3. Re-import `gtm/config.json` to GTM
4. Deploy Supabase changes if needed
5. Update frontend code if needed

## 🤝 Contributing

This is a private Big Appetite Co. project. For questions or issues, contact the analytics team.

## 📄 License

MIT License - Internal use only

---

**Built with** ❤️ **for Big Appetite Co.**

