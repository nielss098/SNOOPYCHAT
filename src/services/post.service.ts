import { prisma } from "@/lib/prisma";
import type { PostStatus } from "@prisma/client";
import type { PostWithStats, DashboardStats, SiteStats } from "@/types";

const postInclude = {
  author: {
    select: {
      id: true,
      name: true,
      image: true,
      profile: {
        select: {
          displayName: true,
          avatar: true,
        },
      },
    },
  },
  _count: {
    select: {
      comments: true,
      likes: true,
      reactions: true,
    },
  },
} as const;

export async function getPublishedPosts(limit = 20, offset = 0): Promise<PostWithStats[]> {
  return prisma.post.findMany({
    where: { status: "PUBLISHED" },
    include: postInclude,
    orderBy: { publishedAt: "desc" },
    take: limit,
    skip: offset,
  }) as Promise<PostWithStats[]>;
}

export async function getPostBySlug(slug: string) {
  return prisma.post.findUnique({
    where: { slug },
    include: {
      ...postInclude,
      comments: {
        where: { parentId: null },
        include: {
          user: { select: { id: true, name: true, image: true } },
          replies: {
            include: {
              user: { select: { id: true, name: true, image: true } },
              replies: {
                include: {
                  user: { select: { id: true, name: true, image: true } },
                },
                orderBy: { createdAt: "asc" },
              },
            },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      likes: true,
      reactions: true,
    },
  });
}

export async function getAllPostsForAdmin(authorId: string) {
  return prisma.post.findMany({
    where: { authorId },
    include: postInclude,
    orderBy: { updatedAt: "desc" },
  });
}

export async function getPostById(id: string, authorId?: string) {
  return prisma.post.findFirst({
    where: {
      id,
      ...(authorId ? { authorId } : {}),
    },
    include: postInclude,
  });
}

export async function createPost(data: {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  images?: string[];
  status: PostStatus;
  authorId: string;
}) {
  const publishedAt = data.status === "PUBLISHED" ? new Date() : null;
  return prisma.post.create({
    data: {
      ...data,
      publishedAt,
    },
    include: postInclude,
  });
}

export async function updatePost(
  id: string,
  authorId: string,
  data: {
    title?: string;
    slug?: string;
    content?: string;
    excerpt?: string;
    coverImage?: string | null;
    images?: string[];
    status?: PostStatus;
  }
) {
  const existing = await prisma.post.findFirst({ where: { id, authorId } });
  if (!existing) return null;

  const publishedAt =
    data.status === "PUBLISHED" && existing.status !== "PUBLISHED"
      ? new Date()
      : existing.publishedAt;

  return prisma.post.update({
    where: { id },
    data: {
      ...data,
      publishedAt,
    },
    include: postInclude,
  });
}

export async function deletePost(id: string, authorId: string) {
  const existing = await prisma.post.findFirst({ where: { id, authorId } });
  if (!existing) return false;
  await prisma.post.delete({ where: { id } });
  return true;
}

export async function incrementViewCount(postId: string) {
  return prisma.post.update({
    where: { id: postId },
    data: { viewCount: { increment: 1 } },
  });
}

export async function getDashboardStats(authorId: string): Promise<DashboardStats> {
  const [posts, comments, likes, reactions, views] = await Promise.all([
    prisma.post.findMany({
      where: { authorId },
      select: { status: true, viewCount: true },
    }),
    prisma.comment.count({
      where: { post: { authorId } },
    }),
    prisma.like.count({
      where: { post: { authorId } },
    }),
    prisma.reaction.count({
      where: { post: { authorId } },
    }),
    prisma.post.aggregate({
      where: { authorId },
      _sum: { viewCount: true },
    }),
  ]);

  return {
    totalPosts: posts.length,
    publishedPosts: posts.filter((p) => p.status === "PUBLISHED").length,
    draftPosts: posts.filter((p) => p.status === "DRAFT").length,
    totalComments: comments,
    totalLikes: likes,
    totalReactions: reactions,
    totalViews: views._sum.viewCount ?? 0,
  };
}

export async function getPopularPosts(authorId: string, limit = 5) {
  return prisma.post.findMany({
    where: { authorId, status: "PUBLISHED" },
    include: postInclude,
    orderBy: [{ viewCount: "desc" }, { publishedAt: "desc" }],
    take: limit,
  });
}

export async function getRecentActivity(authorId: string, limit = 10) {
  const [recentComments, recentLikes] = await Promise.all([
    prisma.comment.findMany({
      where: { post: { authorId } },
      include: {
        post: { select: { title: true, slug: true } },
        user: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
    prisma.like.findMany({
      where: { post: { authorId } },
      include: {
        post: { select: { title: true, slug: true } },
        user: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
  ]);

  type Activity = {
    type: "comment" | "like";
    message: string;
    link: string;
    createdAt: Date;
  };

  const activities: Activity[] = [
    ...recentComments.map((c) => ({
      type: "comment" as const,
      message: `${c.guestName || c.user?.name || "Alguém"} comentou em "${c.post.title}"`,
      link: `/post/${c.post.slug}`,
      createdAt: c.createdAt,
    })),
    ...recentLikes.map((l) => ({
      type: "like" as const,
      message: `${l.user?.name || "Alguém"} curtiu "${l.post.title}"`,
      link: `/post/${l.post.slug}`,
      createdAt: l.createdAt,
    })),
  ];

  return activities
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export async function getSiteStats(): Promise<SiteStats> {
  const [postCount, likeCount, commentCount] = await Promise.all([
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.like.count(),
    prisma.comment.count(),
  ]);
  return { postCount, likeCount, commentCount };
}

export async function getAdminProfile(userId: string) {
  return prisma.profile.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
    },
  });
}

export async function upsertAdminProfile(
  userId: string,
  data: {
    displayName: string;
    bio?: string;
    avatar?: string | null;
    banner?: string | null;
    website?: string | null;
    location?: string | null;
  }
) {
  return prisma.profile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
        },
      },
    },
  });
}

export async function getAdminUser() {
  return prisma.user.findFirst({
    where: { role: "ADMIN" },
    include: { profile: true },
  });
}
