"use client";

import { useState, useEffect } from "react";

// Module-level cache so we only load WASM once
let sqlJsCache: unknown = null;
let sqlJsLoadingPromise: Promise<unknown> | null = null;

export function useSqlJs() {
  const [sqlJs, setSqlJs] = useState<unknown>(sqlJsCache);
  const [loading, setLoading] = useState(!sqlJsCache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sqlJsCache) {
      setSqlJs(sqlJsCache);
      setLoading(false);
      return;
    }
    if (!sqlJsLoadingPromise) {
      sqlJsLoadingPromise = import("sql.js").then((mod) => {
        const initFn = mod.default ?? mod;
        return (initFn as (config: unknown) => Promise<unknown>)({
          locateFile: () => "/sql-wasm.wasm",
        });
      });
    }
    sqlJsLoadingPromise
      .then((instance) => {
        sqlJsCache = instance;
        setSqlJs(instance);
        setLoading(false);
      })
      .catch((err) => {
        setError(String(err));
        setLoading(false);
      });
  }, []);

  return { sqlJs, loading, error };
}
