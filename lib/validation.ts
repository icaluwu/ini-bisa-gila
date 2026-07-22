import "server-only";

import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional();

const assetUrl = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((value) => {
    if (value.startsWith("/uploads/")) return true;

    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Invalid asset URL");

const optionalAssetUrl = assetUrl.optional();

const optionalExternalUrl = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .refine((value) => {
    if (!value) return true;

    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Invalid external URL");

const dateString = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date");

export const idSchema = z.number().int().positive();

export const experienceInputSchema = z.object({
  role: z.string().trim().min(1).max(255),
  company: z.string().trim().min(1).max(255),
  startDate: dateString,
  endDate: dateString.optional(),
  isCurrent: z.boolean(),
  description: optionalText(10_000),
  techStack: optionalText(1_000),
  logoUrl: optionalAssetUrl,
  order: z.number().int().min(0).max(10_000),
});

export const certificateInputSchema = z.object({
  title: z.string().trim().min(1).max(255),
  issuer: z.string().trim().min(1).max(255),
  issueDate: dateString,
  credentialUrl: optionalExternalUrl,
  imageUrl: optionalAssetUrl,
  description: optionalText(10_000),
  order: z.number().int().min(0).max(10_000),
});

export const blogPostInputSchema = z.object({
  title: z.string().trim().min(1).max(255),
  excerpt: optionalText(1_000),
  content: z.string().min(1).max(200_000),
  coverImageUrl: optionalAssetUrl,
  tags: optionalText(1_000),
  metaTitle: optionalText(255),
  metaDescription: optionalText(1_000),
  published: z.boolean(),
});

export const galleryImageInputSchema = z.object({
  url: assetUrl,
  title: z.string().trim().min(1).max(255),
  fileSize: z.number().int().positive().max(5 * 1024 * 1024),
});

export const galleryTitleSchema = z.string().trim().min(1).max(255);

export function parseInput<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new Error("Invalid input.");
  }

  return result.data;
}
