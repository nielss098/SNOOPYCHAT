import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FileText, Heart, MessageCircle } from "lucide-react";
import { getAdminUser, getPublishedPosts, getSiteStats } from "@/services/post.service";
import { PostCard } from "@/components/posts/PostCard";
import { ComicBalloon, SnoopyDogHouse, WoodstockBird } from "@/components/decorations/SnoopyDecorations";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [admin, stats, posts] = await Promise.all([
    getAdminUser(),
    getSiteStats(),
    getPublishedPosts(3),
  ]);

  const displayName = admin?.profile?.displayName || admin?.name || "Snoopy";
  const bio =
    admin?.profile?.bio ||
    "Escritor, sonhador e amante de typewriters. Bem-vindo ao meu cantinho na doghouse! ";

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      {/* Banner */}
      <section className="relative mb-12 md:mb-16">
        <div className="comic-card overflow-hidden animate-fade-in">
          <div className="relative h-48 md:h-64 bg-gradient-to-r from-snoopy-yellow via-snoopy-yellow-soft to-snoopy-pastel-blue border-b-2 border-snoopy-black">
            {admin?.profile?.banner ? (
              <Image
                src={admin.profile.banner}
                alt="Banner"
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center gap-8">
                <SnoopyDogHouse />
                <WoodstockBird />
              </div>
            )}
          </div>
          <div className="p-6 md:p-8 -mt-12 relative">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-4">
              <div className="relative z-10">
                {admin?.profile?.avatar ? (
                  <Image
                    src={admin.profile.avatar}
                    alt={displayName}
                    width={96}
                    height={96}
                    className="rounded-full comic-border shadow-comic bg-white"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full comic-border bg-snoopy-yellow flex items-center justify-center text-5xl shadow-comic">
                    
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h1 className="font-display font-bold text-3xl md:text-4xl">{displayName}</h1>
                <p className="text-gray-600 mt-1 max-w-xl">{bio}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-8">
              {[
                { icon: FileText, label: "Posts", value: stats.postCount },
                { icon: Heart, label: "Likes", value: stats.likeCount },
                { icon: MessageCircle, label: "Comentários", value: stats.commentCount },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="comic-card p-4 text-center">
                  <Icon className="w-6 h-6 mx-auto mb-2 text-snoopy-red" />
                  <p className="font-display font-bold text-2xl">{value}</p>
                  <p className="text-sm text-gray-600">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Welcome */}
      <ComicBalloon className="mb-12 max-w-2xl mx-auto text-center">
        <p className="font-display text-lg">
          Bem-vindo ao <strong>SNOOPYCHAT</strong>! 🎈
        </p>
        <p className="text-gray-600 mt-2">
          Um espaço pro meu amor!
        </p>
      </ComicBalloon>

      {/* Recent Posts */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-2xl">Posts Recentes</h2>
          <Link
            href="/feed"
            className="comic-btn-secondary text-sm flex items-center gap-1"
          >
            Ver todos <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="comic-card p-12 text-center">
            <span className="text-5xl mb-4 block">📝</span>
            <p className="font-display text-lg">Nenhum post publicado ainda.</p>
            <p className="text-gray-500 mt-2">Volte em breve para novidades!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, i) => (
              <PostCard key={post.id} post={post} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
