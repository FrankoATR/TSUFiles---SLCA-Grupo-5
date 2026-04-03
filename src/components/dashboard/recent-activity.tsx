import type { AuditLogEntry } from "@/types";

interface RecentActivityProps {
  entries: AuditLogEntry[];
}

function buildActivityMessage(entry: AuditLogEntry): string {
  const metadata = entry.metadata as Record<string, string | number | null | undefined>;
  const target = metadata.originalName || metadata.name || entry.entityType.toLowerCase();

  switch (entry.action) {
    case "UPLOAD":
      return `Subiste ${target}`;
    case "DOWNLOAD":
      return `Descargaste ${target}`;
    case "DELETE":
      return `Eliminaste ${target}`;
    case "CREATE":
      return `Creaste ${target}`;
    case "LOGIN":
      return "Iniciaste sesión";
    case "LOGOUT":
      return "Cerraste sesión";
    default:
      return `${entry.action} ${target}`;
  }
}

export default function RecentActivity({ entries }: RecentActivityProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Movimientos recientes</h2>
        <p className="text-sm text-gray-500">Tus últimas acciones dentro de la plataforma</p>
      </div>
      <div className="space-y-3">
        {entries.length === 0 ? (
          <p className="text-sm text-gray-500">Aún no hay movimientos registrados.</p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="rounded-xl bg-gray-50 px-4 py-3">
              <p className="text-sm font-medium text-gray-900">{buildActivityMessage(entry)}</p>
              <p className="mt-1 text-xs text-gray-500">
                {new Date(entry.createdAt).toLocaleString("es-ES")}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
