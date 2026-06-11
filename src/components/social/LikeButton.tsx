"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useGuestStore } from "@/store";
import { cn } from "@/lib/utils";

interface LikeButtonProps {
  postId: string;
  initialCount?: number;
  initialLiked?: boolean;
}

export function LikeButton({ postId, initialCount = 0, initialLiked = false }: LikeButtonProps) {
  const { data: session } = useSession();
  const { guestId } = useGuestStore();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams({ postId });
    if (!session?.user) params.set("guestId", guestId);
    fetch(`/api/likes?${params}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          setLiked(json.data.liked);
          setCount(json.data.count);
        }
      })
      .catch(() => {});
  }, [postId, session, guestId]);

  async function handleLike() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          guestId: session?.user ? undefined : guestId,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setLiked(json.data.liked);
        setCount(json.data.count);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={handleLike}
      disabled={loading}
      className={cn(
        "flex items-center gap-2 px-4 py-2 comic-border rounded-full transition-colors",
        liked ? "bg-snoopy-red-soft text-white" : "bg-white hover:bg-snoopy-pastel-pink"
      )}
    >
      <Heart className={cn("w-5 h-5", liked && "fill-current")} />
      <span className="font-display font-semibold">{count}</span>
    </motion.button>
  );
}
