import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/" className="inline-flex items-center gap-0.5 text-2xl font-bold">
      <span className="text-text">brev</span>
      <span className="text-primary">.ly</span>
    </Link>
  );
}
