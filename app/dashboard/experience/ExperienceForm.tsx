"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addExperience, editExperience } from "./actions";
import { Plus, Edit3, X, Image as ImageIcon } from "lucide-react";
import ImageGalleryModal from "../blog/ImageGalleryModal";

interface ExperienceFormProps {
  editMode?: boolean;
  initialData?: {
    id: number;
    role: string;
    company: string;
    startDate: string | Date;
    endDate?: string | Date | null;
    isCurrent: boolean | null;
    description?: string | null;
    techStack?: string | null;
    logoUrl?: string | null;
    order: number | null;
  };
}

export default function ExperienceForm({ editMode = false, initialData }: ExperienceFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false); // Used in edit mode to toggle modal/popup
  const [isLogoGalleryOpen, setIsLogoGalleryOpen] = useState(false);

  // Format date helper (YYYY-MM-DD)
  const formatDate = (dateValue?: string | Date | null) => {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  };

  const [formData, setFormData] = useState({
    role: initialData?.role || "",
    company: initialData?.company || "",
    startDate: formatDate(initialData?.startDate),
    endDate: formatDate(initialData?.endDate),
    isCurrent: initialData?.isCurrent || false,
    description: initialData?.description || "",
    techStack: initialData?.techStack || "",
    logoUrl: initialData?.logoUrl || "",
    order: initialData?.order || 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    startTransition(async () => {
      try {
        if (editMode && initialData) {
          await editExperience(initialData.id, formData);
          setIsOpen(false);
        } else {
          await addExperience(formData);
          // Clear form after insert
          setFormData({
            role: "",
            company: "",
            startDate: "",
            endDate: "",
            isCurrent: false,
            description: "",
            techStack: "",
            logoUrl: "",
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
        <label className="text-xs font-bold uppercase">Role / Position</label>
        <input
          type="text"
          required
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          className="neo-input"
          placeholder="e.g. Frontend Developer"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Company Name</label>
        <input
          type="text"
          required
          value={formData.company}
          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
          className="neo-input"
          placeholder="e.g. Tech Corp"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold uppercase">Start Date</label>
          <input
            type="date"
            required
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            className="neo-input"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold uppercase">End Date</label>
          <input
            type="date"
            disabled={formData.isCurrent}
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            className="neo-input disabled:opacity-50"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={`isCurrent-${initialData?.id || "new"}`}
          checked={formData.isCurrent}
          onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        />
        <label htmlFor={`isCurrent-${initialData?.id || "new"}`} className="text-xs font-bold uppercase cursor-pointer">
          Currently working here
        </label>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Description</label>
        <textarea
          rows={4}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="neo-input resize-none"
          placeholder="What did you do there?"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold uppercase">Tech Stack (comma-separated)</label>
        <input
          type="text"
          value={formData.techStack}
          onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
          className="neo-input"
          placeholder="React, Next.js, TypeScript"
        />
      </div>

      {/* Company Logo */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase">Company Logo (optional)</label>
          <button
            type="button"
            onClick={() => setIsLogoGalleryOpen(true)}
            className="px-2.5 py-1 text-xs font-bold border-2 border-foreground rounded flex items-center gap-1 transition-all bg-background hover:bg-muted"
          >
            <ImageIcon className="h-3 w-3" />
            <span>Pilih dari Galeri</span>
          </button>
        </div>
        {formData.logoUrl && (
          <div className="relative rounded-lg overflow-hidden border-2 border-foreground aspect-video bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={formData.logoUrl}
              alt="Company logo preview"
              className="object-contain w-full h-full p-4"
            />
            <button
              type="button"
              onClick={() => setFormData({ ...formData, logoUrl: "" })}
              className="absolute top-1.5 right-1.5 p-1 bg-background/80 border-2 border-foreground rounded hover:bg-background transition-all"
              title="Hapus logo"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
        <input
          type="text"
          value={formData.logoUrl}
          onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
          className="neo-input text-xs"
          placeholder="/uploads/company-logo.png atau URL eksternal"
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
        <span>{isPending ? "Saving..." : editMode ? "Save Changes" : "Create Experience"}</span>
      </button>

      <ImageGalleryModal
        isOpen={isLogoGalleryOpen}
        onClose={() => setIsLogoGalleryOpen(false)}
        onSelectImage={(url) => {
          setFormData({ ...formData, logoUrl: url });
          setIsLogoGalleryOpen(false);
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
              <h3 className="text-xl font-heading font-black border-b pb-2">Edit Experience</h3>
              {formFields}
            </div>
          </div>
        )}
      </>
    );
  }

  return formFields;
}
