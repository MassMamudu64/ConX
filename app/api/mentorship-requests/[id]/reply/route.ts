import { NextRequest, NextResponse } from "next/server";
import { databaseErrorResponse } from "@/lib/supabase/errors";
import { requireUser } from "@/lib/supabase/server";
import { requiredText, ValidationError } from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }> | { id: string };
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireUser(request);
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const body = await request.json();
    const replyBody = requiredText(body.body, "Reply", 2000);

    const [
      { data: parent, error: parentError },
      { data: profile, error: profileError }
    ] = await Promise.all([
      auth.supabase
        .from("MentorshipRequests")
        .select("id,circle_id,parent_request_id")
        .eq("id", id)
        .maybeSingle(),
      auth.supabase.from("Users").select("circle_id").eq("id", auth.user!.id).maybeSingle()
    ]);

    const databaseError = parentError ?? profileError;
    if (databaseError) {
      return databaseErrorResponse(databaseError);
    }

    if (!parent || parent.parent_request_id) {
      return NextResponse.json({ error: "Mentorship request not found." }, { status: 404 });
    }

    if (!profile) {
      return NextResponse.json({ error: "Create your profile first." }, { status: 409 });
    }

    if (profile.circle_id !== parent.circle_id) {
      return NextResponse.json({ error: "Join this circle before replying." }, { status: 403 });
    }

    const { data, error } = await auth.supabase
      .from("MentorshipRequests")
      .insert({
        circle_id: parent.circle_id,
        user_id: auth.user!.id,
        parent_request_id: id,
        body: replyBody
      })
      .select("*")
      .single();

    if (error) {
      return databaseErrorResponse(error);
    }

    return NextResponse.json({ reply: data }, { status: 201 });
  } catch (error) {
    const status = error instanceof ValidationError ? error.status : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to post reply." },
      { status }
    );
  }
}
