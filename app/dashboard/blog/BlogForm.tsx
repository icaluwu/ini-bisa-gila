"use client";

import React, { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { addBlogPost, editBlogPost } from "./actions";
import { ArrowLeft, Save, Eye, Edit, Image as ImageIcon, X } from "lucide-react";
import Link from "next/link";
import ImageGalleryModal from "./ImageGalleryModal";
import { marked } from "marked";

interface BlogFormProps {
  editMode?: boolean;
  initialData?: {
    id: number;
    title: string;
    excerpt?: string | null;
    content: string;
    coverImageUrl?: string | null;
    tags?: string | null;
    metaTitle?: string | null;
    metaDescription?: string | null;
    published: boolean | null;
  };
}

export default function BlogForm({ editMode = false, initialData }: BlogFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isCoverGalleryOpen, setIsCoverGalleryOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    excerpt: initialData?.excerpt || "",
    content: initialData?.content || "",
    coverImageUrl: initialData?.coverImageUrl || "",
    tags: initialData?.tags || "",
    metaTitle: initialData?.metaTitle || "",
    metaDescription: initialData?.metaDescription || "",
    published: initialData?.published || false,
  });

  const handleSelectImage = (url: string, title: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const imgTag = `<img src="${url}" alt="${title}" class="rounded-lg border-2 border-foreground shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] aspect-video object-cover my-6 w-full" />`;

    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const textBefore = formData.content.substring(0, startPos);
    const textAfter = formData.content.substring(endPos, formData.content.length);

    const newContent = textBefore + imgTag + textAfter;
    setFormData({ ...formData, content: newContent });
    setIsGalleryOpen(false);

    // Reposition cursor after the tag
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = startPos + imgTag.length;
    }, 0);
  };

  const handleSelectCoverImage = (url: string) => {
    setFormData({ ...formData, coverImageUrl: url });
    setIsCoverGalleryOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    startTransition(async () => {
      try {
        if (editMode && initialData) {
          await editBlogPost(initialData.id, formData);
        } else {
          await addBlogPost(formData);
        }
        router.push("/dashboard/blog");
        router.refresh();
      } catch (err) {
        console.error(err);
        alert("Operation failed. Check logs.");
      }
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between border-b border-foreground/15 pb-4">
        <Link
          href="/dashboard/blog"
          className="inline-flex items-center gap-1.5 font-bold hover:text-primary transition-colors text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to List</span>
        </Link>
        <h2 className="text-xl font-heading font-black">
          {editMode ? "Edit Post" : "Create New Post"}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left main column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase">Post Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="neo-input text-lg font-bold"
              placeholder="e.g. My Cosplay and Coding Journey"
            />
          </div>

          {/* Content Editor with Preview Tab */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-foreground pb-1">
              <label className="text-xs font-bold uppercase">Content (HTML / Markdown Supported)</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsGalleryOpen(true)}
                  className="px-3 py-1 text-xs font-bold border-2 border-foreground rounded flex items-center gap-1 transition-all bg-background hover:bg-muted"
                >
                  <ImageIcon className="h-3 w-3" />
                  <span>Gallery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("edit")}
                  className={`px-3 py-1 text-xs font-bold border-2 border-foreground rounded flex items-center gap-1 transition-all ${
                    activeTab === "edit" ? "bg-accent" : "bg-background hover:bg-muted"
                  }`}
                >
                  <Edit className="h-3 w-3" />
                  <span>Editor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`px-3 py-1 text-xs font-bold border-2 border-foreground rounded flex items-center gap-1 transition-all ${
                    activeTab === "preview" ? "bg-accent" : "bg-background hover:bg-muted"
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {activeTab === "edit" ? (
              <textarea
                ref={textareaRef}
                required
                rows={18}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="neo-input font-mono text-sm leading-relaxed"
                placeholder="Write your article content here..."
              />
            ) : (
              <div className="neo-card p-6 bg-background min-h-[400px] max-h-[600px] overflow-y-auto">
                <div
                  className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-black prose-a:text-secondary prose-strong:text-foreground/90 font-medium"
                  dangerouslySetInnerHTML={{
                    __html: formData.content
                      ? (marked.parse(formData.content, { breaks: true }) as string)
                      : "<p class='text-foreground/50'>Nothing to preview yet.</p>"
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right settings column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="neo-card p-6 bg-muted flex flex-col gap-4">
            <h3 className="text-lg font-heading font-black border-b pb-2">Publishing Settings</h3>

            <div className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                id="published"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="published" className="text-xs font-bold uppercase cursor-pointer">
                Publish immediately
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase">Cover Image</label>
                <button
                  type="button"
                  onClick={() => setIsCoverGalleryOpen(true)}
                  className="px-2.5 py-1 text-xs font-bold border-2 border-foreground rounded flex items-center gap-1 transition-all bg-background hover:bg-muted"
                >
                  <ImageIcon className="h-3 w-3" />
                  <span>Pilih dari Galeri</span>
                </button>
              </div>
              {formData.coverImageUrl && (
                <div className="relative rounded-lg overflow-hidden border-2 border-foreground aspect-video bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formData.coverImageUrl}
                    alt="Cover preview"
                    className="object-cover w-full h-full"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, coverImageUrl: "" })}
                    className="absolute top-1.5 right-1.5 p-1 bg-background/80 border-2 border-foreground rounded hover:bg-background transition-all"
                    title="Hapus cover image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <input
                type="text"
                value={formData.coverImageUrl}
                onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
                className="neo-input text-xs"
                placeholder="/uploads/cover.jpg atau URL eksternal"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold uppercase">Tags (comma-separated)</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="neo-input"
                placeholder="Nextjs, Tailwind, React"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold uppercase">Excerpt</label>
              <textarea
                rows={3}
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                className="neo-input resize-none text-xs"
                placeholder="A short summary shown in listing pages..."
              />
            </div>
          </div>

          <div className="neo-card p-6 bg-muted flex flex-col gap-4">
            <h3 className="text-lg font-heading font-black border-b pb-2">SEO Configurations</h3>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold uppercase">Meta Title</label>
              <input
                type="text"
                value={formData.metaTitle}
                onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                className="neo-input text-xs"
                placeholder="Custom meta title for Google"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold uppercase">Meta Description</label>
              <textarea
                rows={3}
                value={formData.metaDescription}
                onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                className="neo-input resize-none text-xs"
                placeholder="Custom meta description for search engines"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="neo-btn-primary py-3.5 font-bold flex items-center justify-center gap-2"
          >
            <Save className="h-5 w-5" />
            <span>{isPending ? "Saving Post..." : editMode ? "Save Changes" : "Create Post"}</span>
          </button>
        </div>
      </form>

      <ImageGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        onSelectImage={handleSelectImage}
        mode="insert"
      />

      <ImageGalleryModal
        isOpen={isCoverGalleryOpen}
        onClose={() => setIsCoverGalleryOpen(false)}
        onSelectImage={(url) => handleSelectCoverImage(url)}
        mode="select"
      />
    </div>
  );
}
