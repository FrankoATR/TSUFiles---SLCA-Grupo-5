"use client";

import {
  FolderIcon,
  DocumentIcon,
  PhotoIcon,
  FilmIcon,
  MusicalNoteIcon,
  DocumentTextIcon,
  ArchiveBoxIcon,
  CodeBracketIcon,
} from "@heroicons/react/24/outline";
import FileActions from "./file-actions";

interface FileRowProps {
  type: "file" | "folder";
  id: string;
  name: string;
  mimeType: string;
  size: string | null;
  updatedAt: string;
  itemCount?: number;
  onClick?: () => void;
  onDownload?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
}

function getFileIcon(mimeType: string) {
  if (mimeType === "folder") return <FolderIcon className="w-5 h-5 text-primary-500" />;
  if (mimeType.startsWith("image/")) return <PhotoIcon className="w-5 h-5 text-green-500" />;
  if (mimeType.startsWith("video/")) return <FilmIcon className="w-5 h-5 text-purple-500" />;
  if (mimeType.startsWith("audio/")) return <MusicalNoteIcon className="w-5 h-5 text-pink-500" />;
  if (mimeType.includes("pdf") || mimeType.includes("document") || mimeType.includes("text"))
    return <DocumentTextIcon className="w-5 h-5 text-red-500" />;
  if (mimeType.includes("zip") || mimeType.includes("tar") || mimeType.includes("compress"))
    return <ArchiveBoxIcon className="w-5 h-5 text-yellow-600" />;
  if (mimeType.includes("javascript") || mimeType.includes("json") || mimeType.includes("xml"))
    return <CodeBracketIcon className="w-5 h-5 text-orange-500" />;
  return <DocumentIcon className="w-5 h-5 text-gray-400" />;
}

function formatSize(sizeStr: string | null): string {
  if (!sizeStr) return "-";
  const bytes = parseInt(sizeStr, 10);
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getMimeLabel(mimeType: string): string {
  if (mimeType === "folder") return "Carpeta";
  const parts = mimeType.split("/");
  return parts[1]?.toUpperCase() || parts[0];
}

export default function FileRow({
  type,
  id,
  name,
  mimeType,
  size,
  updatedAt,
  itemCount,
  onClick,
  onDownload,
  onRename,
  onDelete,
}: FileRowProps) {
  return (
    <tr
      className="hover:bg-gray-50 transition-colors group"
      role="row"
    >
      <td className="px-4 py-3">
        <button
          onClick={onClick}
          className="flex items-center gap-3 text-left w-full"
        >
          {getFileIcon(mimeType)}
          <span className="text-sm font-medium text-gray-900 truncate max-w-xs">
            {name}
          </span>
          {type === "folder" && itemCount !== undefined && (
            <span className="text-xs text-gray-400">
              ({itemCount} elemento{itemCount !== 1 ? "s" : ""})
            </span>
          )}
        </button>
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 hidden sm:table-cell">
        {getMimeLabel(mimeType)}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">
        {type === "folder" ? "-" : formatSize(size)}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 hidden lg:table-cell">
        {formatDate(updatedAt)}
      </td>
      <td className="px-4 py-3 text-right">
        <FileActions
          type={type}
          fileId={id}
          onDetails={type === "file" ? onClick : undefined}
          onDownload={onDownload}
          onRename={onRename}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}
