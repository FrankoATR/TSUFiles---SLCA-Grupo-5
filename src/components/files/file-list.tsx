"use client";

import type { FileItem, FolderItem } from "@/types";
import FileRow from "./file-row";
import EmptyState from "@/components/ui/empty-state";
import Spinner from "@/components/ui/spinner";
import { DocumentIcon } from "@heroicons/react/24/outline";

interface FileListProps {
  files: FileItem[];
  folders: FolderItem[];
  loading: boolean;
  onFolderClick: (folderId: string) => void;
  onFileAction: (action: "details" | "download" | "rename" | "delete", fileId: string) => void;
  onFolderRename: (folderId: string) => void;
  onFolderDelete: (folderId: string) => void;
}

export default function FileList({
  files,
  folders,
  loading,
  onFolderClick,
  onFileAction,
  onFolderRename,
  onFolderDelete,
}: FileListProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (folders.length === 0 && files.length === 0) {
    return (
      <EmptyState
        icon={<DocumentIcon className="w-16 h-16" />}
        title="No hay archivos aquí"
        description="Sube un archivo o crea una carpeta para comenzar"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 text-left">
            <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
              Nombre
            </th>
            <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
              Tipo
            </th>
            <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
              Tamaño
            </th>
            <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">
              Modificado
            </th>
            <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-right">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {folders.map((folder) => (
            <FileRow
              key={`folder-${folder.id}`}
              type="folder"
              id={folder.id}
              name={folder.name}
              mimeType="folder"
              size={null}
              updatedAt={folder.updatedAt}
              itemCount={
                (folder._count?.files || 0) + (folder._count?.children || 0)
              }
              onClick={() => onFolderClick(folder.id)}
              onRename={() => onFolderRename(folder.id)}
              onDelete={() => onFolderDelete(folder.id)}
            />
          ))}
          {files.map((file) => (
            <FileRow
              key={`file-${file.id}`}
              type="file"
              id={file.id}
              name={file.originalName}
              mimeType={file.mimeType}
              size={file.size}
              updatedAt={file.updatedAt}
              onClick={() => onFileAction("details", file.id)}
              onDownload={() => onFileAction("download", file.id)}
              onRename={() => onFileAction("rename", file.id)}
              onDelete={() => onFileAction("delete", file.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
