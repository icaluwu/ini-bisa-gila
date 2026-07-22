import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Code, Cpu, Award, ExternalLink } from "lucide-react";
import { getDb } from "@/db";
import { experiences, certificates, blogPosts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const revalidate = 60; // ISR validation interval

export default async function Home() {
  const db = getDb();
  // Fetch latest items for homepage preview
  const latestExperiences = await db.select().from(experiences).orderBy(desc(experiences.startDate)).limit(2);
  const latestCertificates = await db.select().from(certificates).orderBy(desc(certificates.issueDate)).limit(3);
  const latestPosts = await db.select().from(blogPosts).where(eq(blogPosts.published, true)).orderBy(desc(blogPosts.publishedAt)).limit(2);

  return (
    <div className="flex flex-col gap-16 py-12 px-4 md:px-8 max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="relative isolate grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-8">
        <div className="neo-doodle neo-doodle-circle" data-motion-shape aria-hidden="true" />
        <div className="neo-doodle neo-doodle-square" data-motion-shape aria-hidden="true" />
        <div className="neo-doodle neo-doodle-plus" data-motion-shape aria-hidden="true">+</div>
        <div className="md:col-span-7 flex flex-col gap-6">
          <div data-motion="hero" className="inline-flex self-start bg-accent border-2 border-foreground px-3 py-1 font-bold text-xs uppercase tracking-wider rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            🚀 Open to Work
          </div>
          <h1 data-motion="hero" className="text-4xl md:text-6xl font-heading font-black tracking-tight leading-none">
            HEY, I&apos;M <span className="text-primary underline decoration-wavy decoration-foreground underline-offset-4">ICAL</span>!
          </h1>
          <p data-motion="hero" className="text-xl font-medium leading-relaxed max-w-xl text-foreground/80">
            A passionate Fullstack Developer who loves building high-performance web applications. I turn complex logic into clean, user-friendly digital experiences.
          </p>
          <div data-motion="hero" className="flex flex-wrap gap-4 pt-2">
            <Link href="/contact" className="neo-btn-primary px-6 py-3 font-bold text-base flex items-center gap-2">
              <span>Hire Me</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/experience" className="neo-btn-secondary px-6 py-3 font-bold text-base">
              View Work
            </Link>
          </div>
        </div>

        {/* Profile Image Section */}
        <div data-motion="hero" className="md:col-span-5 flex justify-center">
          <div data-motion-card className="motion-card relative border-4 border-foreground bg-accent p-2 rounded-xl shadow-[8px_8px_0px_0px_rgba(26,26,29,1)] transition-shadow hover:shadow-[12px_12px_0px_0px_rgba(26,26,29,1)]">
            <Image
              src="/myprofile.png"
              alt="Teuku Vaickal Rizki Irdian"
              width={400}
              height={400}
              className="rounded-lg object-cover grayscale contrast-125 border-2 border-foreground"
              priority
            />
          </div>
        </div>
      </section>

      {/* Quick Bio Section */}
      <section data-motion="stagger" className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        <div data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-3">
          <div className="bg-primary/20 border-2 border-foreground p-2 self-start rounded-md">
            <Code className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-heading font-black">Modern Stack</h3>
          <p className="text-sm text-foreground/80">
            TypeScript, Next.js, React, Tailwind v4, Node.js, and serverless databases like Neon.
          </p>
        </div>

        <div data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-3">
          <div className="bg-secondary/20 border-2 border-foreground p-2 self-start rounded-md">
            <Cpu className="h-6 w-6 text-secondary" />
          </div>
          <h3 className="text-xl font-heading font-black">Clean Architecture</h3>
          <p className="text-sm text-foreground/80">
            Type-safe APIs, Drizzle ORM schemas, and robust architectures built for long-term scalability.
          </p>
        </div>

        <div data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-3">
          <div className="bg-accent/20 border-2 border-foreground p-2 self-start rounded-md">
            <Award className="h-6 w-6 text-foreground" />
          </div>
          <h3 className="text-xl font-heading font-black">Certified Quality</h3>
          <p className="text-sm text-foreground/80">
            Accredited qualifications from BNSP, Dicoding, and other reputable institutions.
          </p>
        </div>
      </section>

      {/* Experience Preview */}
      {latestExperiences.length > 0 && (
        <section data-motion="reveal" className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b-2 border-foreground pb-2">
            <h2 className="text-2xl md:text-3xl font-heading font-black uppercase">Recent Experience</h2>
            <Link href="/experience" className="text-secondary font-bold hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div data-motion="stagger" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {latestExperiences.map((exp) => (
              <div key={exp.id} data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-3">
                <span className="text-xs font-bold text-foreground/60">
                  {new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} -{" "}
                  {exp.isCurrent ? "Present" : exp.endDate ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""}
                </span>
                <h3 className="text-xl font-heading font-black text-primary">{exp.role}</h3>
                <h4 className="text-md font-bold text-foreground/80">{exp.company}</h4>
                <p className="text-sm text-foreground/70 line-clamp-3">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certificates Preview */}
      {latestCertificates.length > 0 && (
        <section data-motion="reveal" className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b-2 border-foreground pb-2">
            <h2 className="text-2xl md:text-3xl font-heading font-black uppercase">Latest Certificates</h2>
            <Link href="/certificate" className="text-secondary font-bold hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div data-motion="stagger" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestCertificates.map((cert) => (
              <div key={cert.id} data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-3">
                <h3 className="text-lg font-heading font-black line-clamp-1">{cert.title}</h3>
                <p className="text-xs font-bold text-foreground/60">{cert.issuer}</p>
                {cert.imageUrl && (
                  <div className="relative border-2 border-foreground rounded overflow-hidden aspect-video">
                    <Image src={cert.imageUrl} alt={cert.title} fill className="object-cover" />
                  </div>
                )}
                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto neo-btn-accent text-xs px-3 py-1.5 flex items-center justify-center gap-1"
                  >
                    <span>Verify</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Blog Preview */}
      {latestPosts.length > 0 && (
        <section data-motion="reveal" className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b-2 border-foreground pb-2">
            <h2 className="text-2xl md:text-3xl font-heading font-black uppercase">Recent Articles</h2>
            <Link href="/blog" className="text-secondary font-bold hover:underline flex items-center gap-1">
              <span>Read More</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div data-motion="stagger" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {latestPosts.map((post) => (
              <div key={post.id} data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-4">
                {post.coverImageUrl && (
                  <div className="relative border-2 border-foreground rounded aspect-video overflow-hidden">
                    <Image src={post.coverImageUrl} alt={post.title} fill className="object-cover" />
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold text-foreground/50">
                    {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}
                  </span>
                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="text-xl font-heading font-black hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>
                  <p className="text-sm text-foreground/80 line-clamp-3">{post.excerpt}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
