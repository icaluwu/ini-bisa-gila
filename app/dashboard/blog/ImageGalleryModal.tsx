"use client";

import React, { useCallback, useState, useEffect, useTransition } from "react";
import { X, Upload, Trash2, Edit2, Check, Loader2, Image as ImageIcon } from "lucide-react";
import { getGalleryImages, addGalleryImage, updateGalleryImage, deleteGalleryImage } from "./galleryActions";

interface GalleryImage {
  id: number;
  url: string;
  title: string;
  fileSize: number;
  createdAt: Date | null;
}

interface ImageGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (url: string, title: string) => void;
  /** 
   * "insert" (default) — inserts an <img> tag into the blog content editor.
   * "select" — selects the image URL for a cover/logo/image field. 
   */
  mode?: "insert" | "select";
}

export default function ImageGalleryModal({ isOpen, onClose, onSelectImage, mode = "insert" }: ImageGalleryModalProps) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isPending, startTransition] = useTransition();

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getGalleryImages();
      setImages(data);
    } catch {
      console.error("Unable to refresh the image gallery.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    getGalleryImages()
      .then((data) => {
        if (active) setImages(data);
      })
      .catch(() => console.error("Unable to load the image gallery."))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    // Validate type
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      setUploadError("Tipe file tidak didukung. Hanya PNG, JPEG, dan JPG yang diterima.");
      e.target.value = "";
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError("Ukuran file terlalu besar! Maksimal ukuran file adalah 5MB.");
      e.target.value = "";
      return;
    }

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        let body: { error?: string; url?: string };
        try {
          body = await res.json();
        } catch {
          throw new Error("Respon server tidak valid (bukan JSON).");
        }

        if (!res.ok) {
          setUploadError(body.error || "Gagal mengunggah gambar.");
          return;
        }

        const { url } = body;
        if (!url) {
          throw new Error("Server tidak mengembalikan URL gambar.");
        }
        const title = file.name.replace(/\.[^/.]+$/, "");

        await addGalleryImage({ url, title, fileSize: file.size });
        await fetchImages();
        e.target.value = "";
      } catch (err: unknown) {
        setUploadError(
          err instanceof Error ? err.message : "Gagal mengunggah gambar ke server.",
        );
        console.error("Image upload failed.");
      }
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus gambar ini dari galeri?")) return;

    try {
      await deleteGalleryImage(id);
      setImages(images.filter((img) => img.id !== id));
    } catch {
      alert("Gagal menghapus gambar.");
      console.error("Unable to delete the gallery image.");
    }
  };

  const startEditing = (img: GalleryImage) => {
    setEditingId(img.id);
    setEditTitle(img.title);
  };

  const saveTitle = async (id: number) => {
    if (!editTitle.trim()) return;
    try {
      await updateGalleryImage(id, editTitle);
      setImages(
        images.map((img) => (img.id === id ? { ...img, title: editTitle } : img))
      );
      setEditingId(null);
    } catch {
      alert("Gagal memperbarui judul.");
      console.error("Unable to update the gallery image title.");
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (!isOpen) return null;

  const actionLabel = mode === "select" ? "Pilih" : "Sisipkan";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="neo-card w-full max-w-4xl bg-background p-6 flex flex-col gap-6 relative max-h-[90vh] shadow-[8px_8px_0px_0px_rgba(26,26,29,1)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-foreground pb-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-6 w-6 text-primary" />
            <h3 className="text-2xl font-heading font-black uppercase">Galeri Gambar</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted border-2 border-transparent hover:border-foreground rounded transition-all"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Upload Area */}
        <div className="border-4 border-dashed border-foreground/30 hover:border-foreground bg-accent/5 p-6 rounded-xl flex flex-col items-center justify-center gap-3 transition-colors relative">
          <input
            type="file"
            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            onChange={handleFileUpload}
            disabled={isPending}
            className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />
          {isPending ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <span className="text-sm font-bold uppercase">Mengunggah Gambar...</span>
            </div>
          ) : (
            <>
              <Upload className="h-8 w-8 text-secondary" />
              <div className="text-center">
                <p className="text-base font-bold">Pilih berkas gambar untuk diunggah</p>
                <p className="text-xs text-foreground/60 font-semibold mt-1">
                  PNG, JPEG, JPG • Maksimal 5MB
                </p>
              </div>
            </>
          )}
        </div>

        {uploadError && (
          <div className="bg-red-500/10 border-2 border-red-500 text-red-500 p-3 rounded font-semibold text-xs">
            {uploadError}
          </div>
        )}

        {/* Gallery Content */}
        <div className="flex-1 overflow-y-auto min-h-[300px] max-h-[50vh] pr-2 flex flex-col">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <span className="text-sm font-bold uppercase">Memuat Galeri...</span>
            </div>
          ) : images.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3 border-2 border-dashed border-foreground/20 rounded-lg">
              <ImageIcon className="h-12 w-12 text-foreground/30" />
              <div>
                <p className="text-lg font-bold text-foreground/70">Galeri kosong</p>
                <p className="text-sm text-foreground/50">Belum ada gambar yang diunggah. Unggah gambar baru di atas.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="border-2 border-foreground rounded-lg overflow-hidden flex flex-col bg-muted/40 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all group"
                >
                  {/* Thumbnail */}
                  <div
                    onClick={() => onSelectImage(img.url, img.title)}
                    className="relative aspect-video bg-muted border-b-2 border-foreground cursor-pointer overflow-hidden group-hover:opacity-95 transition-opacity"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.title}
                      className="object-cover w-full h-full"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="bg-background text-foreground text-xs font-black uppercase py-1.5 px-3 border-2 border-foreground rounded shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        {actionLabel}
                      </span>
                    </div>
                  </div>

                  {/* Details & Actions */}
                  <div className="p-3 flex flex-col gap-2 flex-1 justify-between">
                    <div>
                      {editingId === img.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="neo-input text-xs py-1 px-1.5 flex-1 min-w-0"
                            autoFocus
                          />
                          <button
                            onClick={() => saveTitle(img.id)}
                            className="p-1.5 bg-green-500 text-white rounded border border-foreground/30 hover:brightness-95"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="p-1.5 bg-background text-foreground rounded border-2 border-foreground hover:bg-muted"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-1.5">
                          <p className="text-xs font-bold truncate flex-1">{img.title}</p>
                          <button
                            onClick={() => startEditing(img)}
                            className="p-1 text-foreground/60 hover:text-secondary"
                            title="Edit judul"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                      <p className="text-[10px] text-foreground/50 font-bold mt-1 uppercase">
                        Ukuran: {formatSize(img.fileSize)}
                      </p>
                    </div>

                    <div className="flex gap-2 pt-1 border-t border-foreground/10 justify-between items-center">
                      <button
                        onClick={() => onSelectImage(img.url, img.title)}
                        className="neo-btn-secondary text-[10px] py-1 px-2.5 font-bold"
                      >
                        {actionLabel}
                      </button>
                      <button
                        onClick={() => handleDelete(img.id)}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 border-2 border-transparent hover:border-red-500 rounded transition-all"
                        title="Hapus gambar"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
