"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { href: string; label: string };

// Tab links with an active affordance (sage underline on the current tab).
// Roots (/portal, /admin) match exactly; section links match by prefix.
export default function NavLinks({ nav }: { nav: NavLink[] }) {
  const pathname = usePathname();

  return (
    <>
      {nav.map((n) => {
        const isRoot = n.href === "/portal" || n.href === "/admin";
        const active = isRoot ? pathname === n.href : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            className="nav-link meta"
            data-active={active ? "true" : undefined}
            style={{ textDecoration: "none" }}
          >
            {n.label}
          </Link>
        );
      })}
    </>
  );
}
