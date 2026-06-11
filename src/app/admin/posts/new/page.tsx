"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Save, Send, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PostEditor } from "@/components/editor/PostEditor";
import { stripHtml } from "@/lib/utils";

export default function NewPostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("<p></p>");
  const [excerpt, setExcerpt] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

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

  async function savePost(status: "DRAFT" | "PUBLISHED") {
    if (!title.trim() || stripHtml(content).length < 10) {
      alert("Título e conteúdo (mín. 10 caracteres) são obrigatórios");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          excerpt: excerpt || stripHtml(content).slice(0, 200),
          coverImage: coverImage || undefined,
          images,
          status,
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

  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold text-2xl">Novo Post</h2>

      <Input
        label="Título"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título do post..."
      />

      <Textarea
        label="Resumo (opcional)"
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        placeholder="Breve descrição..."
        rows={2}
      />

      <div>
        <label className="block text-sm font-display font-semibold mb-2">
          Imagem de capa
        </label>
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
          <label className="comic-card p-8 flex flex-col items-center gap-2 cursor-pointer hover:bg-snoopy-yellow-soft transition-colors">
            <Upload className="w-8 h-8" />
            <span className="font-display font-semibold">Upload capa</span>
            <input type="file" accept="image/*" className="hidden" onChange={uploadCover} />
          </label>
        )}
      </div>

      <div>
        <label className="block text-sm font-display font-semibold mb-2">Conteúdo</label>
        <PostEditor
          content={content}
          onChange={setContent}
          onImageUpload={uploadFiles}
        />
      </div>

      {images.length > 0 && (
        <div>
          <p className="text-sm font-display font-semibold mb-2">Galeria ({images.length})</p>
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
          <Send className="w-4 h-4" /> Publicar
        </Button>
      </div>
    </div>
  );
}
