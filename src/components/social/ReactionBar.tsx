"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { useGuestStore } from "@/store";
import { REACTION_EMOJI, REACTION_LABELS, type ReactionCounts } from "@/types";
import type { ReactionType } from "@prisma/client";
import { cn } from "@/lib/utils";

const REACTION_TYPES: ReactionType[] = ["HEART", "THUMBS_UP", "LAUGH", "WOW", "FIRE"];

interface ReactionBarProps {
  postId: string;
}

export function ReactionBar({ postId }: ReactionBarProps) {
  const { data: session } = useSession();
  const { guestId } = useGuestStore();
  const [counts, setCounts] = useState<ReactionCounts>({
    HEART: 0,
    THUMBS_UP: 0,
    LAUGH: 0,
    WOW: 0,
    FIRE: 0,
  });
  const [userReactions, setUserReactions] = useState<ReactionType[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({ postId });
    if (!session?.user) params.set("guestId", guestId);
    fetch(`/api/reactions?${params}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          setCounts(json.data.counts);
          setUserReactions(json.data.userReactions);
        }
      })
      .catch(() => {});
  }, [postId, session, guestId]);

  async function toggle(type: ReactionType) {
    if (loading) return;
    setLoading(type);
    try {
      const res = await fetch("/api/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          type,
          guestId: session?.user ? undefined : guestId,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setCounts(json.data.counts);
        setUserReactions(json.data.userReactions);
      }
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {REACTION_TYPES.map((type) => {
        const active = userReactions.includes(type);
        const count = counts[type];
        return (
          <motion.button
            key={type}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => toggle(type)}
            disabled={loading === type}
            title={REACTION_LABELS[type]}
            className={cn(
              "flex items-center gap-1 px-3 py-1.5 comic-border rounded-full text-sm transition-colors",
              active
                ? "bg-snoopy-yellow shadow-comic-sm"
                : "bg-white hover:bg-snoopy-yellow-soft"
            )}
          >
            <span>{REACTION_EMOJI[type]}</span>
            {count > 0 && <span className="font-display font-semibold">{count}</span>}
          </motion.button>
        );
      })}
    </div>
  );
}
