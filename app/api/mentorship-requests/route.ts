import { NextRequest, NextResponse } from "next/server";
import { databaseErrorResponse } from "@/lib/supabase/errors";
import { requireUser } from "@/lib/supabase/server";
import { requiredId, requiredText, ValidationError } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser(request);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const circleId = requiredId(body.circle_id, "Circle");
    const requestBody = requiredText(body.body, "Request", 2000);

    const { data: profile, error: profileError } = await auth.supabase
      .from("Users")
      .select("circle_id")
      .eq("id", auth.user!.id)
      .maybeSingle();

    if (profileError) {
      return databaseErrorResponse(profileError);
    }

    if (!profile) {
      return NextResponse.json({ error: "Create your profile first." }, { status: 409 });
    }

    if (profile.circle_id !== circleId) {
      return NextResponse.json({ error: "Join this circle before posting." }, { status: 403 });
    }

    const { data, error } = await auth.supabase
      .from("MentorshipRequests")
      .insert({
        circle_id: circleId,
        user_id: auth.user!.id,
        parent_request_id: null,
        body: requestBody
      })
      .select("*")
      .single();

    if (error) {
      return databaseErrorResponse(error);
    }

    return NextResponse.json({ request: data }, { status: 201 });
  } catch (error) {
    const status = error instanceof ValidationError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to post request." },
      { status }
    );
  }
}
