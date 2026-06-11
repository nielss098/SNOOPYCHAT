import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { upsertAdminProfile, getAdminProfile } from "@/services/post.service";

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
  }

  const profile = await getAdminProfile(session.user.id);
  return NextResponse.json({ success: true, data: profile });
}

export async function PUT(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { displayName, bio, avatar, banner, website, location } = body as {
      displayName: string;
      bio?: string;
      avatar?: string | null;
      banner?: string | null;
      website?: string | null;
      location?: string | null;
    };

    if (!displayName?.trim()) {
      return NextResponse.json(
        { success: false, error: "Nome de exibição obrigatório" },
        { status: 400 }
      );
    }

    const profile = await upsertAdminProfile(session.user.id, {
      displayName: displayName.trim(),
      bio,
      avatar,
      banner,
      website,
      location,
    });

    return NextResponse.json({ success: true, data: profile });
  } catch {
    return NextResponse.json({ success: false, error: "Erro ao salvar perfil" }, { status: 500 });
  }
}
