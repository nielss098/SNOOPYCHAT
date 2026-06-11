"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { MessageCircle, Heart, Eye } from "lucide-react";
import { formatDate, truncate, stripHtml } from "@/lib/utils";
import type { PostWithStats } from "@/types";

interface PostCardProps {
  post: PostWithStats;
  index?: number;
}

export function PostCard({ post, index = 0 }: PostCardProps) {
  const excerpt =
    post.excerpt || truncate(stripHtml(post.content), 160);
  const authorName =
    post.author.profile?.displayName || post.author.name || "Autor";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="comic-card overflow-hidden"
    >
      <Link href={`/post/${post.slug}`}>
        {post.coverImage && (
          <div className="relative h-48 md:h-56 w-full overflow-hidden border-b-2 border-snoopy-black">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        )}
        <div className="p-5 md:p-6">
          <div className="flex items-center gap-2 mb-3">
            {post.author.profile?.avatar ? (
              <Image
                src={post.author.profile.avatar}
                alt={authorName}
                width={32}
                height={32}
                className="rounded-full comic-border"
              />
            ) : (
              <span className="text-2xl">🐕</span>
            )}
            <div>
              <p className="font-display font-semibold text-sm">{authorName}</p>
              {post.publishedAt && (
                <p className="text-xs text-gray-500">{formatDate(post.publishedAt)}</p>
              )}
            </div>
          </div>
          <h2 className="font-display font-bold text-xl md:text-2xl mb-2 hover:text-snoopy-red transition-colors">
            {post.title}
          </h2>
          <p className="text-gray-700 mb-4 line-clamp-3">{excerpt}</p>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <Heart className="w-4 h-4 text-snoopy-red" />
              {post._count.likes}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              {post._count.comments}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {post.viewCount}
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
