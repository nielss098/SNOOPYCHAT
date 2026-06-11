import { getPublishedPosts } from "@/services/post.service";
import { PostCard } from "@/components/posts/PostCard";

export const metadata = {
  title: "Feed",
  description: "Todos os posts publicados no SNOOPYCHAT",
};

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const posts = await getPublishedPosts(50);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl md:text-4xl flex items-center gap-3">
          <span>📰</span> Feed
        </h1>
        <p className="text-gray-600 mt-2">Todas as histórias do cantinho Snoopy</p>
      </div>

      {posts.length === 0 ? (
        <div className="comic-card p-12 text-center">
          <span className="text-5xl mb-4 block">🐾</span>
          <p className="font-display text-xl">O feed está vazio por enquanto.</p>
          <p className="text-gray-500 mt-2">Novos posts aparecerão aqui em breve!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {posts.map((post, i) => (
            <PostCard key={post.id} post={post} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
