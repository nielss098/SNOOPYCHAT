import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { uploadImage, isCloudinaryConfigured } from "@/lib/cloudinary";

export async function POST(request: NextRequest) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: "Cloudinary não configurado. Configure CLOUDINARY_* no .env",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) {
      const single = formData.get("file") as File | null;
      if (single) files.push(single);
    }

    if (!files.length) {
      return NextResponse.json({ success: false, error: "Nenhum arquivo enviado" }, { status: 400 });
    }

    const uploads = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        const result = await uploadImage(buffer, "snoopychat/uploads");
        return { url: result.url, publicId: result.publicId, name: file.name };
      })
    );

    return NextResponse.json({ success: true, data: uploads });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro no upload";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
