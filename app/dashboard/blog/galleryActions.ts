"use server";

import { db } from "@/db";
import { galleryImages } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function getGalleryImages() {
  try {
    return await db.select().from(galleryImages).orderBy(desc(galleryImages.createdAt));
  } catch (error) {
    console.error("Failed to fetch gallery images:", error);
    throw new Error("Failed to fetch gallery images.");
  }
}

export async function addGalleryImage(data: {
  url: string;
  title: string;
  fileSize: number;
}) {
  try {
    const [newImg] = await db
      .insert(galleryImages)
      .values({
        url: data.url,
        title: data.title,
        fileSize: data.fileSize,
      })
      .returning();
    
    revalidatePath("/dashboard/blog");
    return newImg;
  } catch (error) {
    console.error("Failed to add gallery image:", error);
    throw new Error("Failed to upload image.");
  }
}

export async function updateGalleryImage(id: number, title: string) {
  try {
    await db
      .update(galleryImages)
      .set({ title })
      .where(eq(galleryImages.id, id));
    
    revalidatePath("/dashboard/blog");
  } catch (error) {
    console.error("Failed to update gallery image:", error);
    throw new Error("Failed to update image details.");
  }
}

export async function deleteGalleryImage(id: number) {
  try {
    await db.delete(galleryImages).where(eq(galleryImages.id, id));
    revalidatePath("/dashboard/blog");
  } catch (error) {
    console.error("Failed to delete gallery image:", error);
    throw new Error("Failed to delete image.");
  }
}
