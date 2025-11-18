import { Badge } from "./badge"
import { Clock, Check, AlertTriangle, ShieldCheck, Shield } from "lucide-react"

interface ApprovalBadgeProps {
  status: string;
  showIcon?: boolean;
}

export function ApprovalBadge({ status, showIcon = true }: ApprovalBadgeProps) {
  const config = {
    pending_admin: {
      label: "Pending Admin",
      icon: Clock,
      className: "bg-yellow-100 text-yellow-800 border-yellow-200",
    },
    pending_superadmin: {
      label: "Pending Super Admin",
      icon: Shield,
      className: "bg-blue-100 text-blue-800 border-blue-200",
    },
    approved: {
      label: "Approved",
      icon: Check,
      className: "bg-green-100 text-green-800 border-green-200",
    },
    rejected: {
      label: "Rejected",
      icon: AlertTriangle,
      className: "bg-red-100 text-red-800 border-red-200",
    },
    pending: {
      label: "Pending",
      icon: Clock,
      className: "bg-yellow-100 text-yellow-800 border-yellow-200",
    }
  };

  const badgeConfig = config[status.toLowerCase() as keyof typeof config] || config.pending;
  const Icon = badgeConfig.icon;

  return (
    <Badge variant="secondary" className={`${badgeConfig.className} flex items-center gap-1 px-2 py-1`}>
      {showIcon && <Icon className="w-3 h-3" />}
      <span>{badgeConfig.label}</span>
    </Badge>
  );
}