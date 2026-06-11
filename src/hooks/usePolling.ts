"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CommentWithReplies } from "@/types";
import type { ApiResponse } from "@/types";

export function usePolling<T>(
  fetcher: () => Promise<T>,
  intervalMs = 5000,
  enabled = true
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const refresh = useCallback(async () => {
    try {
      const result = await fetcherRef.current();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    refresh();
    const id = setInterval(refresh, intervalMs);
    return () => clearInterval(id);
  }, [refresh, intervalMs, enabled]);

  return { data, loading, error, refresh };
}

export function useCommentsPolling(postId: string, intervalMs = 5000) {
  return usePolling<CommentWithReplies[]>(async () => {
    const res = await fetch(`/api/comments?postId=${postId}`);
    const json: ApiResponse<CommentWithReplies[]> = await res.json();
    if (!json.success || !json.data) {
      throw new Error(json.error || "Erro ao carregar comentários");
    }
    return json.data;
  }, intervalMs);
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
