import { getDb } from "@/db";
import { experiences } from "@/db/schema";
import { desc } from "drizzle-orm";
import { Calendar, Briefcase } from "lucide-react";

export const revalidate = 60;

export const metadata = {
  title: "Experiences",
  description: "Work history, organizational roles, and projects done by Ical.",
};

export default async function ExperiencePage() {
  const db = getDb();
  const allExperiences = await db.select().from(experiences).orderBy(desc(experiences.startDate));

  return (
    <div className="flex flex-col gap-12 py-12 px-4 md:px-8 max-w-4xl mx-auto">
      <div data-motion="hero" className="border-b-4 border-foreground pb-4">
        <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight uppercase">
          Work <span className="text-primary">Experience</span>
        </h1>
      </div>

      {allExperiences.length === 0 ? (
        <div className="neo-card p-12 text-center flex flex-col items-center justify-center gap-3">
          <Briefcase className="h-12 w-12 text-foreground/50" />
          <h2 className="text-2xl font-heading font-black">No experiences added yet.</h2>
          <p className="text-foreground/75">Check back later or visit the dashboard to add some!</p>
        </div>
      ) : (
        <div data-motion="stagger" data-motion-alternate className="relative pl-6 md:pl-8 ml-4 flex flex-col gap-12">
          <div data-motion="timeline" aria-hidden="true" className="absolute inset-y-0 left-0 w-1 origin-top bg-foreground" />
          {allExperiences.map((exp) => (
            <div key={exp.id} data-motion-item className="relative md:odd:pr-8 md:even:pl-8">
              {/* Timeline marker */}
              <div data-motion="marker" className="absolute -left-[38px] md:-left-[46px] top-1.5 bg-accent border-4 border-foreground w-6 h-6 rounded-full shadow-[2px_2px_0px_0px_rgba(26,26,29,1)]" />

              <div data-motion-card className="motion-card neo-card p-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-foreground/30 pb-2">
                  <div className="flex flex-col">
                    <h3 className="text-2xl font-heading font-black text-primary">{exp.role}</h3>
                    <h4 className="text-lg font-bold text-foreground/80">{exp.company}</h4>
                  </div>
                  <div className="flex items-center gap-1.5 bg-accent/20 border-2 border-foreground px-3 py-1 text-xs font-bold rounded">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} -{" "}
                      {exp.isCurrent ? "Present" : exp.endDate ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""}
                    </span>
                  </div>
                </div>

                {exp.description && (
                  <p className="text-md text-foreground/80 leading-relaxed whitespace-pre-line">
                    {exp.description}
                  </p>
                )}

                {exp.techStack && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-foreground/10">
                    {exp.techStack.split(",").map((tech) => (
                      <span
                        key={tech.trim()}
                        className="bg-secondary/15 border-2 border-foreground px-2 py-0.5 text-xs font-bold rounded"
                      >
                        {tech.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
