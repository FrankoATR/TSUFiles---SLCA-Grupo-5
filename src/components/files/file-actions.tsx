"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import {
  EllipsisVerticalIcon,
  InformationCircleIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";

interface FileActionsProps {
  type: "file" | "folder";
  fileId: string;
  onDetails?: () => void;
  onDownload?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
}

export default function FileActions({
  type,
  onDetails,
  onDownload,
  onRename,
  onDelete,
}: FileActionsProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;

    const updatePosition = () => {
      if (!buttonRef.current) return;

      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 192;
      const estimatedMenuHeight = type === "file" ? 172 : 96;
      const gap = 8;
      const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12));
      const shouldOpenUp = rect.bottom + gap + estimatedMenuHeight > window.innerHeight - 12;
      const top = shouldOpenUp
        ? Math.max(12, rect.top - estimatedMenuHeight - gap)
        : rect.bottom + gap;

      setMenuStyle({ top, left });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, type]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedMenu = menuRef.current?.contains(target);
      const clickedButton = buttonRef.current?.contains(target);

      if (!clickedMenu && !clickedButton) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const menu = open && mounted
    ? createPortal(
        <div
          ref={menuRef}
          className="fixed w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-[100]"
          style={{ top: menuStyle.top, left: menuStyle.left }}
        >
          {type === "file" && onDetails && (
            <button
              onClick={() => { onDetails(); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <InformationCircleIcon className="w-4 h-4" />
              Ver detalles
            </button>
          )}
          {type === "file" && onDownload && (
            <button
              onClick={() => { onDownload(); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Descargar
            </button>
          )}
          {onRename && (
            <button
              onClick={() => { onRename(); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <PencilSquareIcon className="w-4 h-4" />
              Renombrar
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => { onDelete(); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <TrashIcon className="w-4 h-4" />
              Eliminar
            </button>
          )}
        </div>,
        document.body
      )
    : null;

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        onClick={() => setOpen(!open)}
        className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        aria-label="Acciones"
      >
        <EllipsisVerticalIcon className="w-5 h-5" />
      </button>
      {menu}
    </div>
  );
}
