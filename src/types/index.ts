import type { ReactionType, Role, PostStatus } from "@prisma/client";

export type { ReactionType, Role, PostStatus };

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PostWithStats {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  images: string[];
  status: PostStatus;
  publishedAt: Date | null;
  viewCount: number;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    name: string | null;
    image: string | null;
    profile: {
      displayName: string;
      avatar: string | null;
    } | null;
  };
  _count: {
    comments: number;
    likes: number;
    reactions: number;
  };
}

export interface CommentWithReplies {
  id: string;
  content: string;
  postId: string;
  userId: string | null;
  guestName: string | null;
  guestId: string | null;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
  replies: CommentWithReplies[];
}

export interface ReactionCounts {
  HEART: number;
  THUMBS_UP: number;
  LAUGH: number;
  WOW: number;
  FIRE: number;
}

export interface DashboardStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalComments: number;
  totalLikes: number;
  totalReactions: number;
  totalViews: number;
}

export interface AuthorProfile {
  id: string;
  userId: string;
  displayName: string;
  bio: string;
  avatar: string | null;
  banner: string | null;
  website: string | null;
  location: string | null;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    role: Role;
  };
}

export interface SiteStats {
  postCount: number;
  likeCount: number;
  commentCount: number;
}

export const REACTION_EMOJI: Record<ReactionType, string> = {
  HEART: "❤️",
  THUMBS_UP: "👍",
  LAUGH: "😂",
  WOW: "😮",
  FIRE: "🔥",
};

export const REACTION_LABELS: Record<ReactionType, string> = {
  HEART: "Amor",
  THUMBS_UP: "Curtir",
  LAUGH: "Risada",
  WOW: "Uau",
  FIRE: "Fogo",
};

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role: Role;
}

declare module "next-auth" {
  interface User {
    role?: Role;
  }
  interface Session {
    user: SessionUser;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}
