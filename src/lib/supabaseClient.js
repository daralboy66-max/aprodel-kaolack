import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Lit une valeur (objet ou tableau) stockée sous une clé donnée.
export async function getValue(key) {
  const { data, error } = await supabase
    .from("campaign_data")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  if (error) throw error;
  return data ? data.value : null;
}

// Écrit (crée ou met à jour) une valeur sous une clé donnée.
export async function setValue(key, value) {
  const { error } = await supabase
    .from("campaign_data")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw error;
}
