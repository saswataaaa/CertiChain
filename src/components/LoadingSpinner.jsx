import { Loader2 } from "lucide-react";
export default function LoadingSpinner({ size = 18, label }) {
  return (
    <span className="spinner-wrap" role="status">
      <Loader2 size={size} className="spin" aria-hidden="true" />
      {label ? <span>{label}</span> : <span className="sr-only">Loading</span>}
    </span>
  );
}
