"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Heart, MessageCircle, FileText, TrendingUp } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { PageLoader } from "@/components/ui/Loading";
import type { DashboardStats, PostWithStats } from "@/types";

interface DashboardData {
  stats: DashboardStats;
  popular: PostWithStats[];
  activity: Array<{
    type: string;
    message: string;
    link: string;
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats?type=admin")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!data) return <p className="text-center text-snoopy-red">Erro ao carregar dashboard</p>;

  const { stats, popular, activity } = data;

  const statCards = [
    { label: "Total Posts", value: stats.totalPosts, icon: FileText, color: "bg-snoopy-yellow" },
    { label: "Publicados", value: stats.publishedPosts, icon: TrendingUp, color: "bg-snoopy-pastel-green" },
    { label: "Rascunhos", value: stats.draftPosts, icon: FileText, color: "bg-snoopy-pastel-lavender" },
    { label: "Comentários", value: stats.totalComments, icon: MessageCircle, color: "bg-snoopy-pastel-blue" },
    { label: "Likes", value: stats.totalLikes, icon: Heart, color: "bg-snoopy-pastel-pink" },
    { label: "Views", value: stats.totalViews, icon: Eye, color: "bg-snoopy-red-soft" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={`comic-card p-4 ${color}`}>
            <Icon className="w-5 h-5 mb-2" />
            <p className="font-display font-bold text-2xl">{value}</p>
            <p className="text-xs text-gray-700">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="comic-card p-6">
          <h2 className="font-display font-bold text-xl mb-4">🔥 Posts Populares</h2>
          {popular.length === 0 ? (
            <p className="text-gray-500">Nenhum post publicado ainda.</p>
          ) : (
            <ul className="space-y-3">
              {popular.map((post) => (
                <li key={post.id} className="flex items-center justify-between gap-2">
                  <Link
                    href={`/post/${post.slug}`}
                    className="font-semibold hover:text-snoopy-red truncate flex-1"
                  >
                    {post.title}
                  </Link>
                  <span className="text-sm text-gray-500 shrink-0 flex items-center gap-1">
                    <Eye className="w-3 h-3" /> {post.viewCount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="comic-card p-6">
          <h2 className="font-display font-bold text-xl mb-4">⚡ Atividade Recente</h2>
          {activity.length === 0 ? (
            <p className="text-gray-500">Nenhuma atividade recente.</p>
          ) : (
            <ul className="space-y-3">
              {activity.map((item, i) => (
                <li key={i} className="text-sm">
                  <Link href={item.link} className="hover:text-snoopy-red">
                    {item.message}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
