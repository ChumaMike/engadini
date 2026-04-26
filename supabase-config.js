import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const SUPABASE_URL      = 'https://qyedeqifzqmpjgcrnzda.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5ZWRlcWlmenFtcGpnY3JuemRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNzIwNDQsImV4cCI6MjA4OTg0ODA0NH0.XeZPF9XIjO7_3iFoJtULM-xAgjgmmO79tTRjFQjUCfA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
