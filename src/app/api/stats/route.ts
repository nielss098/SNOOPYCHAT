import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getDashboardStats,
  getPopularPosts,
  getRecentActivity,
  getSiteStats,
} from "@/services/post.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "site";

  if (type === "site") {
    const stats = await getSiteStats();
    return NextResponse.json({ success: true, data: stats });
  }

  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ success: false, error: "Não autorizado" }, { status: 401 });
  }

  const [stats, popular, activity] = await Promise.all([
    getDashboardStats(session.user.id),
    getPopularPosts(session.user.id),
    getRecentActivity(session.user.id),
  ]);

  return NextResponse.json({
    success: true,
    data: { stats, popular, activity },
  });
}
