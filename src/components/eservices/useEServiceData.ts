/**
 * OpenITA — Shared hook for e-service data fetching.
 *
 * Eliminates the duplicated fetch / loading / error / empty pattern
 * repeated across TaxServicePage, PermitServicePage, LicenseServicePage,
 * and CertificateServicePage.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";

export interface UseEServiceDataResult<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

/**
 * Fetch a JSON array from an API route, with automatic loading / error state.
 * Automatically attaches the session JWT if the user is signed in.
 *
 * @param apiPath  The endpoint path, e.g. "/api/v1/tax/assessments"
 */
export function useEServiceData<T = Record<string, unknown>>(
  apiPath: string,
): UseEServiceDataResult<T> {
  const { data: session } = useSession();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Extract token to a stable primitive for the useCallback dependency
  const token = session?.session?.token ?? null;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch(apiPath, { headers });
      if (res.status === 401) {
        setError("Please sign in to view this data");
        setLoading(false);
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json.data ?? []);
      } else {
        setError(json.error || "Failed to load");
      }
    } catch {
      setError("Connection failed");
    }
    setLoading(false);
  }, [apiPath, token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard data-fetching pattern
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refresh: fetchData };
}
