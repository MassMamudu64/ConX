import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export function createRouteSupabase(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing Supabase environment variables.");
  }

  const authorization = request.headers.get("authorization");

  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    global: {
      headers: authorization ? { Authorization: authorization } : {}
    }
  });
}

export async function requireUser(request: NextRequest): Promise<{
  supabase: SupabaseClient;
  user: User | null;
  errorResponse: NextResponse | null;
}> {
  const supabase = createRouteSupabase(request);
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      errorResponse: NextResponse.json({ error: "Log in first." }, { status: 401 })
    };
  }

  return { supabase, user, errorResponse: null };
}
