"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Terminal,
  Award,
  Briefcase,
  FileText,
  Mail,
  LayoutDashboard,
  User,
  Menu,
  X,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { animate } from "animejs/animation";
import { stagger } from "animejs/utils";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const links = [
    { href: "/about", label: "About", icon: User },
    { href: "/experience", label: "Experience", icon: Briefcase },
    { href: "/certificate", label: "Certificates", icon: Award },
    { href: "/blog", label: "Blog", icon: FileText },
    { href: "/contact", label: "Contact", icon: Mail },
  ];

  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  useEffect(() => {
    if (!menuOpen || !mobileMenuRef.current) return;

    const menu = mobileMenuRef.current;
    const items = menu.querySelectorAll<HTMLElement>("[data-mobile-menu-item]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panelAnimation = reduceMotion
      ? null
      : animate(menu, {
          opacity: [0, 1],
          y: [-12, 0],
          duration: 320,
          ease: "out(4)",
        });
    const itemAnimation = reduceMotion
      ? null
      : animate(items, {
          opacity: [0, 1],
          x: [-10, 0],
          delay: stagger(45),
          duration: 320,
          ease: "out(3)",
        });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      panelAnimation?.revert();
      itemAnimation?.revert();
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full border-b-2 border-foreground bg-background/95 px-4 py-3 backdrop-blur-sm md:px-8"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 text-lg font-heading font-black tracking-tight transition-colors hover:text-primary sm:text-xl"
        >
          <Terminal className="h-6 w-6 shrink-0 stroke-[2.5]" />
          <span className="truncate">
            ICALUWU<span className="text-primary">.site</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 border-b-2 font-medium transition-colors hover:text-primary ${
                  isActive(link.href)
                    ? "border-primary text-primary"
                    : "border-transparent text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {session ? (
            <>
              <Link
                href="/dashboard"
                className="neo-btn-accent flex items-center gap-1 px-3 py-1.5 text-sm"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="neo-btn-primary px-3 py-1.5 text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/contact" className="neo-btn-primary px-4 py-2 text-sm font-bold">
              Hire Me
            </Link>
          )}
        </div>

        <button
          type="button"
          className="neo-btn-accent grid h-10 w-10 shrink-0 place-items-center lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-navigation"
          className="absolute left-0 right-0 top-full border-b-2 border-foreground bg-background px-4 pb-4 pt-3 shadow-[0_6px_0_0_var(--foreground)] lg:hidden"
        >
          <nav className="mx-auto grid max-w-6xl grid-cols-2 gap-2" aria-label="Mobile navigation">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-mobile-menu-item
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 rounded-md border-2 px-3 py-2.5 text-sm font-bold ${
                    isActive(link.href)
                      ? "border-foreground bg-primary text-white"
                      : "border-foreground bg-muted hover:bg-accent"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  data-mobile-menu-item
                  onClick={() => setMenuOpen(false)}
                  className="neo-btn-accent col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 text-sm"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  data-mobile-menu-item
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="neo-btn-primary col-span-2 px-3 py-2.5 text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/contact"
                data-mobile-menu-item
                onClick={() => setMenuOpen(false)}
                className="neo-btn-primary col-span-2 px-3 py-2.5 text-center text-sm"
              >
                Hire Me
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
