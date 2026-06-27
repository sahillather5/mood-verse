import { createSupabaseClient } from "./index";

export async function testConnection(): Promise<boolean> {
  try {
    const supabase = createSupabaseClient();

    // Try to fetch one row from the quotes table
    const { data, error } = await supabase
      .from("quotes")
      .select("*")
      .limit(1);

    if (error) {
      console.error("❌ Supabase connection failed:", error.message);
      return false;
    }

    console.log("✅ Supabase connection successful! Data:", data);
    return true;
  } catch (error) {
    console.error("❌ Supabase connection error:", error);
    return false;
  }
}
