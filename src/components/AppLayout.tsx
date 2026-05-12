import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import logo from "@/assets/logo-cimuning.png";
import { PortalLink } from "@/components/PortalLink";
import {
  LayoutDashboard,
  ShoppingCart,
  Wallet,
  Store,
  FileBarChart,
  Settings,
  Users,
  Package,
  PiggyBank,
  HandCoins,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Bell,
  Newspaper,
  CalendarDays,
  ShieldCheck,
  
} from "lucide-react";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "kasir", "anggota"] },
  { to: "/admin/berita", label: "Kelola Berita", icon: Newspaper, roles: ["admin"] },
  { to: "/admin/kegiatan", label: "Kelola Kegiatan", icon: CalendarDays, roles: ["admin"] },
  { to: "/admin/pengguna", label: "Manajemen Pengguna", icon: ShieldCheck, roles: ["admin"] },
  { to: "/pos", label: "POS Kasir", icon: ShoppingCart, roles: ["admin", "kasir"] },
  { to: "/pos/produk", label: "Produk", icon: Package, roles: ["admin", "kasir"] },
  { to: "/pos/laporan", label: "Laporan POS", icon: FileBarChart, roles: ["admin"] },
  { to: "/anggota", label: "Anggota", icon: Users, roles: ["admin"] },
  { to: "/simpanan", label: "Simpanan", icon: PiggyBank, roles: ["admin", "anggota"] },
  { to: "/pinjaman", label: "Pinjaman", icon: HandCoins, roles: ["admin", "anggota"] },
  { to: "/umkm", label: "UMKM", icon: Store, roles: ["admin", "kasir", "anggota"] },
  { to: "/laporan", label: "Laporan", icon: Wallet, roles: ["admin"] },
  { to: "/pengaturan", label: "Pengaturan", icon: Settings, roles: ["admin"] },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  if (!user) {
    if (typeof window !== "undefined" && loc.pathname !== "/login") {
      navigate({ to: "/login" });
    }
    return <Outlet />;
  }

  const items = nav.filter((n) => n.roles.includes(user.role));

  const toggleDark = () => {
    setDark((d) => {
      const nd = !d;
      document.documentElement.classList.toggle("dark", nd);
      return nd;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top header with logos */}
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:gap-4">
          <button
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden min-h-10 min-w-10 rounded-md p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={open}
            aria-controls="app-sidebar"
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
          <img src={logo} alt="Logo Cimuning" className="h-10 w-10 hidden sm:block" width={40} height={40} />
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-lg sm:text-xl text-primary leading-tight truncate">
              KOPERASI MERAH PUTIH
            </h1>
            <p className="text-xs text-muted-foreground truncate">
              Bersama Membangun Kesejahteraan Anggota
            </p>
          </div>
          <PortalLink className="hidden sm:inline-flex" />
          <PortalLink variant="mobile" className="order-last w-full sm:hidden" />
          <button
            onClick={toggleDark}
            className="min-h-10 min-w-10 rounded-md p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={dark ? "Mode terang" : "Mode gelap"}
            aria-pressed={dark}
          >
            {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="relative min-h-10 min-w-10 rounded-md p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Buka notifikasi"
          >
            <Bell size={18} aria-hidden="true" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
          </button>
          <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-border">
            <div className="text-right">
              <div className="text-sm font-semibold leading-tight">{user.name}</div>
              <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
            </div>
            <div className="h-9 w-9 rounded-full gradient-primary text-primary-foreground grid place-items-center font-bold">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Sidebar */}
        {open && (
          <button
            type="button"
            className="fixed inset-0 top-[116px] z-20 bg-black/35 sm:top-[64px] lg:hidden"
            aria-label="Tutup menu navigasi"
            onClick={() => setOpen(false)}
          />
        )}
        <aside
          id="app-sidebar"
          className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 top-[116px] z-30 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform sm:top-[64px] lg:static lg:top-auto lg:translate-x-0 lg:transition-none`}
        >
          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {items.map((n) => {
              const active = loc.pathname === n.to || (n.to !== "/dashboard" && loc.pathname.startsWith(n.to));
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring ${
                    active
                      ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-soft"
                      : "hover:bg-sidebar-accent text-sidebar-foreground/85"
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-sidebar-border p-3 lg:hidden">
            <PortalLink variant="mobile" className="w-full" label="Portal Cimuning" />
          </div>
          <button
            onClick={() => {
              logout();
              navigate({ to: "/login" });
            }}
            className="m-3 flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            aria-label="Keluar dari sistem"
          >
            <LogOut size={16} aria-hidden="true" /> Logout
          </button>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-full overflow-x-hidden fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
