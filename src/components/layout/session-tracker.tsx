"use client";

import { useEffect } from "react";

export default function SessionTracker() {
  useEffect(() => {
    const ping = () => {
      void fetch("/api/session/ping", {
        method: "POST",
        keepalive: true,
      });
    };

    ping();
    const interval = window.setInterval(ping, 60_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        ping();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return null;
}
