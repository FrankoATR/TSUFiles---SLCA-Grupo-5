interface OverviewCardsProps {
  totalStorageBytes: string;
  totalFiles: number;
  uploadsLast7Days: number;
  usageSecondsLast7Days: number;
}

function formatBytes(bytesStr: string): string {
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

function formatDuration(seconds: number): string {
  if (!seconds) return "0 min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours === 0) return `${minutes} min`;
  return `${hours}h ${minutes}m`;
}

export default function OverviewCards({
  totalStorageBytes,
  totalFiles,
  uploadsLast7Days,
  usageSecondsLast7Days,
}: OverviewCardsProps) {
  const cards = [
    { label: "Espacio usado", value: formatBytes(totalStorageBytes) },
    { label: "Archivos activos", value: totalFiles.toString() },
    { label: "Subidas en 7 días", value: uploadsLast7Days.toString() },
    { label: "Uso web 7 días", value: formatDuration(usageSecondsLast7Days) },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">{card.label}</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
