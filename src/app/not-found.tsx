import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <span className="text-8xl mb-6"></span>
      <h1 className="font-display font-bold text-4xl mb-2">404</h1>
      <p className="text-gray-600 mb-6">Good grief! Esta página não existe.</p>
      <Link href="/" className="comic-btn-primary">
        Voltar para Home
      </Link>
    </div>
  );
}
