import { LoaderCircle } from "lucide-react";

export function LoadingState({ label }: { label: string }) {
  return (
    <main className="loading-state" aria-live="polite">
      <LoaderCircle className="spin" aria-hidden="true" size={24} />
      <span>{label}</span>
    </main>
  );
}
