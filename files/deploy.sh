#!/bin/bash

# Big Appetite GTM Standardisation - Quick Deploy Script
# This script automates the initial setup process

set -e  # Exit on error

echo "🚀 Big Appetite GTM Standardisation - Quick Deploy"
echo "=================================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org"
    exit 1
fi

echo -e "${GREEN}✅ Node.js found:${NC} $(node --version)"

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo -e "${YELLOW}⚠️  Supabase CLI not found${NC}"
    echo "Would you like to install it? (y/n)"
    read -r install_supabase
    
    if [ "$install_supabase" = "y" ]; then
        if [[ "$OSTYPE" == "darwin"* ]]; then
            echo "Installing via Homebrew..."
            brew install supabase/tap/supabase
        elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
            echo "Installing for Linux..."
            brew install supabase/tap/supabase
        else
            echo -e "${RED}Please install Supabase CLI manually${NC}"
            echo "Visit: https://supabase.com/docs/guides/cli"
            exit 1
        fi
    else
        echo -e "${YELLOW}Skipping Supabase setup${NC}"
    fi
fi

if command -v supabase &> /dev/null; then
    echo -e "${GREEN}✅ Supabase CLI found:${NC} $(supabase --version)"
fi

echo ""
echo "📦 Installing Node.js dependencies..."
npm install

echo ""
echo "🔄 Generating system files from event dictionary..."
npm run generate

echo ""
echo -e "${GREEN}✅ Generation complete!${NC}"
echo ""

# Ask about Supabase setup
if command -v supabase &> /dev/null; then
    echo "Would you like to deploy to Supabase now? (y/n)"
    read -r deploy_supabase
    
    if [ "$deploy_supabase" = "y" ]; then
        echo ""
        echo "Please enter your Supabase project reference ID:"
        echo "(Find this in Supabase Dashboard → Settings → General → Reference ID)"
        read -r project_ref
        
        if [ -n "$project_ref" ]; then
            echo ""
            echo "🔗 Linking to Supabase project..."
            
            # Check if already initialized
            if [ ! -d ".supabase" ]; then
                supabase init
            fi
            
            supabase link --project-ref "$project_ref"
            
            echo ""
            echo "📊 Deploying database schema..."
            supabase db push
            
            echo ""
            echo "⚡ Deploying Edge Function..."
            supabase functions deploy track-event --project-ref "$project_ref"
            
            echo ""
            echo "📋 Getting your credentials..."
            echo ""
            supabase status
            
            echo ""
            echo -e "${GREEN}✅ Supabase deployment complete!${NC}"
            echo ""
            echo "⚠️  IMPORTANT: Copy these credentials to your GTM variables:"
            echo "   - API URL → Supabase Edge Function URL variable"
            echo "   - anon key → Supabase Anon Key variable"
        else
            echo -e "${YELLOW}Skipping Supabase deployment${NC}"
        fi
    fi
fi

echo ""
echo "=================================================="
echo "🎉 Setup Complete!"
echo "=================================================="
echo ""
echo "Next steps:"
echo ""
echo "1. 📋 Import to Google Tag Manager:"
echo "   - Open GTM → Admin → Import Container"
echo "   - Select: gtm/config.json"
echo "   - Choose: Merge (not overwrite)"
echo ""
echo "2. ⚙️  Update GTM Variables:"
echo "   - GA4 Measurement ID"
echo "   - Meta Pixel ID"
echo "   - Supabase Edge Function URL"
echo "   - Supabase Anon Key"
echo ""
echo "3. 💻 Integrate Frontend Code:"
echo "   - Copy frontend/dataLayerTemplates.js to your website"
echo "   - Initialize tracking on app load"
echo "   - See docs/IMPLEMENTATION_GUIDE.md for details"
echo ""
echo "4. 🧪 Test Everything:"
echo "   - Use GTM Preview mode"
echo "   - Check GA4 DebugView"
echo "   - Verify events in Supabase"
echo ""
echo "📚 Full documentation: docs/IMPLEMENTATION_GUIDE.md"
echo "❓ Quick reference: QUICK_REFERENCE.md"
echo ""
echo -e "${GREEN}Happy tracking! 🚀${NC}"
echo ""
