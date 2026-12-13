import { supabaseConfigurado } from "@/integrations/supabase/client";

export function AvisoSupabase() {
  if (supabaseConfigurado) return null;
  return (
    <div role="alert" className="rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
      Supabase não configurado. Defina <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> (veja o README).
    </div>
  );
}
