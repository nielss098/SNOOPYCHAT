import { prisma } from "@/lib/prisma";
import type { ReactionType } from "@prisma/client";
import type { ReactionCounts } from "@/types";

export async function getCommentsByPostId(postId: string) {
  return prisma.comment.findMany({
    where: { postId, parentId: null },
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
  });
}

export async function createComment(data: {
  postId: string;
  content: string;
  userId?: string;
  guestName?: string;
  guestId?: string;
  parentId?: string;
}) {
  const comment = await prisma.comment.create({
    data,
    include: {
      user: { select: { id: true, name: true, image: true } },
      replies: true,
    },
  });

  const post = await prisma.post.findUnique({
    where: { id: data.postId },
    select: { authorId: true, title: true, slug: true },
  });

  if (post) {
    const authorName = data.guestName || "Um visitante";
    await prisma.notification.create({
      data: {
        userId: post.authorId,
        type: "comment",
        message: `${authorName} comentou em "${post.title}"`,
        link: `/post/${post.slug}`,
      },
    });
  }

  return comment;
}

export async function toggleLike(data: {
  postId: string;
  userId?: string;
  guestId?: string;
}) {
  const { postId, userId, guestId } = data;

  const where = userId
    ? { postId_userId: { postId, userId } }
    : { postId_guestId: { postId, guestId: guestId! } };

  const existing = await prisma.like.findUnique({ where });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
    const count = await prisma.like.count({ where: { postId } });
    return { liked: false, count };
  }

  await prisma.like.create({
    data: { postId, userId, guestId },
  });

  const count = await prisma.like.count({ where: { postId } });
  return { liked: true, count };
}

export async function getLikeStatus(postId: string, userId?: string, guestId?: string) {
  if (userId) {
    const like = await prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    });
    return Boolean(like);
  }
  if (guestId) {
    const like = await prisma.like.findUnique({
      where: { postId_guestId: { postId, guestId } },
    });
    return Boolean(like);
  }
  return false;
}

export async function getLikeCount(postId: string) {
  return prisma.like.count({ where: { postId } });
}

export async function toggleReaction(data: {
  postId: string;
  type: ReactionType;
  userId?: string;
  guestId?: string;
}) {
  const { postId, type, userId, guestId } = data;

  const where = userId
    ? { postId_userId_type: { postId, userId, type } }
    : { postId_guestId_type: { postId, guestId: guestId!, type } };

  const existing = await prisma.reaction.findUnique({ where });

  if (existing) {
    await prisma.reaction.delete({ where: { id: existing.id } });
  } else {
    await prisma.reaction.create({
      data: { postId, type, userId, guestId },
    });
  }

  const counts = await getReactionCounts(postId);
  const userReactions = await getUserReactions(postId, userId, guestId);
  return { counts, userReactions };
}

export async function getReactionCounts(postId: string): Promise<ReactionCounts> {
  const reactions = await prisma.reaction.groupBy({
    by: ["type"],
    where: { postId },
    _count: { type: true },
  });

  const counts: ReactionCounts = {
    HEART: 0,
    THUMBS_UP: 0,
    LAUGH: 0,
    WOW: 0,
    FIRE: 0,
  };

  for (const r of reactions) {
    counts[r.type] = r._count.type;
  }

  return counts;
}

export async function getUserReactions(
  postId: string,
  userId?: string,
  guestId?: string
): Promise<ReactionType[]> {
  const reactions = await prisma.reaction.findMany({
    where: {
      postId,
      ...(userId ? { userId } : guestId ? { guestId } : { id: "none" }),
    },
    select: { type: true },
  });
  return reactions.map((r) => r.type);
}

export async function createNotification(data: {
  userId: string;
  type: string;
  message: string;
  link?: string;
}) {
  return prisma.notification.create({ data });
}

export async function getNotifications(userId: string, limit = 20) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function markNotificationRead(id: string, userId: string) {
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { read: true },
  });
}
