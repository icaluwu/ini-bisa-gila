import Link from "next/link";
import { Terminal, Award, Briefcase, FileText, ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Dashboard Sidebar */}
      <aside className="w-full md:w-64 border-b-2 md:border-b-0 md:border-r-2 border-foreground bg-muted p-6 flex flex-col gap-8">
        <div className="flex items-center gap-2">
          <div className="bg-primary border border-foreground p-1.5 rounded">
            <Terminal className="h-5 w-5 text-white" />
          </div>
          <span className="font-heading font-black tracking-tight text-lg">
            ICALUWU <span className="text-xs bg-accent border border-foreground px-1 py-0.5 rounded">Admin</span>
          </span>
        </div>

        <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0">
          <Link
            href="/dashboard/experience"
            className="flex items-center gap-2 px-3 py-2 font-bold text-sm border-2 border-transparent hover:border-foreground hover:bg-accent rounded transition-all whitespace-nowrap"
          >
            <Briefcase className="h-4 w-4" />
            <span>Experiences</span>
          </Link>
          <Link
            href="/dashboard/certificate"
            className="flex items-center gap-2 px-3 py-2 font-bold text-sm border-2 border-transparent hover:border-foreground hover:bg-accent rounded transition-all whitespace-nowrap"
          >
            <Award className="h-4 w-4" />
            <span>Certificates</span>
          </Link>
          <Link
            href="/dashboard/blog"
            className="flex items-center gap-2 px-3 py-2 font-bold text-sm border-2 border-transparent hover:border-foreground hover:bg-accent rounded transition-all whitespace-nowrap"
          >
            <FileText className="h-4 w-4" />
            <span>Blog Posts</span>
          </Link>
        </nav>

        <div className="mt-auto hidden md:block">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-foreground/60 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Site</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">{children}</main>
    </div>
  );
}
