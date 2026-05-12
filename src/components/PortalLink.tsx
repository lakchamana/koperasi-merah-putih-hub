import { useNavigate } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { Globe2 } from "lucide-react";
import logoCimuning from "@/assets/logo-cimuning.png";

interface PortalLinkProps {
  className?: string;
  variant?: "header" | "block" | "icon";
  label?: string;
}

export function PortalLink({ className = "", variant = "header", label = "Portal Cimuning" }: PortalLinkProps) {
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);

  const handleClick = useCallback(
    (e: React.MouseEvent | React.KeyboardEvent) => {
      e.preventDefault();
      if (opening) return;
      setOpening(true);
      window.setTimeout(() => {
        navigate({ to: "/" });
      }, 850);
    },
    [navigate, opening],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " ") handleClick(e);
  };

  const base =
    variant === "icon"
      ? "inline-flex items-center justify-center h-10 w-10 rounded-lg bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-all shadow-soft active:scale-95"
      : variant === "block"
        ? "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-all shadow-soft hover:shadow-elevated active:scale-[0.98]"
        : "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-all shadow-soft hover:shadow-elevated active:scale-[0.98]";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        onKeyDown={onKeyDown}
        aria-label={`Buka ${label}`}
        title={`Buka ${label}`}
        aria-busy={opening}
        disabled={opening}
        className={`${base} ${className}`}
      >
        <Globe2 size={variant === "icon" ? 18 : 16} aria-hidden="true" />
        {variant !== "icon" && <span>{label}</span>}
      </button>

      {opening && (
        <div className="portal-overlay" role="status" aria-live="polite">
          <div className="portal-overlay-inner">
            <div className="portal-orbit" aria-hidden="true">
              <span className="portal-ring portal-ring-1" />
              <span className="portal-ring portal-ring-2" />
              <span className="portal-ring portal-ring-3" />
              <span className="portal-glow" />
              <img src={logoCimuning} alt="" className="portal-logo" />
            </div>
            <div className="portal-text">
              <div className="portal-title">Membuka Portal Cimuning</div>
              <div className="portal-sub">Mohon tunggu sebentar…</div>
              <div className="portal-bar"><span /></div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
