"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Save, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PageLoader } from "@/components/ui/Loading";
import type { AuthorProfile } from "@/types";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<Partial<AuthorProfile>>({
    displayName: "",
    bio: "",
    avatar: null,
    banner: null,
    website: "",
    location: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          setProfile(json.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function uploadImage(file: File, field: "avatar" | "banner") {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = await res.json();
      if (json.success && json.data[0]) {
        setProfile((prev) => ({ ...prev, [field]: json.data[0].url }));
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!profile.displayName?.trim()) {
      alert("Nome de exibição é obrigatório");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const json = await res.json();
      if (json.success) {
        setProfile(json.data);
        alert("Perfil salvo com sucesso!");
      } else {
        alert(json.error || "Erro ao salvar");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader />;

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <h2 className="font-display font-bold text-2xl">Editar Perfil do Autor</h2>

        <Input
          label="Nome de exibição"
          value={profile.displayName || ""}
          onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
        />

        <Textarea
          label="Bio"
          value={profile.bio || ""}
          onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
          rows={4}
        />

        <Input
          label="Website"
          value={profile.website || ""}
          onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))}
          placeholder="https://..."
        />

        <Input
          label="Localização"
          value={profile.location || ""}
          onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
          placeholder="Doghouse, USA"
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-display font-semibold mb-2">Avatar</label>
            {profile.avatar ? (
              <div className="relative w-24 h-24 rounded-full overflow-hidden comic-border">
                <Image src={profile.avatar} alt="Avatar" fill className="object-cover" />
                <button
                  onClick={() => setProfile((p) => ({ ...p, avatar: null }))}
                  className="absolute top-0 right-0 p-0.5 bg-white rounded-full"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <label className="comic-card p-4 flex flex-col items-center cursor-pointer">
                <Upload className="w-6 h-6" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], "avatar")}
                />
              </label>
            )}
          </div>
          <div>
            <label className="block text-sm font-display font-semibold mb-2">Banner</label>
            {profile.banner ? (
              <div className="relative w-full h-24 rounded-xl overflow-hidden comic-border">
                <Image src={profile.banner} alt="Banner" fill className="object-cover" />
                <button
                  onClick={() => setProfile((p) => ({ ...p, banner: null }))}
                  className="absolute top-1 right-1 p-0.5 bg-white rounded-full"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <label className="comic-card p-4 flex flex-col items-center cursor-pointer">
                <Upload className="w-6 h-6" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], "banner")}
                />
              </label>
            )}
          </div>
        </div>

        <Button onClick={handleSave} loading={saving || uploading}>
          <Save className="w-4 h-4" /> Salvar perfil
        </Button>
      </div>

      {/* Live Preview */}
      <div>
        <h3 className="font-display font-bold text-lg mb-4">Preview instantâneo</h3>
        <div className="comic-card overflow-hidden">
          <div className="relative h-32 bg-gradient-to-r from-snoopy-yellow to-snoopy-pastel-blue border-b-2 border-snoopy-black">
            {profile.banner && (
              <Image src={profile.banner} alt="" fill className="object-cover" />
            )}
          </div>
          <div className="p-6 -mt-10">
            <div className="w-20 h-20 rounded-full comic-border bg-snoopy-yellow flex items-center justify-center overflow-hidden shadow-comic mb-4">
              {profile.avatar ? (
                <Image src={profile.avatar} alt="" width={80} height={80} className="object-cover" />
              ) : (
                <span className="text-4xl"></span>
              )}
            </div>
            <h4 className="font-display font-bold text-xl">
              {profile.displayName || "Seu nome"}
            </h4>
            {profile.location && (
              <p className="text-sm text-gray-500">📍 {profile.location}</p>
            )}
            <p className="text-gray-700 mt-3">{profile.bio || "Sua bio aparecerá aqui..."}</p>
            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-snoopy-red text-sm mt-2 inline-block hover:underline"
              >
                {profile.website}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
