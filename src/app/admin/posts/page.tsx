"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Loading";
import type { PostWithStats } from "@/types";

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<PostWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  function loadPosts() {
    fetch("/api/posts?admin=true")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setPosts(json.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Tem certeza que deseja excluir este post?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/posts?id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setPosts((prev) => prev.filter((p) => p.id !== id));
      }
    } finally {
      setDeleting(null);
    }
  }

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-bold text-2xl">Gerenciar Posts</h2>
        <Link href="/admin/posts/new">
          <Button>
            <Plus className="w-4 h-4" /> Novo Post
          </Button>
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="comic-card p-12 text-center">
          <p className="font-display text-lg mb-4">Nenhum post criado ainda.</p>
          <Link href="/admin/posts/new">
            <Button>Criar primeiro post</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="comic-card p-4 md:p-6 flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      post.status === "PUBLISHED"
                        ? "bg-snoopy-pastel-green"
                        : "bg-snoopy-pastel-lavender"
                    }`}
                  >
                    {post.status === "PUBLISHED" ? "Publicado" : "Rascunho"}
                  </span>
                  {post.publishedAt && (
                    <span className="text-xs text-gray-500">{formatDate(post.publishedAt)}</span>
                  )}
                </div>
                <h3 className="font-display font-bold text-lg truncate">{post.title}</h3>
                <div className="flex gap-3 text-sm text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" /> {post.viewCount}
                  </span>
                  <span>❤️ {post._count.likes}</span>
                  <span>💬 {post._count.comments}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                {post.status === "PUBLISHED" && (
                  <Link href={`/post/${post.slug}`}>
                    <Button variant="secondary" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
                <Link href={`/admin/posts/${post.id}/edit`}>
                  <Button variant="secondary" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                </Link>
                <Button
                  variant="danger"
                  size="sm"
                  loading={deleting === post.id}
                  onClick={() => handleDelete(post.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
