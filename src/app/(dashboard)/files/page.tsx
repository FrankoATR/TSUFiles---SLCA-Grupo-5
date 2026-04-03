"use client";

import { useState } from "react";
import { useFiles } from "@/hooks/use-files";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import FileList from "@/components/files/file-list";
import UploadButton from "@/components/files/upload-button";
import CreateFolderModal from "@/components/files/create-folder-modal";
import FileDetailsModal from "@/components/files/file-details-modal";
import RenameItemModal from "@/components/files/rename-item-modal";

type RenameTarget = {
  id: string;
  name: string;
  type: "file" | "folder";
};

export default function FilesPage() {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [detailsFileId, setDetailsFileId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<RenameTarget | null>(null);

  const {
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
  } = useFiles(currentFolderId);

  const handleFileAction = (
    action: "details" | "download" | "rename" | "delete",
    fileId: string
  ) => {
    switch (action) {
      case "details":
        setDetailsFileId(fileId);
        break;
      case "download":
        downloadFile(fileId);
        break;
      case "rename": {
        const file = files.find((item) => item.id === fileId);
        if (file) {
          setRenameTarget({ id: file.id, name: file.originalName, type: "file" });
        }
        break;
      }
      case "delete":
        deleteFile(fileId);
        break;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Breadcrumbs
          items={breadcrumbs}
          onNavigate={(id) => setCurrentFolderId(id)}
        />
        <div className="flex items-center gap-2">
          <CreateFolderModal
            parentId={currentFolderId}
            onCreated={refresh}
          />
          <UploadButton
            folderId={currentFolderId}
            onUploadComplete={refresh}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* File list */}
      <div className="bg-white rounded-xl border border-gray-200">
        <FileList
          files={files}
          folders={folders}
          loading={loading}
          onFolderClick={(id) => setCurrentFolderId(id)}
          onFileAction={handleFileAction}
          onFolderRename={(id) => {
            const folder = folders.find((item) => item.id === id);
            if (folder) {
              setRenameTarget({ id: folder.id, name: folder.name, type: "folder" });
            }
          }}
          onFolderDelete={deleteFolder}
        />
      </div>

      {/* Details Modal */}
      <FileDetailsModal
        fileId={detailsFileId}
        open={!!detailsFileId}
        onClose={() => setDetailsFileId(null)}
        onDownload={downloadFile}
        onDelete={deleteFile}
      />

      <RenameItemModal
        open={!!renameTarget}
        title={renameTarget?.type === "folder" ? "Renombrar carpeta" : "Renombrar archivo"}
        initialName={renameTarget?.name || ""}
        onClose={() => setRenameTarget(null)}
        onConfirm={async (name) => {
          if (!renameTarget) return;

          if (renameTarget.type === "folder") {
            await renameFolder(renameTarget.id, name);
          } else {
            await renameFile(renameTarget.id, name);
          }
        }}
      />
    </div>
  );
}
