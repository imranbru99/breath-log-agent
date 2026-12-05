import Link from "next/link";

export const metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <p className="kicker">Office</p>
      <h1>That action stays with an admin</h1>
      <p className="lede">
        Staff can run the desk. Staff cannot edit roles and cannot delete accounts. If you need a number on your own slip,
        return to the dashboard.
      </p>
      <Link className="btn" href="/dashboard">
        Back to the slip
      </Link>
    </main>
  );
}
