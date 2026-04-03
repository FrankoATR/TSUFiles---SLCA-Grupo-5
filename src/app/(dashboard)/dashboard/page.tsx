"use client";

import { useEffect, useState } from "react";
import type { UserDashboardMetrics } from "@/types";
import Spinner from "@/components/ui/spinner";
import OverviewCards from "@/components/dashboard/overview-cards";
import StorageChart from "@/components/dashboard/storage-chart";
import RecentActivity from "@/components/dashboard/recent-activity";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<UserDashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/metrics")
      .then(async (response) => {
        if (!response.ok) {
          const payload = await response.json().catch(() => null);
          throw new Error(payload?.error || "No se pudo cargar el dashboard");
        }
        return response.json();
      })
      .then((data) => setMetrics(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!metrics) return null;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Tu dashboard</h2>
        <p className="mt-1 text-gray-500">
          Resumen de almacenamiento, actividad reciente y evolución de uso.
        </p>
      </div>

      <OverviewCards
        totalStorageBytes={metrics.totalStorageBytes}
        totalFiles={metrics.totalFiles}
        uploadsLast7Days={metrics.uploadsLast7Days}
        usageSecondsLast7Days={metrics.usageSecondsLast7Days}
      />

      <StorageChart points={metrics.storageByDay} />
      <RecentActivity entries={metrics.recentActivity} />
    </div>
  );
}
