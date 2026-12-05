import Link from "next/link";
import { bandLabel } from "@/lib/bands";

export function Logo() {
  return (
    <Link href="/" className="brand-lock">
      <span className="mark" aria-hidden="true" />
      Peak Slip
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  saved,
  error,
  processed,
  completed,
  failed,
}: {
  saved?: string;
  error?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  if (error === "confirm") return <p className="note-bad" role="alert">Tick the confirm box before removing a row.</p>;
  if (error === "self") return <p className="note-bad" role="alert">You cannot delete the account you are signed in with.</p>;
  if (error === "last-admin") return <p className="note-bad" role="alert">Keep at least one admin account.</p>;
  if (error === "description") return <p className="note-bad" role="alert">Write a longer role description.</p>;
  if (error === "admin-lock") {
    return <p className="note-bad" role="alert">The admin role keeps delete-account and edit-role permissions.</p>;
  }
  if (error === "email") return <p className="note-bad" role="alert">Enter a valid support email.</p>;
  if (error === "person") return <p className="note-bad" role="alert">Choose an active person, or a number that still exists.</p>;
  if (error === "fields") return <p className="note-bad" role="alert">Check the required fields.</p>;
  if (saved === "queued") return <p className="note-ok" role="status">That PEAK_BAND job is already waiting.</p>;
  if (saved && processed) {
    return (
      <p className="note-ok" role="status">
        Processed {processed}. Completed {completed || "0"}. Failed {failed || "0"}.
      </p>
    );
  }
  if (saved) return <p className="note-ok" role="status">Saved.</p>;
  return null;
}

export function BandPill({ band }: { band: string }) {
  return <span className={`band band-${band}`}>{bandLabel(band)}</span>;
}

export function PercentMeter({ percent }: { percent: number }) {
  const width = Math.max(0, Math.min(percent, 100));
  return (
    <div className="meter" aria-hidden="true">
      <span style={{ width: `${width}%` }} />
    </div>
  );
}

export function CareCall({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <aside className="care-call" role="note">
      <p className="kicker">Under 50 percent</p>
      <h2>Seek care</h2>
      <p>This peak-flow number is under 50 percent of the personal best on the profile.</p>
      <p className="muted">Peak Slip does not recommend an inhaler dose and does not diagnose asthma.</p>
    </aside>
  );
}
