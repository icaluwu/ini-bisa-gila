"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addCertificate, editCertificate } from "./actions";
import { Edit3, X, Image as ImageIcon } from "lucide-react";
import ImageGalleryModal from "../blog/ImageGalleryModal";

interface CertificateFormProps {
  editMode?: boolean;
  initialData?: {
    id: number;
    title: string;
    issuer: string;
    issueDate: string | Date;
    credentialUrl?: string | null;
    imageUrl?: string | null;
    description?: string | null;
    order: number | null;
  };
}

export default function CertificateForm({ editMode = false, initialData }: CertificateFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [isImageGalleryOpen, setIsImageGalleryOpen] = useState(false);

  const formatDate = (dateValue?: string | Date | null) => {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  };

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    issuer: initialData?.issuer || "",
    issueDate: formatDate(initialData?.issueDate),
    credentialUrl: initialData?.credentialUrl || "",
    imageUrl: initialData?.imageUrl || "",
    description: initialData?.description || "",
    order: initialData?.order || 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    startTransition(async () => {
      try {
        if (editMode && initialData) {
          await editCertificate(initialData.id, formData);
          setIsOpen(false);
        } else {
          await addCertificate(formData);
          setFormData({
            title: "",
            issuer: "",
            issueDate: "",
            credentialUrl: "",
            imageUrl: "",
            description: "",
            order: 0,
          });
        }
        router.refresh();
      } catch (err) {
        console.error(err);
        alert("Operation failed. Check logs.");
      }
    });
  };

  const formFields = (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Certificate Title</label>
        <input
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="neo-input"
          placeholder="e.g. Junior Web Developer"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Issuer</label>
        <input
          type="text"
          required
          value={formData.issuer}
          onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
          className="neo-input"
          placeholder="e.g. BNSP / Dicoding"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Issue Date</label>
        <input
          type="date"
          required
          value={formData.issueDate}
          onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
          className="neo-input"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Credential URL (optional)</label>
        <input
          type="url"
          value={formData.credentialUrl}
          onChange={(e) => setFormData({ ...formData, credentialUrl: e.target.value })}
          className="neo-input"
          placeholder="https://example.com/verify/123"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase">Image URL (optional)</label>
          <button
            type="button"
            onClick={() => setIsImageGalleryOpen(true)}
            className="px-2.5 py-1 text-xs font-bold border-2 border-foreground rounded flex items-center gap-1 transition-all bg-background hover:bg-muted"
          >
            <ImageIcon className="h-3 w-3" />
            <span>Pilih dari Galeri</span>
          </button>
        </div>
        {formData.imageUrl && (
          <div className="relative rounded-lg overflow-hidden border-2 border-foreground aspect-video bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={formData.imageUrl}
              alt="Certificate image preview"
              className="object-cover w-full h-full"
            />
            <button
              type="button"
              onClick={() => setFormData({ ...formData, imageUrl: "" })}
              className="absolute top-1.5 right-1.5 p-1 bg-background/80 border-2 border-foreground rounded hover:bg-background transition-all"
              title="Hapus gambar"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <input
          type="text"
          value={formData.imageUrl}
          onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          className="neo-input text-xs"
          placeholder="/uploads/cert-image.jpg atau URL eksternal"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Description</label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="neo-input resize-none"
          placeholder="Brief description of the certificate requirements"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Display Order</label>
        <input
          type="number"
          value={formData.order}
          onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
          className="neo-input"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="neo-btn-primary py-2.5 font-bold flex items-center justify-center gap-2"
      >
        <span>{isPending ? "Saving..." : editMode ? "Save Changes" : "Create Certificate"}</span>
      </button>

      <ImageGalleryModal
        isOpen={isImageGalleryOpen}
        onClose={() => setIsImageGalleryOpen(false)}
        onSelectImage={(url) => {
          setFormData({ ...formData, imageUrl: url });
          setIsImageGalleryOpen(false);
        }}
        mode="select"
      />
    </form>
  );

  if (editMode) {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className="neo-btn-accent text-xs px-2.5 py-1 flex items-center gap-1"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>

        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="neo-card w-full max-w-lg bg-background p-6 flex flex-col gap-4 relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-1 hover:bg-muted border border-transparent hover:border-foreground rounded"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="text-xl font-heading font-black border-b pb-2">Edit Certificate</h3>
              {formFields}
            </div>
          </div>
        )}
      </>
    );
  }

  return formFields;
}
