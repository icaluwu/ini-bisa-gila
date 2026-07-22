"use server";

import { getDb } from "@/db";
import { certificates } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { certificateInputSchema, idSchema, parseInput } from "@/lib/validation";

export async function addCertificate(formData: {
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
  imageUrl?: string;
  description?: string;
  order: number;
}) {
  await requireAdmin();
  const db = getDb();
  const input = parseInput(certificateInputSchema, formData);

  await db.insert(certificates).values({
    title: input.title,
    issuer: input.issuer,
    issueDate: new Date(input.issueDate),
    credentialUrl: input.credentialUrl || null,
    imageUrl: input.imageUrl || null,
    description: input.description || null,
    order: input.order,
  });

  revalidatePath("/");
  revalidatePath("/certificate");
}

export async function editCertificate(
  id: number,
  formData: {
    title: string;
    issuer: string;
    issueDate: string;
    credentialUrl?: string;
    imageUrl?: string;
    description?: string;
    order: number;
  }
) {
  await requireAdmin();
  const db = getDb();
  const certificateId = parseInput(idSchema, id);
  const input = parseInput(certificateInputSchema, formData);

  await db
    .update(certificates)
    .set({
      title: input.title,
      issuer: input.issuer,
      issueDate: new Date(input.issueDate),
      credentialUrl: input.credentialUrl || null,
      imageUrl: input.imageUrl || null,
      description: input.description || null,
      order: input.order,
      updatedAt: new Date(),
    })
    .where(eq(certificates.id, certificateId));

  revalidatePath("/");
  revalidatePath("/certificate");
}

export async function deleteCertificate(id: number) {
  await requireAdmin();
  const db = getDb();
  const certificateId = parseInput(idSchema, id);
  await db.delete(certificates).where(eq(certificates.id, certificateId));
  revalidatePath("/");
  revalidatePath("/certificate");
}
