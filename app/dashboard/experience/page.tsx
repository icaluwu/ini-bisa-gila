import { db } from "@/db";
import { experiences } from "@/db/schema";
import { desc } from "drizzle-orm";
import ExperienceForm from "./ExperienceForm";
import DeleteButton from "./DeleteButton";
import { Calendar, Award, Briefcase, Plus } from "lucide-react";

export const revalidate = 0; // Disable cache for admin pages

export default async function ExperienceDashboard() {
  const list = await db.select().from(experiences).orderBy(desc(experiences.startDate));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between border-b-2 border-foreground pb-4">
        <div>
          <h1 className="text-3xl font-heading font-black uppercase">Experience Manager</h1>
          <p className="text-sm text-foreground/60">Manage your employment history, projects, and roles.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-5">
          <div className="neo-card p-6 bg-muted">
            <h2 className="text-xl font-heading font-black mb-4">Add / Edit Experience</h2>
            <ExperienceForm />
          </div>
        </div>

        {/* List Column */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <h2 className="text-xl font-heading font-black">Current Experiences</h2>
          {list.length === 0 ? (
            <div className="neo-card p-8 text-center text-foreground/60 font-bold">
              No experiences found. Add one on the left!
            </div>
          ) : (
            list.map((exp) => (
              <div key={exp.id} className="neo-card p-5 bg-background flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4 border-b border-foreground/15 pb-2">
                  <div>
                    <h3 className="text-lg font-heading font-black text-primary leading-tight">{exp.role}</h3>
                    <h4 className="font-bold text-sm text-foreground/80">{exp.company}</h4>
                  </div>
                  <div className="text-xs font-bold bg-accent/20 border-2 border-foreground px-2 py-0.5 rounded shrink-0">
                    {new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} -{" "}
                    {exp.isCurrent ? "Present" : exp.endDate ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""}
                  </div>
                </div>

                {exp.description && (
                  <p className="text-sm text-foreground/80 line-clamp-3 whitespace-pre-line">
                    {exp.description}
                  </p>
                )}

                {exp.techStack && (
                  <div className="flex flex-wrap gap-1.5">
                    {exp.techStack.split(",").map((tech) => (
                      <span key={tech.trim()} className="bg-secondary/10 border border-foreground text-xs px-1.5 py-0.5 rounded font-bold">
                        {tech.trim()}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-foreground/5">
                  <ExperienceForm editMode={true} initialData={JSON.parse(JSON.stringify(exp))} />
                  <DeleteButton id={exp.id} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
