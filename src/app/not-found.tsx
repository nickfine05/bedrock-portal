import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell" style={{ maxWidth: 520, paddingTop: "9vh" }}>
      <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>404</p>
      <h1 style={{ marginTop: 0 }}>No record.</h1>
      <p style={{ color: "var(--body)" }}>This page isn't on the book, or isn't yours to see.</p>
      <hr className="hairline" style={{ margin: "2rem 0 1.25rem" }} />
      <Link href="/" className="cta">
        <span className="meta">Return</span>
        <span className="cta-arrow" />
      </Link>
    </main>
  );
}
