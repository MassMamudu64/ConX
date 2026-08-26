import { NextRequest, NextResponse } from "next/server";
import { databaseErrorResponse } from "@/lib/supabase/errors";
import { requireUser } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if (auth.errorResponse) return auth.errorResponse;

    const [{ data: circles, error: circlesError }, { data: profile, error: profileError }] =
      await Promise.all([
        auth.supabase.from("Circles").select("*").order("name", { ascending: true }),
        auth.supabase.from("Users").select("circle_id").eq("id", auth.user!.id).maybeSingle()
      ]);

    const databaseError = circlesError ?? profileError;
    if (databaseError) {
      return databaseErrorResponse(databaseError);
    }

    return NextResponse.json({
      circles: circles ?? [],
      joinedCircleId: profile?.circle_id ?? null
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load circles." },
      { status: 500 }
    );
  }
}
