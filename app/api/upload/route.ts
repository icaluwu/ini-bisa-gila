import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import path from "path";
import fs from "fs/promises";
import { put } from "@vercel/blob";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  try {
    // Auth check
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    // Validate type
    if (!ALLOWED_TYPES.includes(file.type)) {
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

    // Sanitize filename: lowercase, replace spaces with dashes, keep only safe chars
    const originalName = file.name;
    const ext = path.extname(originalName).toLowerCase();
    const baseName = path.basename(originalName, ext)
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-_]/g, "");
    
    // Add timestamp suffix to avoid collisions
    const timestamp = Date.now();
    const safeFilename = `${baseName}-${timestamp}${ext}`;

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
      const blob = await put(safeFilename, file, {
        access: "public",
      });
      return NextResponse.json({ url: blob.url, filename: safeFilename });
    } else {
      // Fallback to local filesystem upload (or Vercel Blob if token is set locally)
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(safeFilename, file, {
          access: "public",
        });
        return NextResponse.json({ url: blob.url, filename: safeFilename });
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });
      
      const filePath = path.join(uploadDir, safeFilename);
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(filePath, buffer);

      const url = `/uploads/${safeFilename}`;
      return NextResponse.json({ url, filename: safeFilename });
    }
  } catch (error: any) {
    console.error("Upload error details:", error);
    return NextResponse.json(
      { error: `Upload error: ${error.message || error}` },
      { status: 500 }
    );
  }
}
