"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LogIn, LogOut, Settings } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/feed", label: "Feed" },
];

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { isMobileMenuOpen, setMobileMenuOpen, toggleMobileMenu } = useUIStore();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-50 bg-snoopy-cream/90 backdrop-blur-md border-b-2 border-snoopy-black">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <motion.span
            className="text-3xl"
            whileHover={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 0.5 }}
          >
            
          </motion.span>
          <span className="font-display font-bold text-xl md:text-2xl group-hover:text-snoopy-red transition-colors">
            SNOOPY<span className="text-snoopy-red">CHAT</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "font-display font-semibold transition-colors hover:text-snoopy-red",
                pathname === link.href && "text-snoopy-red underline underline-offset-4"
              )}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                "font-display font-semibold flex items-center gap-1 transition-colors hover:text-snoopy-red",
                pathname.startsWith("/admin") && "text-snoopy-red"
              )}
            >
              <Settings className="w-4 h-4" />
              Admin
            </Link>
          )}
          {session ? (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="font-display font-semibold flex items-center gap-1 hover:text-snoopy-red transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          ) : (
            <Link
              href="/login"
              className="comic-btn-primary text-sm flex items-center gap-1"
            >
              <LogIn className="w-4 h-4" />
              Entrar
            </Link>
          )}
        </nav>

        <button
          className="md:hidden p-2 comic-border rounded-xl bg-white"
          onClick={toggleMobileMenu}
          aria-label="Menu"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t-2 border-snoopy-black overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "font-display font-semibold py-2",
                    pathname === link.href && "text-snoopy-red"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-display font-semibold py-2 flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" /> Admin
                </Link>
              )}
              {session ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="font-display font-semibold py-2 flex items-center gap-2 text-left"
                >
                  <LogOut className="w-4 h-4" /> Sair
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="comic-btn-primary text-center"
                >
                  Entrar
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t-2 border-snoopy-black bg-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-2xl"></span>
          <span className="font-display font-bold text-lg">SNOOPYCHAT</span>
          <span className="text-2xl"></span>
        </div>
        <p className="text-sm text-gray-600 mb-2">
          Woof woof.
        </p>
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} SNOOPYCHAT — ICARO MUSK
        </p>
      </div>
    </footer>
  );
}
