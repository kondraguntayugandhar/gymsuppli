import { createClient } from '@supabase/supabase-js';

// Supabase Environment Credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gymsuppli-demo.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5bXN1cHBsaSIsInJvbGUiOiJhb24iLCJpYXQiOjE3ODU4NDIwMDAsImV4cCI6MjEwMTIwMDAwMH0.placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Fetch supplements from Supabase database with fallback to local seed data
 */
export async function getSupplementsFromSupabase() {
  try {
    const { data, error } = await supabase
      .from('Product')
      .select('*, category:Category(*), variants:ProductVariant(*), images:ProductImage(*)');

    if (error || !data || data.length === 0) {
      return null;
    }
    return data;
  } catch (err) {
    console.warn('Supabase DB connection note: using local cache fallback if Supabase credentials are pending.', err);
    return null;
  }
}
