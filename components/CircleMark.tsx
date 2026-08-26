import { BriefcaseBusiness, Compass, HeartPulse, Scale, Wrench } from "lucide-react";

type CircleMarkProps = {
  name: string;
  size?: "small" | "large";
};

const circleIcons = {
  Engineering: Wrench,
  Medicine: HeartPulse,
  Business: BriefcaseBusiness,
  Law: Scale
};

export function CircleMark({ name, size = "small" }: CircleMarkProps) {
  const Icon = circleIcons[name as keyof typeof circleIcons] ?? Compass;
  const color = name.toLowerCase().replace(/[^a-z]/g, "");

  return (
    <span className={`circle-mark ${color} ${size}`} aria-hidden="true">
      <Icon size={size === "large" ? 26 : 21} strokeWidth={1.9} />
    </span>
  );
}
