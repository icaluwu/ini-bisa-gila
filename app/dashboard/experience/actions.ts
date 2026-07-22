"use server";

import { getDb } from "@/db";
import { experiences } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { experienceInputSchema, idSchema, parseInput } from "@/lib/validation";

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
  await requireAdmin();
  const db = getDb();
  const input = parseInput(experienceInputSchema, formData);

  await db.insert(experiences).values({
    role: input.role,
    company: input.company,
    startDate: new Date(input.startDate),
    endDate: input.endDate && !input.isCurrent ? new Date(input.endDate) : null,
    isCurrent: input.isCurrent,
    description: input.description || null,
    techStack: input.techStack || null,
    logoUrl: input.logoUrl || null,
    order: input.order,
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
  await requireAdmin();
  const db = getDb();
  const experienceId = parseInput(idSchema, id);
  const input = parseInput(experienceInputSchema, formData);

  await db
    .update(experiences)
    .set({
      role: input.role,
      company: input.company,
      startDate: new Date(input.startDate),
      endDate: input.endDate && !input.isCurrent ? new Date(input.endDate) : null,
      isCurrent: input.isCurrent,
      description: input.description || null,
      techStack: input.techStack || null,
      logoUrl: input.logoUrl || null,
      order: input.order,
      updatedAt: new Date(),
    })
    .where(eq(experiences.id, experienceId));

  revalidatePath("/");
  revalidatePath("/experience");
}

export async function deleteExperience(id: number) {
  await requireAdmin();
  const db = getDb();
  const experienceId = parseInput(idSchema, id);
  await db.delete(experiences).where(eq(experiences.id, experienceId));
  revalidatePath("/");
  revalidatePath("/experience");
}
