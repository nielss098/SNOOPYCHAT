import { NextRequest, NextResponse } from "next/server";
import { getPostBySlug, incrementViewCount } from "@/services/post.service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ success: false, error: "Slug obrigatório" }, { status: 400 });
  }

  const post = await getPostBySlug(slug);
  if (!post) {
    return NextResponse.json({ success: false, error: "Post não encontrado" }, { status: 404 });
  }

  if (post.status === "PUBLISHED") {
    await incrementViewCount(post.id);
  }

  return NextResponse.json({ success: true, data: post });
}
