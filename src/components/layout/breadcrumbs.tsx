"use client";

import { ChevronRightIcon, HomeIcon } from "@heroicons/react/24/solid";
import type { BreadcrumbItem } from "@/types";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (folderId: string | null) => void;
}

export default function Breadcrumbs({ items, onNavigate }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-1 text-sm" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <div key={item.id ?? "root"} className="flex items-center gap-1">
            {index > 0 && (
              <ChevronRightIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
            {isLast ? (
              <span className="font-medium text-gray-900 flex items-center gap-1">
                {index === 0 && <HomeIcon className="w-4 h-4" />}
                {item.name}
              </span>
            ) : (
              <button
                onClick={() => onNavigate(item.id)}
                className="text-primary-600 hover:text-primary-800 hover:underline flex items-center gap-1 transition-colors"
              >
                {index === 0 && <HomeIcon className="w-4 h-4" />}
                {item.name}
              </button>
            )}
          </div>
        );
      })}
    </nav>
  );
}
