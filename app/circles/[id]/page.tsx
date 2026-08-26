"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  LoaderCircle,
  MessageCircle,
  MessageCircleReply,
  PenLine,
  Plus,
  Radio,
  Send,
  X
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { CircleMark } from "@/components/CircleMark";
import { Feedback } from "@/components/Feedback";
import { LoadingState } from "@/components/LoadingState";
import { apiFetch } from "@/lib/api";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { Circle, MentorshipRequestThread, UserProfile } from "@/types/mvp";

function getInitials(name?: string) {
  if (!name) return "S";

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export default function CirclePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const circleId = params.id;
  const [circle, setCircle] = useState<Circle | null>(null);
  const [joinedCircleId, setJoinedCircleId] = useState<string | null>(null);
  const [requests, setRequests] = useState<MentorshipRequestThread[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [replying, setReplying] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<"connecting" | "live" | "offline">(
    "connecting"
  );

  const isJoined = joinedCircleId === circleId;

  const loadCircle = useCallback(async () => {
    const data = await apiFetch<{
      circle: Circle;
      joinedCircleId: string | null;
      requests: MentorshipRequestThread[];
    }>(`/api/circles/${circleId}`);
    setCircle(data.circle);
    setJoinedCircleId(data.joinedCircleId);
    setRequests(data.requests);
  }, [circleId]);

  useEffect(() => {
    loadCircle()
      .catch((caught) => {
        const message = caught instanceof Error ? caught.message : "Failed to load circle.";
        if (message === "Log in first.") {
          router.replace("/login");
          return;
        }
        setError(message);
      })
      .finally(() => setLoading(false));
  }, [loadCircle, router]);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    let active = true;

    const channel = supabase
      .channel(`circle-requests-${circleId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "MentorshipRequests",
          filter: `circle_id=eq.${circleId}`
        },
        () => {
          loadCircle().catch((caught) => {
            if (!active) return;
            setError(caught instanceof Error ? caught.message : "Failed to refresh circle.");
          });
        }
      )
      .subscribe((status) => {
        if (!active) return;

        if (status === "SUBSCRIBED") {
          setRealtimeStatus("live");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setRealtimeStatus("offline");
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [circleId, loadCircle]);

  async function joinCircle() {
    setError("");
    setJoining(true);

    try {
      const data = await apiFetch<{ profile: UserProfile }>("/api/circles/join", {
        method: "POST",
        body: JSON.stringify({ circle_id: circleId })
      });
      setJoinedCircleId(data.profile.circle_id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to join circle.");
    } finally {
      setJoining(false);
    }
  }

  async function submitReply(event: FormEvent<HTMLFormElement>, requestId: string) {
    event.preventDefault();
    setError("");
    setReplying(requestId);

    try {
      await apiFetch(`/api/mentorship-requests/${requestId}/reply`, {
        method: "POST",
        body: JSON.stringify({ body: replyDrafts[requestId] ?? "" })
      });
      setReplyDrafts((drafts) => ({ ...drafts, [requestId]: "" }));
      setOpenReplyId(null);
      await loadCircle();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to post reply.");
    } finally {
      setReplying(null);
    }
  }

  if (loading) {
    return <LoadingState label="Loading circle" />;
  }

  return (
    <div className="app-page">
      <AppHeader active="circles" backHref="/circles" backLabel="Back to circles" />

      <main className="app-main stack">
        <header className="circle-heading">
          <div className="circle-title-group">
            <CircleMark name={circle?.name ?? "Circle"} size="large" />
            <div className="tight-stack">
              <span className="page-kicker">Career circle</span>
              <h1>{circle?.name ?? "Circle"}</h1>
              {isJoined ? (
                <div className="circle-statuses">
                  <span className="status-pill">
                    <Check aria-hidden="true" size={12} strokeWidth={2.5} />
                    Joined
                  </span>
                  <span className={`live-status ${realtimeStatus}`}>
                    <Radio aria-hidden="true" size={12} />
                    {realtimeStatus === "live"
                      ? "Live"
                      : realtimeStatus === "offline"
                        ? "Offline"
                        : "Connecting"}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          {isJoined ? (
            <Link className="button" href={`/circles/${circleId}/request/new`}>
              <PenLine aria-hidden="true" size={17} />
              <span>New request</span>
            </Link>
          ) : (
            <button className="button" type="button" onClick={joinCircle} disabled={joining}>
              {joining ? (
                <LoaderCircle className="spin" aria-hidden="true" size={17} />
              ) : (
                <Plus aria-hidden="true" size={17} />
              )}
              <span>{joining ? "Joining" : "Join circle"}</span>
            </button>
          )}
        </header>

        {error ? <Feedback kind="error">{error}</Feedback> : null}

        <section className="stack" aria-labelledby="requests-title">
          <div className="section-heading">
            <h2 id="requests-title">Mentorship requests</h2>
            <span className="section-count">{requests.length}</span>
          </div>

          {requests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-content">
                <span className="empty-icon" aria-hidden="true">
                  <MessageCircle size={22} />
                </span>
                <h2>No requests yet</h2>
                {isJoined ? (
                  <Link className="button small" href={`/circles/${circleId}/request/new`}>
                    <PenLine aria-hidden="true" size={16} />
                    <span>Post the first request</span>
                  </Link>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="thread-list">
              {requests.map((request) => {
                const replyOpen = openReplyId === request.id;
                const replyCount = request.replies.length;

                return (
                  <article className="thread-card" key={request.id}>
                    <div className="author-row">
                      <span className="avatar" aria-hidden="true">
                        {getInitials(request.author?.name)}
                      </span>
                      <div className="author-copy">
                        <span className="author-name">{request.author?.name ?? "Student"}</span>
                        <span className="meta">
                          {request.author?.school ?? "School"} · {request.author?.career_interest ?? "Career interest"}
                        </span>
                      </div>
                      {request.author?.open_to_mentorship ? (
                        <span className="status-pill">Open to mentorship</span>
                      ) : null}
                    </div>

                    <p className="request-copy">{request.body}</p>

                    {replyCount > 0 ? (
                      <div className="reply-section">
                        <div className="section-heading">
                          <h3>{replyCount === 1 ? "1 reply" : `${replyCount} replies`}</h3>
                        </div>
                        <div className="reply-list">
                          {request.replies.map((reply) => (
                            <div className="reply-item" key={reply.id}>
                              <div className="meta-line">
                                <strong>{reply.author?.name ?? "Student"}</strong>
                                <span>·</span>
                                <span>{reply.author?.school ?? "School"}</span>
                              </div>
                              <p className="reply-copy">{reply.body}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {isJoined ? (
                      replyOpen ? (
                        <form className="reply-form" onSubmit={(event) => submitReply(event, request.id)}>
                          <label className="field">
                            <span className="label">Your reply</span>
                            <textarea
                              className="textarea compact"
                              value={replyDrafts[request.id] ?? ""}
                              onChange={(event) =>
                                setReplyDrafts((drafts) => ({
                                  ...drafts,
                                  [request.id]: event.target.value
                                }))
                              }
                              placeholder="Write a helpful reply"
                              maxLength={2000}
                              autoFocus
                              required
                            />
                          </label>
                          <div className="form-actions">
                            <button
                              className="button secondary small"
                              type="button"
                              onClick={() => setOpenReplyId(null)}
                            >
                              <X aria-hidden="true" size={16} />
                              <span>Cancel</span>
                            </button>
                            <button
                              className="button small"
                              type="submit"
                              disabled={replying === request.id}
                            >
                              {replying === request.id ? (
                                <LoaderCircle className="spin" aria-hidden="true" size={16} />
                              ) : (
                                <Send aria-hidden="true" size={16} />
                              )}
                              <span>{replying === request.id ? "Sending" : "Send reply"}</span>
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="reply-actions">
                          <span className="meta">
                            {replyCount === 0 ? "No replies yet" : null}
                          </span>
                          <button
                            className="button ghost small"
                            type="button"
                            onClick={() => setOpenReplyId(request.id)}
                          >
                            <MessageCircleReply aria-hidden="true" size={16} />
                            <span>Reply</span>
                          </button>
                        </div>
                      )
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
