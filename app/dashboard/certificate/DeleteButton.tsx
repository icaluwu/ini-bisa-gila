"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCertificate } from "./actions";
import { Trash2 } from "lucide-react";

interface DeleteButtonProps {
  id: number;
}

export default function DeleteButton({ id }: DeleteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this certificate?")) {
      startTransition(async () => {
        try {
          await deleteCertificate(id);
          router.refresh();
        } catch (err) {
          console.error(err);
          alert("Failed to delete. Check console logs.");
        }
      });
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="neo-btn-primary bg-red-500 hover:bg-red-600 text-white text-xs px-2.5 py-1 flex items-center gap-1"
    >
      <Trash2 className="h-3.5 w-3.5" />
      <span>{isPending ? "Deleting..." : "Delete"}</span>
    </button>
  );
}
