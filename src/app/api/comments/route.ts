import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getCommentsByPostId, createComment } from "@/services/social.service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get("postId");

  if (!postId) {
    return NextResponse.json({ success: false, error: "postId obrigatório" }, { status: 400 });
  }

  const comments = await getCommentsByPostId(postId);
  return NextResponse.json({ success: true, data: comments });
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    const { postId, content, guestName, guestId, parentId } = body as {
      postId: string;
      content: string;
      guestName?: string;
      guestId?: string;
      parentId?: string;
    };

    if (!postId || !content?.trim()) {
      return NextResponse.json(
        { success: false, error: "postId e content são obrigatórios" },
        { status: 400 }
      );
    }

    if (!session?.user && !guestId) {
      return NextResponse.json(
        { success: false, error: "Identificação necessária" },
        { status: 400 }
      );
    }

    const comment = await createComment({
      postId,
      content: content.trim(),
      userId: session?.user?.id,
      guestName: session?.user?.name || guestName,
      guestId: session?.user ? undefined : guestId,
      parentId,
    });

    return NextResponse.json({ success: true, data: comment }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Erro ao criar comentário" }, { status: 500 });
  }
}
