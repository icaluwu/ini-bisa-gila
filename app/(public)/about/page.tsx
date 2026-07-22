import Image from "next/image";

export const metadata = {
  title: "About Me",
  description: "Learn more about Teuku Vaickal Rizki Irdian (Ical) — background, skills, and values.",
};

export default function AboutPage() {
  const skills = [
    { category: "Frontend", items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS"] },
    { category: "Backend", items: ["Node.js", "Express", "Drizzle ORM", "Prisma", "PostgreSQL", "MySQL", "Rest APIs"] },
    { category: "Tools", items: ["Git", "GitHub", "Vercel", "VS Code", "Postman", "Docker"] },
  ];

  return (
    <div className="flex flex-col gap-12 py-12 px-4 md:px-8 max-w-4xl mx-auto">
      <div data-motion="hero" className="border-b-4 border-foreground pb-4">
        <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight uppercase">
          About <span className="text-primary">Me</span>
        </h1>
      </div>

      <div data-motion="reveal" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 flex justify-center">
          <div data-motion-card className="motion-card border-4 border-foreground bg-accent p-2 rounded-xl shadow-[6px_6px_0px_0px_rgba(26,26,29,1)]">
            <Image
              src="/myprofile.png"
              alt="Teuku Vaickal Rizki Irdian"
              width={250}
              height={250}
              className="rounded-lg object-cover grayscale border-2 border-foreground"
            />
          </div>
        </div>

        <div className="md:col-span-8 flex flex-col gap-4">
          <h2 className="text-2xl font-heading font-black">Teuku Vaickal Rizki Irdian</h2>
          <p className="text-lg font-medium text-foreground/80 leading-relaxed">
            I am a Fullstack Web Developer who loves crafting premium digital solutions.
            I get excited about building interactive, type-safe, and highly performant applications.
          </p>
          <p className="text-md text-foreground/70 leading-relaxed">
            Inspired by the dedication and precision of craft, I strive to make sure every line of code I write is optimized and every user interface is visually stunning. This portfolio is built as a testament to that philosophy, pairing bright, energetic aesthetics with robust, modern technology.
          </p>
        </div>
      </div>

      {/* Skills Section */}
      <section data-motion="reveal" className="flex flex-col gap-6 pt-6">
        <h2 className="text-3xl font-heading font-black uppercase border-b-2 border-foreground pb-2">
          Skills &amp; Technologies
        </h2>
        <div data-motion="stagger" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skills.map((skillGroup) => (
            <div key={skillGroup.category} data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-4">
              <h3 className="text-xl font-heading font-black text-secondary">{skillGroup.category}</h3>
              <div className="flex flex-wrap gap-2">
                {skillGroup.items.map((skill) => (
                  <span
                    key={skill}
                    data-motion-item
                    className="bg-accent/30 border-2 border-foreground px-2.5 py-1 text-xs font-bold rounded"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section Quick Stats/Highlights */}
      <section data-motion="stagger" className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6">
        <div data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col items-center justify-center text-center gap-1">
          <span className="text-3xl font-heading font-black text-primary">1+</span>
          <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Years Coding</span>
        </div>
        <div data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col items-center justify-center text-center gap-1">
          <span className="text-3xl font-heading font-black text-secondary">10+</span>
          <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Projects</span>
        </div>
        <div data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col items-center justify-center text-center gap-1">
          <span className="text-3xl font-heading font-black text-accent">5+</span>
          <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Certifications</span>
        </div>
        <div data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col items-center justify-center text-center gap-1">
          <span className="text-3xl font-heading font-black text-foreground">100%</span>
          <span className="text-xs font-bold uppercase tracking-wider text-foreground/60">Passion</span>
        </div>
      </section>
    </div>
  );
}
