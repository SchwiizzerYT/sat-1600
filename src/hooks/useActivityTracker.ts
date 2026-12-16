"use client";

import { useCallback, useEffect, useRef } from "react";

interface HeartbeatOptions {
  enabled: boolean;
  currentTarget: string;
  intervalMs?: number;
}

export function useActivityTracker({
  enabled,
  currentTarget,
  intervalMs = 20000,
}: HeartbeatOptions) {
  const targetRef = useRef(currentTarget);
  targetRef.current = currentTarget;

  const sendHeartbeat = useCallback(
    async (payload?: {
      currentTarget?: string;
      action?: string;
      detail?: string;
      xpDelta?: number;
    }) => {
      if (!enabled) return;
      try {
        await fetch("/api/activity/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentTarget: payload?.currentTarget ?? targetRef.current,
            action: payload?.action,
            detail: payload?.detail,
            xpDelta: payload?.xpDelta,
          }),
        });
      } catch {
        // Ignore transient network errors
      }
    },
    [enabled]
  );

  // Send immediate heartbeat when currentTarget changes
  useEffect(() => {
    if (!enabled) return;
    void sendHeartbeat({ currentTarget });
  }, [enabled, currentTarget, sendHeartbeat]);

  // Periodic presence heartbeat
  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => {
      void sendHeartbeat();
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [enabled, intervalMs, sendHeartbeat]);

  return { sendHeartbeat };
}
