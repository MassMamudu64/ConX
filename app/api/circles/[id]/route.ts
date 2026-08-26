import { NextRequest, NextResponse } from "next/server";
import { databaseErrorResponse } from "@/lib/supabase/errors";
import { requireUser } from "@/lib/supabase/server";
import type { MentorshipRequest, MentorshipRequestThread, PublicProfile } from "@/types/mvp";

type RouteContext = {
  params: Promise<{ id: string }> | { id: string };
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireUser(request);
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;

    const [
      { data: circle, error: circleError },
      { data: profile, error: profileError },
      { data: rows, error: requestsError }
    ] = await Promise.all([
      auth.supabase.from("Circles").select("*").eq("id", id).maybeSingle(),
      auth.supabase.from("Users").select("circle_id").eq("id", auth.user!.id).maybeSingle(),
      auth.supabase
        .from("MentorshipRequests")
        .select("*")
        .eq("circle_id", id)
        .order("created_at", { ascending: true })
    ]);

    const databaseError = circleError ?? profileError ?? requestsError;
    if (databaseError) {
      return databaseErrorResponse(databaseError);
    }

    if (!circle) {
      return NextResponse.json({ error: "Circle not found." }, { status: 404 });
    }

    const requests = (rows ?? []) as MentorshipRequest[];
    const authorIds = Array.from(new Set(requests.map((row) => row.user_id)));
    const { data: authors, error: authorsError } = authorIds.length
      ? await auth.supabase
          .from("Users")
          .select("id,name,school,career_interest,open_to_mentorship")
          .in("id", authorIds)
      : { data: [], error: null };

    if (authorsError) {
      return databaseErrorResponse(authorsError);
    }

    const authorById = new Map(
      ((authors ?? []) as PublicProfile[]).map((author) => [author.id, author])
    );
    const repliesByParent = new Map<string, Array<MentorshipRequest & { author: PublicProfile | null }>>();

    for (const row of requests) {
      if (!row.parent_request_id) continue;

      const reply = { ...row, author: authorById.get(row.user_id) ?? null };
      const existing = repliesByParent.get(row.parent_request_id) ?? [];
      existing.push(reply);
      repliesByParent.set(row.parent_request_id, existing);
    }

    const threads: MentorshipRequestThread[] = requests
      .filter((row) => !row.parent_request_id)
      .map((row) => ({
        ...row,
        author: authorById.get(row.user_id) ?? null,
        replies: repliesByParent.get(row.id) ?? []
      }))
      .reverse();

    return NextResponse.json({
      circle,
      joinedCircleId: profile?.circle_id ?? null,
      requests: threads
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load circle." },
      { status: 500 }
    );
  }
}
