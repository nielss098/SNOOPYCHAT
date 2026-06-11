import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  LayoutDashboard,
  FileText,
  User,
  Plus,
  BarChart3,
} from "lucide-react";

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/posts", label: "Posts", icon: FileText },
  { href: "/admin/posts/new", label: "Novo Post", icon: Plus },
  { href: "/admin/profile", label: "Perfil", icon: User },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  if (!session) {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl flex items-center gap-2">
          <LayoutDashboard className="w-8 h-8" />
          Painel Admin
        </h1>
        <p className="text-gray-600 mt-1">
          Olá, {session.user.name || session.user.email}! 
        </p>
      </div>

      <nav className="flex flex-wrap gap-2 mb-8">
        {adminLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="comic-btn-secondary text-sm flex items-center gap-2"
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}
