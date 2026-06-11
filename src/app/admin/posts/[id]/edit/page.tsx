"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import { Save, Send, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PostEditor } from "@/components/editor/PostEditor";
import { PageLoader } from "@/components/ui/Loading";
import { stripHtml } from "@/lib/utils";
import type { PostWithStats } from "@/types";

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("<p></p>");
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/posts?admin=true")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          const post = json.data.find((p: PostWithStats) => p.id === id);
          if (post) {
            setTitle(post.title);
            setContent(post.content);
            setExcerpt(post.excerpt || "");
            setCoverImage(post.coverImage || "");
            setImages(post.images || []);
            setStatus(post.status);
          }
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function uploadFiles(files: FileList | File[]): Promise<string[]> {
    setUploading(true);
    try {
      const formData = new FormData();
      const fileArray = Array.from(files);
      fileArray.forEach((f) => formData.append("files", f));
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      const urls = json.data.map((u: { url: string }) => u.url);
      setImages((prev) => [...prev, ...urls]);
      return urls;
    } finally {
      setUploading(false);
    }
  }

  async function uploadCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const urls = await uploadFiles([file]);
    if (urls[0]) setCoverImage(urls[0]);
  }

  async function savePost(newStatus: "DRAFT" | "PUBLISHED") {
    if (!title.trim() || stripHtml(content).length < 10) {
      alert("Título e conteúdo (mín. 10 caracteres) são obrigatórios");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/posts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          title,
          content,
          excerpt: excerpt || stripHtml(content).slice(0, 200),
          coverImage: coverImage || null,
          images,
          status: newStatus,
        }),
      });
      const json = await res.json();
      if (json.success) {
        router.push("/admin/posts");
      } else {
        alert(json.error || "Erro ao salvar");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold text-2xl">Editar Post</h2>

      <Input label="Título" value={title} onChange={(e) => setTitle(e.target.value)} />

      <Textarea
        label="Resumo"
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        rows={2}
      />

      <div>
        <label className="block text-sm font-display font-semibold mb-2">Imagem de capa</label>
        {coverImage ? (
          <div className="relative w-full h-48 rounded-xl overflow-hidden comic-border">
            <Image src={coverImage} alt="Capa" fill className="object-cover" />
            <button
              onClick={() => setCoverImage("")}
              className="absolute top-2 right-2 p-1 bg-white rounded-full comic-border"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="comic-card p-8 flex flex-col items-center gap-2 cursor-pointer">
            <Upload className="w-8 h-8" />
            <span>Upload capa</span>
            <input type="file" accept="image/*" className="hidden" onChange={uploadCover} />
          </label>
        )}
      </div>

      <PostEditor content={content} onChange={setContent} onImageUpload={uploadFiles} />

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((img, i) => (
            <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden comic-border">
              <Image src={img} alt="" fill className="object-cover" />
              <button
                onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                className="absolute top-0 right-0 p-0.5 bg-white rounded-bl"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <label className="comic-btn-secondary inline-flex cursor-pointer">
        <Upload className="w-4 h-4" />
        {uploading ? "Enviando..." : "Upload múltiplo"}
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
        />
      </label>

      <div className="flex flex-wrap gap-3 pt-4 border-t-2 border-dashed border-gray-300">
        <Button variant="secondary" onClick={() => savePost("DRAFT")} loading={saving}>
          <Save className="w-4 h-4" /> Salvar rascunho
        </Button>
        <Button onClick={() => savePost("PUBLISHED")} loading={saving}>
          <Send className="w-4 h-4" /> {status === "PUBLISHED" ? "Atualizar" : "Publicar"}
        </Button>
      </div>
    </div>
  );
}
