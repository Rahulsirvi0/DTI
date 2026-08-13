import { createClient } from "@supabase/supabase-js";

const fallbackUrl = "https://mecnrhnfthulhclouoxd.supabase.co";
const fallbackAnonKey = "sb_publishable_bxbdGvLmiVJaXNa1H4EJLg_Hkg1ZBCt";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || fallbackUrl;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || fallbackAnonKey;

if (!supabaseUrl || !supabaseAnonKey) {
	throw new Error(
		"Missing Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
	);
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
	auth: {
		persistSession: true,
		autoRefreshToken: true,
		detectSessionInUrl: true,
	},
});