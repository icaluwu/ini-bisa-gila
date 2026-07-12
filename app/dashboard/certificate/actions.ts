"use server";

import { db } from "@/db";
import { certificates } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function addCertificate(formData: {
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
  imageUrl?: string;
  description?: string;
  order: number;
}) {
  await db.insert(certificates).values({
    title: formData.title,
    issuer: formData.issuer,
    issueDate: new Date(formData.issueDate),
    credentialUrl: formData.credentialUrl || null,
    imageUrl: formData.imageUrl || null,
    description: formData.description || null,
    order: formData.order,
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
  await db
    .update(certificates)
    .set({
      title: formData.title,
      issuer: formData.issuer,
      issueDate: new Date(formData.issueDate),
      credentialUrl: formData.credentialUrl || null,
      imageUrl: formData.imageUrl || null,
      description: formData.description || null,
      order: formData.order,
      updatedAt: new Date(),
    })
    .where(eq(certificates.id, id));

  revalidatePath("/");
  revalidatePath("/certificate");
}

export async function deleteCertificate(id: number) {
  await db.delete(certificates).where(eq(certificates.id, id));
  revalidatePath("/");
  revalidatePath("/certificate");
}
