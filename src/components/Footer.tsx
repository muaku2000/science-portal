"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  if (pathname === "/admin/login" || pathname === "/login") {
    return null;
  }

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: "var(--ink-primary)" }}>
            Vance Research Lab
          </strong>{" "}
          — Independent Open-Access Scientific Reports &amp; Analytical Services.
        </div>
        <div style={{ display: "flex", gap: "1.25rem" }}>
          <Link href="/reports">Reports Archive</Link>
          <Link href="/order">Commission &amp; Pay</Link>
          <Link href="/login">Portal Sign In</Link>
        </div>
      </div>
    </footer>
  );
}
