import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import path from "path";
import fs from "fs/promises";
import { put } from "@vercel/blob";
import { randomUUID } from "crypto";

const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/jpg"]);
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

function detectImage(buffer: Buffer): { extension: ".png" | ".jpg"; mime: string } | null {
  const isPng =
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (isPng) return { extension: ".png", mime: "image/png" };

  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  if (isJpeg) return { extension: ".jpg", mime: "image/jpeg" };

  return null;
}

export async function POST(req: NextRequest) {
  try {
    // Auth check
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    // Validate type
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Tipe file tidak didukung. Hanya PNG, JPEG, dan JPG yang diterima." },
        { status: 400 }
      );
    }

    // Validate size
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "Ukuran file terlalu besar. Maksimal 5MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detectedImage = detectImage(buffer);
    if (!detectedImage || (file.type !== "image/jpg" && file.type !== detectedImage.mime)) {
      return NextResponse.json(
        { error: "Isi berkas tidak cocok dengan format PNG atau JPEG yang didukung." },
        { status: 400 },
      );
    }

    const safeFilename = `${randomUUID()}${detectedImage.extension}`;

    // Determine upload method: Vercel Blob vs Local Filesystem fallback
    const isVercel = !!process.env.VERCEL;

    if (isVercel) {
      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        return NextResponse.json(
          { error: "Vercel Blob Storage belum dikonfigurasi di Vercel Dashboard. Silakan hubungkan Storage Blob ke project Vercel Anda." },
          { status: 500 }
        );
      }
      // Upload to Vercel Blob
      const blob = await put(safeFilename, buffer, {
        access: "public",
        contentType: detectedImage.mime,
      });
      return NextResponse.json({ url: blob.url, filename: safeFilename });
    } else {
      // Fallback to local filesystem upload (or Vercel Blob if token is set locally)
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(safeFilename, buffer, {
          access: "public",
          contentType: detectedImage.mime,
        });
        return NextResponse.json({ url: blob.url, filename: safeFilename });
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });
      
      const filePath = path.join(uploadDir, safeFilename);
      await fs.writeFile(filePath, buffer);

      const url = `/uploads/${safeFilename}`;
      return NextResponse.json({ url, filename: safeFilename });
    }
  } catch (error: unknown) {
    console.error(
      "Image upload failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return NextResponse.json(
      { error: "Gagal mengunggah gambar. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
