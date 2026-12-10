"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { SpkPayload } from "@/lib/types";

interface SpkDataContextValue {
  data: SpkPayload | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refreshSpk: (options?: { silent?: boolean }) => Promise<SpkPayload | null>;
}

const SpkDataContext = createContext<SpkDataContextValue | null>(null);

export function SpkDataProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<SpkPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dataRef = useRef<SpkPayload | null>(null);
  const inFlightRef = useRef<Promise<SpkPayload | null> | null>(null);

  const refreshSpk = useCallback(
    async (options?: { silent?: boolean }): Promise<SpkPayload | null> => {
      if (inFlightRef.current) {
        return inFlightRef.current;
      }

      const promise = (async () => {
        const hasData = dataRef.current !== null;
        if (!hasData && !options?.silent) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        try {
          const res = await fetch("/api/admin/state", { cache: "no-store" });
          const json = (await res.json()) as SpkPayload & { error?: string };
          if (res.status === 401) {
            router.replace("/admin/login");
            return null;
          }
          if (!res.ok) {
            throw new Error(json.error || "Gagal memuat data SPK.");
          }
          dataRef.current = json;
          setData(json);
          setError(null);
          return json;
        } catch (err) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
          return null;
        } finally {
          setLoading(false);
          setRefreshing(false);
          inFlightRef.current = null;
        }
      })();

      inFlightRef.current = promise;
      return promise;
    },
    [router]
  );

  useEffect(() => {
    void refreshSpk();
  }, [refreshSpk]);

  const value = useMemo<SpkDataContextValue>(
    () => ({
      data,
      loading,
      refreshing,
      error,
      refreshSpk,
    }),
    [data, loading, refreshing, error, refreshSpk]
  );

  return (
    <SpkDataContext.Provider value={value}>{children}</SpkDataContext.Provider>
  );
}

export function useSpkData(): SpkDataContextValue {
  const ctx = useContext(SpkDataContext);
  if (!ctx) {
    throw new Error("useSpkData harus digunakan di dalam SpkDataProvider.");
  }
  return ctx;
}
