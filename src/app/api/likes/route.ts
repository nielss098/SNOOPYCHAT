import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { toggleLike, getLikeCount, getLikeStatus } from "@/services/social.service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get("postId");
  const guestId = searchParams.get("guestId");

  if (!postId) {
    return NextResponse.json({ success: false, error: "postId obrigatório" }, { status: 400 });
  }

  const session = await auth();
  const userId = session?.user?.id;
  const [count, liked] = await Promise.all([
    getLikeCount(postId),
    getLikeStatus(postId, userId, guestId || undefined),
  ]);

  return NextResponse.json({ success: true, data: { count, liked } });
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    const { postId, guestId } = body as { postId: string; guestId?: string };

    if (!postId) {
      return NextResponse.json({ success: false, error: "postId obrigatório" }, { status: 400 });
    }

    if (!session?.user && !guestId) {
      return NextResponse.json(
        { success: false, error: "Identificação necessária" },
        { status: 400 }
      );
    }

    const result = await toggleLike({
      postId,
      userId: session?.user?.id,
      guestId: session?.user ? undefined : guestId,
    });

    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: false, error: "Erro ao curtir" }, { status: 500 });
  }
}
