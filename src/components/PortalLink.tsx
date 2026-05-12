import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Globe2 } from "lucide-react";
import logoCimuning from "@/assets/logo-cimuning.png";

interface PortalLinkProps {
  className?: string;
  variant?: "header" | "block" | "icon" | "mobile";
  label?: string;
}

export function PortalLink({ className = "", variant = "header", label = "Portal Cimuning" }: PortalLinkProps) {
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      if (opening) return;
      setOpening(true);
      window.setTimeout(() => {
        navigate({ to: "/" });
      }, 900);
    },
    [navigate, opening],
  );

  const base =
    variant === "icon"
      ? "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-70 touch-manipulation"
      : variant === "mobile"
        ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 touch-manipulation"
        : variant === "block"
          ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:opacity-90 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 touch-manipulation"
          : "inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:opacity-90 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 touch-manipulation";

  const buttonLabel = opening ? `Membuka ${label}` : `Buka ${label}`;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={buttonLabel}
        title={`Buka ${label}`}
        aria-busy={opening}
        disabled={opening}
        className={`${base} ${className}`}
      >
        <Globe2 size={variant === "icon" ? 18 : 16} aria-hidden="true" />
        {variant !== "icon" && <span>{label}</span>}
        {variant === "icon" && <span className="sr-only">{label}</span>}
      </button>

      {opening && (
        <div className="portal-overlay" role="status" aria-live="polite" aria-label={`Membuka ${label}`}>
          <div className="portal-overlay-inner">
            <div className="portal-orbit" aria-hidden="true">
              <span className="portal-ring portal-ring-1" />
              <span className="portal-ring portal-ring-2" />
              <span className="portal-ring portal-ring-3" />
              <span className="portal-sweep" />
              <span className="portal-glow" />
              <img src={logoCimuning} alt="" className="portal-logo" />
            </div>
            <div className="portal-text">
              <div className="portal-title">Membuka Portal Cimuning</div>
              <div className="portal-sub">Mohon tunggu sebentar...</div>
              <div className="portal-bar"><span /></div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
