"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, LoaderCircle, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { CircleMark } from "@/components/CircleMark";
import { Feedback } from "@/components/Feedback";
import { LoadingState } from "@/components/LoadingState";
import { apiFetch } from "@/lib/api";
import type { Circle, UserProfile } from "@/types/mvp";

export default function CirclesPage() {
  const router = useRouter();
  const [circles, setCircles] = useState<Circle[]>([]);
  const [joinedCircleId, setJoinedCircleId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<string | null>(null);

  async function loadCircles() {
    const data = await apiFetch<{ circles: Circle[]; joinedCircleId: string | null }>(
      "/api/circles"
    );
    setCircles(data.circles);
    setJoinedCircleId(data.joinedCircleId);
  }

  useEffect(() => {
    loadCircles()
      .catch((caught) => {
        const message = caught instanceof Error ? caught.message : "Failed to load circles.";
        if (message === "Log in first.") {
          router.replace("/login");
          return;
        }
        setError(message);
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function joinCircle(circleId: string) {
    setError("");
    setJoining(circleId);

    try {
      const data = await apiFetch<{ profile: UserProfile }>("/api/circles/join", {
        method: "POST",
        body: JSON.stringify({ circle_id: circleId })
      });
      setJoinedCircleId(data.profile.circle_id);
      router.push(`/circles/${circleId}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to join circle.");
    } finally {
      setJoining(null);
    }
  }

  if (loading) {
    return <LoadingState label="Loading circles" />;
  }

  return (
    <div className="app-page">
      <AppHeader active="circles" />

      <main className="app-main stack">
        <header className="page-heading page-heading-row">
          <div className="tight-stack">
            <span className="page-kicker">Community</span>
            <h1>Career circles</h1>
          </div>
          <span className="section-count">
            {circles.length} {circles.length === 1 ? "circle" : "circles"}
          </span>
        </header>

        {error ? <Feedback kind="error">{error}</Feedback> : null}

        <section className="circle-list" aria-label="Career circles">
          {circles.map((circle) => {
            const joined = joinedCircleId === circle.id;
            const isJoining = joining === circle.id;

            return (
              <article className="circle-card" key={circle.id}>
                <div className="circle-main">
                  <CircleMark name={circle.name} />
                  <div className="tight-stack">
                    <h2>{circle.name}</h2>
                    {joined ? (
                      <span className="status-pill">
                        <Check aria-hidden="true" size={12} strokeWidth={2.5} />
                        Joined
                      </span>
                    ) : (
                      <span className="meta">Career circle</span>
                    )}
                  </div>
                </div>

                {joined ? (
                  <Link className="button small" href={`/circles/${circle.id}`}>
                    <span>Open</span>
                    <ArrowUpRight aria-hidden="true" size={16} />
                  </Link>
                ) : (
                  <button
                    className="button secondary small"
                    type="button"
                    onClick={() => joinCircle(circle.id)}
                    disabled={Boolean(joining)}
                  >
                    {isJoining ? (
                      <LoaderCircle className="spin" aria-hidden="true" size={16} />
                    ) : (
                      <Plus aria-hidden="true" size={16} />
                    )}
                    <span>{isJoining ? "Joining" : "Join"}</span>
                  </button>
                )}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
