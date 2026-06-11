"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Reply } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCommentsPolling } from "@/hooks/usePolling";
import { useGuestStore } from "@/store";
import { formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { LoadingSpinner } from "@/components/ui/Loading";
import type { CommentWithReplies } from "@/types";

interface CommentSectionProps {
  postId: string;
}

function CommentItem({
  comment,
  postId,
  onReply,
  depth = 0,
}: {
  comment: CommentWithReplies;
  postId: string;
  onReply: () => void;
  depth?: number;
}) {
  const [showReply, setShowReply] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { data: session } = useSession();
  const { guestId, guestName, setGuestName } = useGuestStore();

  const authorName = comment.user?.name || comment.guestName || "Visitante";

  async function submitReply() {
    if (!replyContent.trim()) return;
    setSubmitting(true);
    try {
      await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          content: replyContent,
          parentId: comment.id,
          guestId: session?.user ? undefined : guestId,
          guestName: session?.user?.name || guestName,
        }),
      });
      setReplyContent("");
      setShowReply(false);
      onReply();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={depth > 0 ? "ml-4 md:ml-8 mt-3" : "mt-4"}
    >
      <div className="speech-bubble">
        <div className="flex items-start gap-3">
          <span className="text-2xl shrink-0">{comment.user?.image ? "👤" : "🐾"}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-display font-semibold text-sm">{authorName}</span>
              <span className="text-xs text-gray-500">{formatRelativeTime(comment.createdAt)}</span>
            </div>
            <p className="text-sm md:text-base break-words">{comment.content}</p>
            {depth < 2 && (
              <button
                onClick={() => setShowReply(!showReply)}
                className="mt-2 text-xs font-display font-semibold text-snoopy-red flex items-center gap-1 hover:underline"
              >
                <Reply className="w-3 h-3" /> Responder
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showReply && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 ml-8 space-y-2 overflow-hidden"
          >
            {!session?.user && (
              <Input
                placeholder="Seu nome"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            )}
            <Textarea
              placeholder="Escreva uma resposta..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              rows={2}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={submitReply} loading={submitting}>
                <Send className="w-3 h-3" /> Enviar
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowReply(false)}>
                Cancelar
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          postId={postId}
          onReply={onReply}
          depth={depth + 1}
        />
      ))}
    </motion.div>
  );
}

export function CommentSection({ postId }: CommentSectionProps) {
  const { data: session } = useSession();
  const { guestId, guestName, setGuestName } = useGuestStore();
  const { data: comments, loading, refresh } = useCommentsPolling(postId);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitComment() {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          content,
          guestId: session?.user ? undefined : guestId,
          guestName: session?.user?.name || guestName,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setContent("");
        refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-8">
      <h3 className="font-display font-bold text-xl mb-4 flex items-center gap-2">
        💬 Comentários
        {comments && <span className="text-sm font-normal text-gray-500">({comments.length})</span>}
      </h3>

      <div className="comic-card p-4 md:p-6 mb-6">
        {!session?.user && (
          <div className="mb-3">
            <Input
              label="Seu nome"
              placeholder="Como podemos te chamar?"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
          </div>
        )}
        <Textarea
          placeholder="Deixe seu comentário..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <div className="mt-3 flex justify-end">
          <Button onClick={submitComment} loading={submitting}>
            <Send className="w-4 h-4" /> Comentar
          </Button>
        </div>
      </div>

      {loading && !comments ? (
        <LoadingSpinner />
      ) : (
        <div>
          {comments?.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Nenhum comentário ainda. Seja o primeiro! 🐾
            </p>
          )}
          {comments?.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              onReply={refresh}
            />
          ))}
        </div>
      )}
    </section>
  );
}
