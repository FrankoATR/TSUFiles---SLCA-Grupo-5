export interface FileItem {
  id: string;
  originalName: string;
  mimeType: string;
  extension: string;
  size: string;
  encryptedSize: string;
  checksum: string;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
  path: string;
  createdAt: string;
  updatedAt: string;
  _count?: { files: number; children: number };
}

export interface BreadcrumbItem {
  id: string | null;
  name: string;
}

export interface UserDashboardMetrics {
  totalStorageBytes: string;
  totalFiles: number;
  uploadsLast7Days: number;
  usageSecondsLast7Days: number;
  recentActivity: AuditLogEntry[];
  storageByDay: {
    date: string;
    storageBytes: string;
  }[];
}

export interface AuditLogEntry {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface ApiError {
  error: string;
  details?: unknown;
}
