import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Global Weather & Voice Assistant",
  description: "Interactive weather dashboard with voice assistant in Hindi, Telugu, and English. Powered by Open-Meteo (no API key needed)."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-sky-900 text-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
          <header className="mb-6 flex flex-col gap-3 md:mb-10 md:flex-row md:items-center md:justify-between">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              🌤️ Global Weather Dashboard
            </h1>
            <nav className="flex gap-3 text-sm md:text-base">
              <a
                href="/"
                className="rounded-full border border-sky-500/60 bg-sky-500/10 px-4 py-1.5 font-medium transition hover:bg-sky-500/30 hover:shadow-glow"
              >
                Weather
              </a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
