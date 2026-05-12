import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { AuthProvider } from "@/lib/auth";
import { useEffect, useRef, useState } from "react";
import logoCimuning from "@/assets/logo-cimuning.png";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-primary font-display">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Halaman yang Anda cari tidak ada atau telah dipindahkan.
        </p>
        <div className="mt-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Ke Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Terjadi kesalahan</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Koperasi Merah Putih — Sistem Informasi Koperasi" },
      { name: "description", content: "Sistem informasi Koperasi Merah Putih: POS, Simpan Pinjam, dan Direktori UMKM." },
      { property: "og:title", content: "Koperasi Merah Putih — Sistem Informasi Koperasi" },
      { name: "twitter:title", content: "Koperasi Merah Putih — Sistem Informasi Koperasi" },
      { property: "og:description", content: "Sistem informasi Koperasi Merah Putih: POS, Simpan Pinjam, dan Direktori UMKM." },
      { name: "twitter:description", content: "Sistem informasi Koperasi Merah Putih: POS, Simpan Pinjam, dan Direktori UMKM." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/8OghNL0B2LSPbTThlJyMvRvdSVn2/social-images/social-1778507027690-Cimuning.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/8OghNL0B2LSPbTThlJyMvRvdSVn2/social-images/social-1778507027690-Cimuning.webp" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PageTransition>
          <Outlet />
        </PageTransition>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [loading, setLoading] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <>
      {loading && (
        <div className="route-loader" aria-hidden="true">
          <div className="route-loader-inner">
            <span className="route-loader-glow" />
            <img src={logoCimuning} alt="" className="route-loader-logo" />
          </div>
        </div>
      )}
      <div key={pathname} className="page-enter">
        {children}
      </div>
    </>
  );
}

