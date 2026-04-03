"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/ui/modal";
import Spinner from "@/components/ui/spinner";
import Button from "@/components/ui/button";
import {
  ShieldCheckIcon,
  DocumentIcon,
  CalendarIcon,
  ServerStackIcon,
} from "@heroicons/react/24/outline";

interface FileDetailsModalProps {
  fileId: string | null;
  open: boolean;
  onClose: () => void;
  onDownload: (id: string) => void;
  onDelete: (id: string) => void;
}

interface FileDetail {
  id: string;
  originalName: string;
  mimeType: string;
  extension: string;
  size: string;
  encryptedSize: string;
  checksum: string;
  createdAt: string;
  updatedAt: string;
}

function formatSize(sizeStr: string): string {
  const bytes = parseInt(sizeStr, 10);
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function FileDetailsModal({
  fileId,
  open,
  onClose,
  onDownload,
  onDelete,
}: FileDetailsModalProps) {
  const [file, setFile] = useState<FileDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!fileId || !open) return;
    setLoading(true);
    fetch(`/api/files/${fileId}`)
      .then((r) => r.json())
      .then((data) => setFile(data))
      .catch(() => setFile(null))
      .finally(() => setLoading(false));
  }, [fileId, open]);

  return (
    <Modal open={open} onClose={onClose} title="Detalles del Archivo">
      {loading && (
        <div className="flex justify-center py-8">
          <Spinner />
        </div>
      )}
      {!loading && file && (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <DocumentIcon className="w-10 h-10 text-primary-500 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-900 break-all">
                {file.originalName}
              </h3>
              <p className="text-sm text-gray-500">{file.mimeType}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500 text-xs">Tamaño original</p>
              <p className="font-medium">{formatSize(file.size)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500 text-xs">Tamaño cifrado</p>
              <p className="font-medium">{formatSize(file.encryptedSize)}</p>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-3 flex items-center gap-2">
            <ShieldCheckIcon className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-sm font-medium text-green-800">Cifrado AES-256-GCM</p>
              <p className="text-xs text-green-600">Archivo almacenado de forma segura</p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <CalendarIcon className="w-4 h-4" />
              <span>Creado: {new Date(file.createdAt).toLocaleString("es-ES")}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <ServerStackIcon className="w-4 h-4" />
              <span className="truncate text-xs font-mono">SHA-256: {file.checksum.substring(0, 16)}...</span>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onDownload(file.id)}
              className="flex-1"
            >
              Descargar
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => { onDelete(file.id); onClose(); }}
              className="flex-1"
            >
              Eliminar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
