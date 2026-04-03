"use client";

import { useState, useEffect, useCallback } from "react";
import type { FileItem, FolderItem, BreadcrumbItem } from "@/types";

export function useFiles(folderId: string | null) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: null, name: "Mis Archivos" },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (folderId) params.set("folderId", folderId);

      const folderParams = new URLSearchParams();
      if (folderId) folderParams.set("parentId", folderId);

      const breadcrumbParams = new URLSearchParams();
      breadcrumbParams.set("breadcrumbs", folderId || "");

      const [filesRes, foldersRes, breadcrumbsRes] = await Promise.all([
        fetch(`/api/files?${params}`),
        fetch(`/api/folders?${folderParams}`),
        fetch(`/api/folders?${breadcrumbParams}`),
      ]);

      if (!filesRes.ok || !foldersRes.ok) {
        throw new Error("Error al cargar archivos");
      }

      setFiles(await filesRes.json());
      setFolders(await foldersRes.json());
      if (breadcrumbsRes.ok) {
        setBreadcrumbs(await breadcrumbsRes.json());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }, [folderId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const deleteFile = useCallback(
    async (fileId: string) => {
      if (!confirm("¿Estás seguro de que quieres eliminar este archivo?")) return;

      try {
        const res = await fetch(`/api/files/${fileId}`, { method: "DELETE" });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Error al eliminar");
        }
        await refresh();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Error al eliminar");
      }
    },
    [refresh]
  );

  const deleteFolder = useCallback(
    async (id: string) => {
      if (!confirm("¿Estás seguro de que quieres eliminar esta carpeta?")) return;

      try {
        const res = await fetch(`/api/folders?id=${id}`, { method: "DELETE" });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Error al eliminar");
        }
        await refresh();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Error al eliminar");
      }
    },
    [refresh]
  );

  const downloadFile = useCallback((fileId: string) => {
    window.open(`/api/files/${fileId}/download`, "_blank");
  }, []);

  const renameFile = useCallback(
    async (fileId: string, name: string) => {
      const res = await fetch(`/api/files/${fileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al renombrar archivo");
      }

      await refresh();
    },
    [refresh]
  );

  const renameFolder = useCallback(
    async (id: string, name: string) => {
      const res = await fetch("/api/folders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al renombrar carpeta");
      }

      await refresh();
    },
    [refresh]
  );

  return {
    files,
    folders,
    breadcrumbs,
    loading,
    error,
    refresh,
    deleteFile,
    deleteFolder,
    downloadFile,
    renameFile,
    renameFolder,
  };
}
