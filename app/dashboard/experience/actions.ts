"use server";

import { db } from "@/db";
import { experiences } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function addExperience(formData: {
  role: string;
  company: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
  techStack?: string;
  logoUrl?: string;
  order: number;
}) {
  await db.insert(experiences).values({
    role: formData.role,
    company: formData.company,
    startDate: new Date(formData.startDate),
    endDate: formData.endDate && !formData.isCurrent ? new Date(formData.endDate) : null,
    isCurrent: formData.isCurrent,
    description: formData.description || null,
    techStack: formData.techStack || null,
    logoUrl: formData.logoUrl || null,
    order: formData.order,
  });

  revalidatePath("/");
  revalidatePath("/experience");
}

export async function editExperience(
  id: number,
  formData: {
    role: string;
    company: string;
    startDate: string;
    endDate?: string;
    isCurrent: boolean;
    description?: string;
    techStack?: string;
    logoUrl?: string;
    order: number;
  }
) {
  await db
    .update(experiences)
    .set({
      role: formData.role,
      company: formData.company,
      startDate: new Date(formData.startDate),
      endDate: formData.endDate && !formData.isCurrent ? new Date(formData.endDate) : null,
      isCurrent: formData.isCurrent,
      description: formData.description || null,
      techStack: formData.techStack || null,
      logoUrl: formData.logoUrl || null,
      order: formData.order,
      updatedAt: new Date(),
    })
    .where(eq(experiences.id, id));

  revalidatePath("/");
  revalidatePath("/experience");
}

export async function deleteExperience(id: number) {
  await db.delete(experiences).where(eq(experiences.id, id));
  revalidatePath("/");
  revalidatePath("/experience");
}
