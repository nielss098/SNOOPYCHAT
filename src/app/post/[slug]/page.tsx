import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Eye } from "lucide-react";
import { getPostBySlug } from "@/services/post.service";
import { formatDate } from "@/lib/utils";
import { LikeButton } from "@/components/social/LikeButton";
import { ReactionBar } from "@/components/social/ReactionBar";
import { CommentSection } from "@/components/social/CommentSection";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post || post.status !== "PUBLISHED") return { title: "Post não encontrado" };
  return {
    title: post.title,
    description: post.excerpt || post.title,
    openGraph: {
      title: post.title,
      description: post.excerpt || post.title,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post || post.status !== "PUBLISHED") {
    notFound();
  }

  const authorName =
    post.author.profile?.displayName || post.author.name || "Autor";

  return (
    <article className="max-w-3xl mx-auto px-4 py-8 md:py-12">
      <Link
        href="/feed"
        className="inline-flex items-center gap-1 text-sm font-display font-semibold hover:text-snoopy-red mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar ao feed
      </Link>

      {post.coverImage && (
        <div className="relative h-56 md:h-72 w-full rounded-2xl overflow-hidden comic-border mb-8">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      <header className="mb-8">
        <h1 className="font-display font-bold text-3xl md:text-4xl mb-4">{post.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            {post.author.profile?.avatar ? (
              <Image
                src={post.author.profile.avatar}
                alt={authorName}
                width={32}
                height={32}
                className="rounded-full comic-border"
              />
            ) : (
              <span></span>
            )}
            <span className="font-display font-semibold text-snoopy-black">{authorName}</span>
          </div>
          {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
          <span className="flex items-center gap-1">
            <Eye className="w-4 h-4" /> {post.viewCount} views
          </span>
        </div>
      </header>

      <div
        className="prose-snoopy mb-8"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {post.images.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-8">
          {post.images.map((img, i) => (
            <div key={i} className="relative h-40 rounded-xl overflow-hidden comic-border">
              <Image src={img} alt={`Imagem ${i + 1}`} fill className="object-cover" />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 mb-8 pb-8 border-b-2 border-dashed border-gray-300">
        <LikeButton postId={post.id} initialCount={post.likes.length} />
        <ReactionBar postId={post.id} />
      </div>

      <CommentSection postId={post.id} />
    </article>
  );
}
