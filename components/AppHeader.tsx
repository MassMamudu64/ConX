import Link from "next/link";
import { ArrowLeft, UserRound, UsersRound } from "lucide-react";

type AppHeaderProps = {
  active?: "profile" | "circles";
  backHref?: string;
  backLabel?: string;
};

export function AppHeader({ active, backHref, backLabel = "Back" }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-leading">
          {backHref ? (
            <Link className="icon-button" href={backHref} aria-label={backLabel} title={backLabel}>
              <ArrowLeft aria-hidden="true" size={19} />
            </Link>
          ) : null}
          <Link className="brand" href="/circles" aria-label="S-Connect home">
            <span className="brand-mark" aria-hidden="true">S</span>
            <span>S-Connect</span>
          </Link>
        </div>

        <nav className="nav" aria-label="Main navigation">
          <Link className={`nav-link ${active === "circles" ? "active" : ""}`} href="/circles">
            <UsersRound aria-hidden="true" size={18} />
            <span>Circles</span>
          </Link>
          <Link className={`nav-link ${active === "profile" ? "active" : ""}`} href="/profile">
            <UserRound aria-hidden="true" size={18} />
            <span>Profile</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
