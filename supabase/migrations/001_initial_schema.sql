-- Big Appetite GTM Event Tracking Schema
-- Auto-generated from event dictionary at 2025-11-02T09:42:46.040Z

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
