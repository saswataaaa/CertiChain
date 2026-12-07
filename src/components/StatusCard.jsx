import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

const ICONS = {
  success: CheckCircle2,
  danger: XCircle,
  warning: AlertTriangle,
  info: Info,
};
export default function StatusCard({ tone = "info", title, children, actions, size = "normal" }) {
  const Icon = ICONS[tone];
  return (
    <div className={`status status-${tone} status-${size}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon className="status-icon" size={size === "large" ? 44 : 22} aria-hidden="true" />
      <div className="status-body">
        {title && <h3 className="status-title">{title}</h3>}
        {children}
        {actions && <div className="status-actions">{actions}</div>}
      </div>
    </div>
  );
}
