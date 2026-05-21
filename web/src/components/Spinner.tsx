type SpinnerProps = {
  className?: string;
};

export function Spinner({ className = "h-8 w-8" }: SpinnerProps) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-subtle border-t-primary ${className}`}
      role="status"
      aria-label="Carregando"
    />
  );
}
