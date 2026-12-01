
import { useEffect, useState } from "react";
import type { SilverRate } from "../types/silver";

// Use the configured backend URL, or Vite's /api proxy locally.
// Local development uses NestJS.
// Netlify production uses the existing Netlify Function.
const API_URL = "/.netlify/functions/silver-rate";

const REFRESH_INTERVAL = 5 * 60 * 1000;

export function useSilverRate(enabled = false) {
  const [rate, setRate] = useState<SilverRate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setRate(null);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    let fetching = false;

    const fetchRate = async () => {
      if (fetching || controller.signal.aborted) return;

      fetching = true;
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(API_URL, {
          signal: controller.signal,
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Silver API failed: ${response.status}`
          );
        }

        const data: SilverRate = await response.json();

        if (
          data.price == null ||
          !Number.isFinite(data.price) ||
          data.price <= 0
        ) {
          throw new Error("Invalid silver rate received");
        }

        if (!controller.signal.aborted) {
          setRate(data);
          setError(null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Silver rate currently unavailable"
          );
        }
      } finally {
        fetching = false;

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchRate();

    const interval = window.setInterval(
      fetchRate,
      REFRESH_INTERVAL
    );

    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [enabled]);

  return {
    rate: enabled ? rate : null,
    loading: enabled && loading,
    error: enabled ? error : null,
  };
}