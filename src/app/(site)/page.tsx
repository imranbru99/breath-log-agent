import Link from "next/link";
import { Disclaimer } from "@/components/disclaimer";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const [quotes, posts] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 2,
      select: { slug: true, title: true, excerpt: true },
    }),
  ]);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">Air blue log</p>
          <h1>A peak-flow number, beside the best you set.</h1>
          <p className="lede">
            Peak Slip keeps the number you type from a peak-flow meter and the personal best you chose. The percent is
            that number divided by the best. If today&apos;s number is under 50 percent, the page says seek care.
          </p>
          <p>
            <Link className="btn" href="/register">
              Open a slip
            </Link>{" "}
            <Link className="btn btn-ghost" href="/how-it-works">
              See the rule
            </Link>
          </p>
        </div>
        <div className="sample-stack">
          <article className="slip">
            <p className="kicker">Example</p>
            <strong>190</strong>
            <p>Personal best 480 · 40 percent</p>
            <p>
              <strong>Seek care</strong>
            </p>
            <p className="muted">40 is under 50. The sentence is the whole instruction.</p>
          </article>
          <article className="slip">
            <p className="kicker">What stays out</p>
            <p>No inhaler dose. No asthma diagnosis. You already have a clinician if you need one.</p>
          </article>
        </div>
      </section>

      <section className="grid-3" style={{ margin: "2rem 0" }}>
        <article className="card">
          <h2>Steady</h2>
          <p>80 percent or more of the personal best on the profile. The number is still only a number you typed.</p>
        </article>
        <article className="card">
          <h2>Slip</h2>
          <p>From 50 percent through 79 percent. Worth keeping on the slip. Peak Slip does not tell you what to do next.</p>
        </article>
        <article className="card">
          <h2>Care</h2>
          <p>Under 50 percent. Today&apos;s page says seek care. That is a prompt to use care you already have, not a plan written here.</p>
        </article>
      </section>

      {quotes.length ? (
        <section style={{ margin: "2rem 0" }}>
          <h2>From people who log a number</h2>
          <div className="grid-3">
            {quotes.map((quote) => (
              <blockquote className="card" key={quote.id}>
                <p className="quote">{quote.quote}</p>
                <p>
                  {quote.name}
                  <span className="muted"> · {quote.role}</span>
                </p>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      {posts.length ? (
        <section style={{ margin: "2rem 0" }}>
          <h2>Journal</h2>
          <div className="grid-2">
            {posts.map((post) => (
              <article className="card" key={post.slug}>
                <h3>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <Disclaimer />
    </div>
  );
}
