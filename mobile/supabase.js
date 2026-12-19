import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

// Public project address and publishable key. Both are meant to ship inside the app;
// what each signed-in person may read or write is decided by the database rules.
const SUPABASE_URL = "https://acgnbysvxtlnyglwwazq.supabase.co";
const SUPABASE_KEY = "sb_publishable_6FO-T2zmKk65CNrE_5yNRg_5Zxd450i";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});
