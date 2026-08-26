import { AlertCircle, CheckCircle2 } from "lucide-react";

type FeedbackProps = {
  kind: "error" | "success";
  children: React.ReactNode;
};

export function Feedback({ kind, children }: FeedbackProps) {
  const Icon = kind === "error" ? AlertCircle : CheckCircle2;

  return (
    <div className={`feedback ${kind}`} role={kind === "error" ? "alert" : "status"}>
      <Icon aria-hidden="true" size={18} />
      <span>{children}</span>
    </div>
  );
}
