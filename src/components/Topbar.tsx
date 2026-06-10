import SignOutButton from "@/components/SignOutButton";
import NavLinks from "@/components/NavLinks";

type NavLink = { href: string; label: string };

// Shared top bar: crosshair brandmark + wordmark on the left, optional nav and
// the signed-in identity + sign out on the right.
export default function Topbar({
  context,
  nav = [],
  email,
}: {
  context: string;
  nav?: NavLink[];
  email?: string | null;
}) {
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <span className="brandmark" aria-hidden="true" />
        <span className="wordmark">Bedrock Commerce</span>
        <span className="mono" style={{ marginLeft: "0.6rem" }}>· {context}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <NavLinks nav={nav} />
        {email && <span className="meta" style={{ color: "var(--tertiary)" }}>{email}</span>}
        <SignOutButton />
      </div>
    </header>
  );
}
