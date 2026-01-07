import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hinvlpqafysydpirailq.supabase.co';
const supabaseAnonKey = 'sb_publishable_0vYaijScrSBqA4OxOBvnRQ_viIur-qk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey); 