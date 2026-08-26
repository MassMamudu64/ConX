"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, Mail, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { Feedback } from "@/components/Feedback";
import { LoadingState } from "@/components/LoadingState";
import { apiFetch } from "@/lib/api";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { UserProfile } from "@/types/mvp";

export default function ProfilePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [careerInterest, setCareerInterest] = useState("");
  const [openToMentorship, setOpenToMentorship] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const supabase = getBrowserSupabase();
        const {
          data: { session }
        } = await supabase.auth.getSession();

        if (!session) {
          router.replace("/login");
          return;
        }

        const data = await apiFetch<{ profile: UserProfile | null; email: string }>("/api/users");
        setEmail(data.email ?? "");

        if (data.profile) {
          setName(data.profile.name);
          setSchool(data.profile.school);
          setCareerInterest(data.profile.career_interest);
          setOpenToMentorship(data.profile.open_to_mentorship);
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);

    try {
      await apiFetch<{ profile: UserProfile }>("/api/users", {
        method: "POST",
        body: JSON.stringify({
          name,
          school,
          career_interest: careerInterest,
          open_to_mentorship: openToMentorship
        })
      });
      setNotice("Profile saved.");
      router.push("/circles");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState label="Loading profile" />;
  }

  return (
    <div className="app-page">
      <AppHeader active="profile" />

      <main className="app-main stack">
        <header className="page-heading">
          <span className="page-kicker">Account</span>
          <h1>Your profile</h1>
          {email ? (
            <p className="meta meta-line">
              <Mail aria-hidden="true" size={14} />
              <span>{email}</span>
            </p>
          ) : null}
        </header>

        <section className="surface elevated">
          <form className="form" onSubmit={submit}>
            <div className="form-grid two-column">
              <label className="field">
                <span className="label">Name</span>
                <input
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </label>

              <label className="field">
                <span className="label">School</span>
                <input
                  className="input"
                  value={school}
                  onChange={(event) => setSchool(event.target.value)}
                  maxLength={140}
                  required
                />
              </label>
            </div>

            <label className="field">
              <span className="label">Career interest</span>
              <input
                className="input"
                value={careerInterest}
                onChange={(event) => setCareerInterest(event.target.value)}
                maxLength={80}
                required
              />
            </label>

            <label className="toggle-row">
              <span className="toggle-copy">
                <span className="label">Open to mentorship</span>
                <span className="meta">Shown on your circle profile</span>
              </span>
              <input
                className="switch-input"
                type="checkbox"
                checked={openToMentorship}
                onChange={(event) => setOpenToMentorship(event.target.checked)}
              />
            </label>

            {error ? <Feedback kind="error">{error}</Feedback> : null}
            {notice ? <Feedback kind="success">{notice}</Feedback> : null}

            <div className="form-actions">
              <button className="button" type="submit" disabled={saving}>
                {saving ? (
                  <LoaderCircle className="spin" aria-hidden="true" size={18} />
                ) : (
                  <Save aria-hidden="true" size={18} />
                )}
                <span>{saving ? "Saving" : "Save profile"}</span>
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
