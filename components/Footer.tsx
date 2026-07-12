import Link from "next/link";
import { GitBranch, Briefcase, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full border-t-2 border-foreground bg-muted py-8 px-4 md:px-8 mt-auto">
      <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-1">
          <p className="text-lg font-heading font-black tracking-tight">
            ICALUWU<span className="text-primary">.site</span>
          </p>
          <p className="text-sm text-foreground/75 text-center md:text-left">
            Built with Next.js, Neon Postgres, and Tailwind v4. Inspired by Marin Kitagawa.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com/icaluwu"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 border-2 border-foreground bg-background hover:bg-accent rounded-md transition-colors"
            title="GitHub"
          >
            <GitBranch className="h-5 w-5" />
          </a>
          <a
            href="https://linkedin.com/in/icaluwu"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 border-2 border-foreground bg-background hover:bg-accent rounded-md transition-colors"
            title="LinkedIn"
          >
            <Briefcase className="h-5 w-5" />
          </a>
          <a
            href="mailto:ical@icaluwu.site"
            className="p-2 border-2 border-foreground bg-background hover:bg-accent rounded-md transition-colors"
            title="Email"
          >
            <Mail className="h-5 w-5" />
          </a>
        </div>

        <p className="text-sm text-foreground/70">
          &copy; {new Date().getFullYear()} Teuku Vaickal Rizki Irdian. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
