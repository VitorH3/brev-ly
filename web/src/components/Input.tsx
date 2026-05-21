import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  prefix?: string;
};

export function Input({ label, error, prefix, className = "", ...props }: InputProps) {
  return (
    <label className="flex flex-1 flex-col gap-2 text-sm font-semibold text-muted">
      {label}
      <div
        className={`flex items-center overflow-hidden rounded-lg border bg-surface transition focus-within:border-primary ${
          error ? "border-danger" : "border-border"
        }`}
      >
        {prefix && (
          <span className="shrink-0 border-r border-border px-3 py-3 text-subtle">
            {prefix}
          </span>
        )}
        <input
          className={`w-full bg-transparent px-3 py-3 text-sm font-normal text-text outline-none placeholder:text-subtle ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs font-normal text-danger">{error}</span>}
    </label>
  );
}
