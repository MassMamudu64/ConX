import { NextRequest, NextResponse } from "next/server";
import { databaseErrorResponse } from "@/lib/supabase/errors";
import { requireUser } from "@/lib/supabase/server";
import { requiredId, ValidationError } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const circleId = requiredId(body.circle_id, "Circle");

    const { data: circle, error: circleError } = await auth.supabase
      .from("Circles")
      .select("id")
      .eq("id", circleId)
      .maybeSingle();

    if (circleError) {
      return databaseErrorResponse(circleError);
    }

    if (!circle) {
      return NextResponse.json({ error: "Circle not found." }, { status: 404 });
    }

    const { data, error } = await auth.supabase
      .from("Users")
      .update({ circle_id: circleId, updated_at: new Date().toISOString() })
      .eq("id", auth.user!.id)
      .select("*")
      .maybeSingle();

    if (error) {
      return databaseErrorResponse(error);
    }

    if (!data) {
      return NextResponse.json({ error: "Create your profile first." }, { status: 409 });
    }

    return NextResponse.json({ profile: data });
  } catch (error) {
    const status = error instanceof ValidationError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to join circle." },
      { status }
    );
  }
}
