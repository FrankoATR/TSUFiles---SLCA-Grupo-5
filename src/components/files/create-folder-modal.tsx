"use client";

import { useState } from "react";
import Modal from "@/components/ui/modal";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { FolderPlusIcon } from "@heroicons/react/24/outline";

interface CreateFolderModalProps {
  parentId: string | null;
  onCreated: () => void;
}

export default function CreateFolderModal({ parentId, onCreated }: CreateFolderModalProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), parentId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al crear carpeta");
      }

      setName("");
      setOpen(false);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear carpeta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <FolderPlusIcon className="w-4 h-4" />
        Nueva carpeta
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Crear carpeta">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Nombre de la carpeta"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mi carpeta"
            error={error || undefined}
            autoFocus
            required
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              type="button"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Crear
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
