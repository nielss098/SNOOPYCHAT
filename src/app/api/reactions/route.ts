import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  toggleReaction,
  getReactionCounts,
  getUserReactions,
} from "@/services/social.service";
import type { ReactionType } from "@prisma/client";

const VALID_TYPES: ReactionType[] = ["HEART", "THUMBS_UP", "LAUGH", "WOW", "FIRE"];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get("postId");
  const guestId = searchParams.get("guestId");

  if (!postId) {
    return NextResponse.json({ success: false, error: "postId obrigatório" }, { status: 400 });
  }

  const session = await auth();
  const userId = session?.user?.id;
  const [counts, userReactions] = await Promise.all([
    getReactionCounts(postId),
    getUserReactions(postId, userId, guestId || undefined),
  ]);

  return NextResponse.json({ success: true, data: { counts, userReactions } });
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    const { postId, type, guestId } = body as {
      postId: string;
      type: ReactionType;
      guestId?: string;
    };

    if (!postId || !type) {
      return NextResponse.json(
        { success: false, error: "postId e type são obrigatórios" },
        { status: 400 }
      );
    }

    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json({ success: false, error: "Tipo inválido" }, { status: 400 });
    }

    if (!session?.user && !guestId) {
      return NextResponse.json(
        { success: false, error: "Identificação necessária" },
        { status: 400 }
      );
    }

    const result = await toggleReaction({
      postId,
      type,
      userId: session?.user?.id,
      guestId: session?.user ? undefined : guestId,
    });

    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: false, error: "Erro na reação" }, { status: 500 });
  }
}
