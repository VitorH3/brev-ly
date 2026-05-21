import type { ButtonHTMLAttributes } from "react";
import { Spinner } from "./Spinner";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "danger" | "ghost";
  loading?: boolean;
};

const variants = {
  primary:
    "bg-primary text-white hover:bg-primary/90 disabled:bg-primary/50",
  danger:
    "bg-danger/10 text-danger hover:bg-danger/20 disabled:opacity-50",
  ghost:
    "bg-transparent text-muted hover:text-text disabled:opacity-50",
};

export function Button({
  variant = "primary",
  loading,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner className="h-4 w-4 border-2" />}
      {children}
    </button>
  );
}
