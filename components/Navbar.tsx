"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Terminal, Award, Briefcase, FileText, Mail, LayoutDashboard, User } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const links = [
    { href: "/about", label: "About", icon: User },
    { href: "/experience", label: "Experience", icon: Briefcase },
    { href: "/certificate", label: "Certificates", icon: Award },
    { href: "/blog", label: "Blog", icon: FileText },
    { href: "/contact", label: "Contact", icon: Mail },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-foreground bg-background px-4 py-3 md:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-xl font-heading font-black tracking-tight hover:text-primary transition-colors">
          <Terminal className="h-6 w-6 stroke-[2.5]" />
          <span>ICALUWU<span className="text-primary">.site</span></span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 font-medium hover:text-primary transition-colors ${
                  isActive(link.href) ? "text-primary border-b-2 border-primary" : "text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          {session ? (
            <>
              <Link href="/dashboard" className="flex items-center gap-1 neo-btn-accent px-3 py-1.5 text-sm">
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
      </div>
    </header>
  );
}
