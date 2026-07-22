import Image from "next/image";
import { getDb } from "@/db";
import { certificates } from "@/db/schema";
import { desc, asc } from "drizzle-orm";
import { Award, ExternalLink, Calendar } from "lucide-react";

export const revalidate = 60;

export const metadata = {
  title: "Certificates",
  description: "Certifications and credentials earned by Teuku Vaickal Rizki Irdian (Ical).",
};

export default async function CertificatePage() {
  const db = getDb();
  const allCertificates = await db.select().from(certificates).orderBy(asc(certificates.order), desc(certificates.issueDate));

  return (
    <div className="flex flex-col gap-12 py-12 px-4 md:px-8 max-w-5xl mx-auto">
      <div data-motion="hero" className="border-b-4 border-foreground pb-4">
        <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight uppercase">
          My <span className="text-primary">Certificates</span>
        </h1>
      </div>

      {allCertificates.length === 0 ? (
        <div className="neo-card p-12 text-center flex flex-col items-center justify-center gap-3">
          <Award className="h-12 w-12 text-foreground/50" />
          <h2 className="text-2xl font-heading font-black">No certificates added yet.</h2>
          <p className="text-foreground/75">Certificates from BNSP, Dicoding, etc. will show up here.</p>
        </div>
      ) : (
        <div data-motion="stagger" className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {allCertificates.map((cert) => (
            <div key={cert.id} data-motion-item data-motion-card className="motion-card neo-card p-6 flex flex-col gap-4">
              {cert.imageUrl ? (
                <div className="relative border-2 border-foreground rounded-lg overflow-hidden aspect-video shadow-[2px_2px_0px_0px_rgba(26,26,29,1)]">
                  <Image
                    src={cert.imageUrl}
                    alt={cert.title}
                    fill
                    className="object-cover transition-transform hover:scale-105"
                  />
                </div>
              ) : (
                <div className="bg-muted border-2 border-dashed border-foreground/30 aspect-video rounded-lg flex items-center justify-center">
                  <Award className="h-10 w-10 text-foreground/30" />
                </div>
              )}

              <div className="flex flex-col gap-1 flex-1">
                <h3 className="text-xl font-heading font-black leading-snug line-clamp-2 hover:text-primary transition-colors">
                  {cert.title}
                </h3>
                <p className="text-sm font-bold text-foreground/70">{cert.issuer}</p>
                
                <div className="flex items-center gap-1 text-xs text-foreground/60 font-bold mt-1">
                  <Calendar className="h-3 w-3" />
                  <span>
                    Issued {new Date(cert.issueDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                  </span>
                </div>

                {cert.description && (
                  <p className="text-sm text-foreground/75 mt-2 line-clamp-3">
                    {cert.description}
                  </p>
                )}
              </div>

              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neo-btn-accent text-sm py-2 w-full flex items-center justify-center gap-1.5"
                >
                  <span>Verify Credential</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
