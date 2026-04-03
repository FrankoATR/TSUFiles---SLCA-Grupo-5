describe("Analytics - Metrics Computation", () => {
  function formatStorage(bytesStr: string): string {
    const bytes = parseInt(bytesStr, 10);
    if (bytes === 0 || isNaN(bytes)) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }

  describe("Storage formatting for dashboard", () => {
    it("should format zero bytes", () => {
      expect(formatStorage("0")).toBe("0 B");
    });

    it("should format bytes", () => {
      expect(formatStorage("512")).toBe("512 B");
    });

    it("should format kilobytes", () => {
      expect(formatStorage("1024")).toBe("1 KB");
    });

    it("should format megabytes", () => {
      expect(formatStorage("1048576")).toBe("1 MB");
    });

    it("should format gigabytes", () => {
      expect(formatStorage("1073741824")).toBe("1 GB");
    });

    it("should format with decimals", () => {
      expect(formatStorage("1536")).toBe("1.5 KB");
    });

    it("should handle large values (terabytes)", () => {
      expect(formatStorage("1099511627776")).toBe("1 TB");
    });
  });

  describe("Uploads per day aggregation", () => {
    function aggregateByDay(
      uploads: { createdAt: string }[]
    ): { date: string; count: number }[] {
      const map = new Map<string, number>();
      for (const u of uploads) {
        const date = u.createdAt.split("T")[0];
        map.set(date, (map.get(date) || 0) + 1);
      }
      return Array.from(map.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => b.date.localeCompare(a.date));
    }

    it("should aggregate uploads by day", () => {
      const uploads = [
        { createdAt: "2026-04-03T10:00:00Z" },
        { createdAt: "2026-04-03T15:00:00Z" },
        { createdAt: "2026-04-02T08:00:00Z" },
      ];

      const result = aggregateByDay(uploads);
      expect(result).toEqual([
        { date: "2026-04-03", count: 2 },
        { date: "2026-04-02", count: 1 },
      ]);
    });

    it("should handle empty uploads", () => {
      expect(aggregateByDay([])).toEqual([]);
    });

    it("should handle single upload", () => {
      const result = aggregateByDay([{ createdAt: "2026-04-01T12:00:00Z" }]);
      expect(result).toEqual([{ date: "2026-04-01", count: 1 }]);
    });
  });
});
