interface StoragePoint {
  date: string;
  storageBytes: string;
}

interface StorageChartProps {
  points: StoragePoint[];
}

function formatBytesShort(bytesStr: string): string {
  const bytes = Number(bytesStr);
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`;
}

export default function StorageChart({ points }: StorageChartProps) {
  const maxValue = Math.max(...points.map((point) => Number(point.storageBytes)), 1);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Espacio usado vs tiempo</h2>
        <p className="text-sm text-gray-500">Últimos 7 días</p>
      </div>
      <div className="flex h-64 items-end gap-3">
        {points.map((point) => {
          const height = Math.max((Number(point.storageBytes) / maxValue) * 100, 3);
          return (
            <div key={point.date} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-xs text-gray-400">{formatBytesShort(point.storageBytes)}</span>
              <div className="relative flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-xl bg-gradient-to-t from-primary-600 to-primary-400"
                  style={{ height: `${height}%` }}
                  title={`${point.date}: ${formatBytesShort(point.storageBytes)}`}
                />
              </div>
              <span className="text-xs text-gray-500">
                {new Date(`${point.date}T00:00:00`).toLocaleDateString("es-ES", {
                  day: "2-digit",
                  month: "short",
                })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
