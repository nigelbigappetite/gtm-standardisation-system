import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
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
