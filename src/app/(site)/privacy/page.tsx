import { PageIntro } from "@/components/bits";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0" }}>
      <PageIntro
        kicker="Privacy"
        title="What stays on this install"
        lede="Peak Slip keeps account details and the numbers you type in a SQLite file on this install."
      />
      <p>
        An account stores a name, email, password hash, optional phone and address, a role, and a profile with the
        personal best you set. A reading stores the peak-flow number, the percent, the band, the session, a note, and
        the time. Notices, audit rows, contact messages, and jobs are stored beside those records.
      </p>
      <p>
        Passwords are hashed with bcrypt. The session cookie is httpOnly and signed with jose. Peak Slip does not sell
        the slip and does not send the number to a meter company. CSV export is a download you start while signed in.
      </p>
      <p>
        To ask for a copy or a deletion of a demo account, write to <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>.
        Admins can delete an account from the office. Staff cannot.
      </p>
    </div>
  );
}
