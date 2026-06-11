import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { generateUniqueSlug } from "@/lib/slug";
import {
  createPost,
  getAllPostsForAdmin,
  getPostById,
  updatePost,
  deletePost,
  getPublishedPosts,
} from "@/services/post.service";
import type { PostStatus } from "@prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  const limit = parseInt(searchParams.get("limit") || "20", 10);
  const offset = parseInt(searchParams.get("offset") || "0", 10);

  if (admin) {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
    }
    const posts = await getAllPostsForAdmin(session.user.id);
    return NextResponse.json({ success: true, data: posts });
  }

  const posts = await getPublishedPosts(limit, offset);
  return NextResponse.json({ success: true, data: posts });
}

export async function POST(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, content, excerpt, coverImage, images, status } = body as {
      title: string;
      content: string;
      excerpt?: string;
      coverImage?: string;
      images?: string[];
      status?: PostStatus;
    };

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { success: false, error: "Título e conteúdo são obrigatórios" },
        { status: 400 }
      );
    }

    const slug = await generateUniqueSlug(title);
    const post = await createPost({
      title: title.trim(),
      slug,
      content,
      excerpt,
      coverImage,
      images: images || [],
      status: status || "DRAFT",
      authorId: session.user.id,
    });

    return NextResponse.json({ success: true, data: post }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Erro ao criar post" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, title, content, excerpt, coverImage, images, status } = body as {
      id: string;
      title?: string;
      content?: string;
      excerpt?: string;
      coverImage?: string | null;
      images?: string[];
      status?: PostStatus;
    };

    if (!id) {
      return NextResponse.json({ success: false, error: "ID obrigatório" }, { status: 400 });
    }

    const slug = title ? await generateUniqueSlug(title, id) : undefined;
    const post = await updatePost(id, session.user.id, {
      title,
      slug,
      content,
      excerpt,
      coverImage,
      images,
      status,
    });

    if (!post) {
      return NextResponse.json({ success: false, error: "Post não encontrado" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: post });
  } catch {
    return NextResponse.json({ success: false, error: "Erro ao atualizar post" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ success: false, error: "ID obrigatório" }, { status: 400 });
  }

  const deleted = await deletePost(id, session.user.id);
  if (!deleted) {
    return NextResponse.json({ success: false, error: "Post não encontrado" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
