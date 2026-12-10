"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  if (pathname === "/admin/login" || pathname === "/login") {
    return null;
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-link" id="nav-brand-link">
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-name">Vance Research Lab</span>
          <span className="brand-tag">Open Reports</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link
            href="/"
            id="nav-home"
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
          >
            Overview
          </Link>
          <Link
            href="/reports"
            id="nav-reports"
            className={`nav-link ${
              pathname.startsWith("/reports") ? "active" : ""
            }`}
          >
            Reports
          </Link>
          <Link
            href="/order"
            id="nav-order"
            className={`nav-link ${
              pathname.startsWith("/order") ? "active" : ""
            }`}
          >
            Order &amp; Pay
          </Link>
          <Link href="/admin" id="nav-admin" className="nav-admin-link">
            <Lock size={13} />
            <span>Admin</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
