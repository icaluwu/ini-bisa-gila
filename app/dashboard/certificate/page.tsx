import { db } from "@/db";
import { certificates } from "@/db/schema";
import { asc, desc } from "drizzle-orm";
import CertificateForm from "./CertificateForm";
import DeleteButton from "./DeleteButton";
import { Award } from "lucide-react";
import Image from "next/image";

export const revalidate = 0;

export default async function CertificateDashboard() {
  const list = await db.select().from(certificates).orderBy(asc(certificates.order), desc(certificates.issueDate));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between border-b-2 border-foreground pb-4">
        <div>
          <h1 className="text-3xl font-heading font-black uppercase">Certificate Manager</h1>
          <p className="text-sm text-foreground/60">Manage your credentials, licenses, and certifications.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-5">
          <div className="neo-card p-6 bg-muted">
            <h2 className="text-xl font-heading font-black mb-4">Add / Edit Certificate</h2>
            <CertificateForm />
          </div>
        </div>

        {/* List Column */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <h2 className="text-xl font-heading font-black">Current Certificates</h2>
          {list.length === 0 ? (
            <div className="neo-card p-8 text-center text-foreground/60 font-bold">
              No certificates found. Add one on the left!
            </div>
          ) : (
            list.map((cert) => (
              <div key={cert.id} className="neo-card p-5 bg-background flex flex-col gap-3">
                <div className="flex flex-col md:flex-row gap-4">
                  {cert.imageUrl && (
                    <div className="relative border-2 border-foreground rounded w-full md:w-32 aspect-video md:aspect-square shrink-0 overflow-hidden shadow-[2px_2px_0px_0px_rgba(26,26,29,1)]">
                      <Image src={cert.imageUrl} alt={cert.title} fill className="object-cover" />
                    </div>
                  )}

                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-heading font-black text-primary leading-tight">{cert.title}</h3>
                        <h4 className="font-bold text-sm text-foreground/80">{cert.issuer}</h4>
                      </div>
                      <div className="text-xs font-bold bg-accent/20 border-2 border-foreground px-2 py-0.5 rounded shrink-0">
                        {new Date(cert.issueDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                      </div>
                    </div>

                    {cert.description && (
                      <p className="text-sm text-foreground/75 mt-1 line-clamp-2">
                        {cert.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-foreground/5">
                  <CertificateForm editMode={true} initialData={JSON.parse(JSON.stringify(cert))} />
                  <DeleteButton id={cert.id} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
