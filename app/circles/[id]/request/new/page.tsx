"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { Feedback } from "@/components/Feedback";
import { apiFetch } from "@/lib/api";

export default function NewMentorshipRequestPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const circleId = params.id;
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPosting(true);

    try {
      await apiFetch("/api/mentorship-requests", {
        method: "POST",
        body: JSON.stringify({ circle_id: circleId, body })
      });
      router.push(`/circles/${circleId}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to post request.");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="app-page">
      <AppHeader
        active="circles"
        backHref={`/circles/${circleId}`}
        backLabel="Back to circle"
      />

      <main className="app-main stack">
        <header className="page-heading">
          <span className="page-kicker">Mentorship</span>
          <h1>New request</h1>
        </header>

        <section className="surface elevated">
          <form className="form" onSubmit={submit}>
            <label className="field">
              <span className="label">What guidance are you looking for?</span>
              <textarea
                className="textarea"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="I'm finishing high school and thinking about Medicine"
                maxLength={2000}
                autoFocus
                required
              />
              <span className="field-footer">{body.length} / 2000</span>
            </label>

            {error ? <Feedback kind="error">{error}</Feedback> : null}

            <div className="form-actions">
              <button className="button" type="submit" disabled={posting}>
                {posting ? (
                  <LoaderCircle className="spin" aria-hidden="true" size={18} />
                ) : (
                  <Send aria-hidden="true" size={18} />
                )}
                <span>{posting ? "Posting" : "Post request"}</span>
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
