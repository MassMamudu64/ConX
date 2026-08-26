import { NextRequest, NextResponse } from "next/server";
import { databaseErrorResponse } from "@/lib/supabase/errors";
import { requireUser } from "@/lib/supabase/server";
import { requiredText, ValidationError } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if (auth.errorResponse) return auth.errorResponse;

    const { data, error } = await auth.supabase
      .from("Users")
      .select("*")
      .eq("id", auth.user!.id)
      .maybeSingle();

    if (error) {
      return databaseErrorResponse(error);
    }

    return NextResponse.json({ profile: data, email: auth.user!.email });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const profile = {
      name: requiredText(body.name, "Name", 100),
      school: requiredText(body.school, "School", 140),
      career_interest: requiredText(body.career_interest, "Career interest", 80),
      open_to_mentorship: Boolean(body.open_to_mentorship),
      updated_at: new Date().toISOString()
    };

    const { data: existing, error: existingError } = await auth.supabase
      .from("Users")
      .select("id")
      .eq("id", auth.user!.id)
      .maybeSingle();

    if (existingError) {
      return databaseErrorResponse(existingError);
    }

    const query = existing
      ? auth.supabase.from("Users").update(profile).eq("id", auth.user!.id).select("*").single()
      : auth.supabase
          .from("Users")
          .insert({ id: auth.user!.id, ...profile })
          .select("*")
          .single();

    const { data, error } = await query;

    if (error) {
      return databaseErrorResponse(error);
    }

    return NextResponse.json({ profile: data });
  } catch (error) {
    const status = error instanceof ValidationError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save profile." },
      { status }
    );
  }
}
