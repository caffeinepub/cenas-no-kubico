import { Badge } from "@/components/ui/badge";
import { DeliveryStatus } from "../backend";

const statusConfig: Record<
  DeliveryStatus,
  { label: string; className: string }
> = {
  [DeliveryStatus.pending]: {
    label: "Pendente",
    className:
      "bg-yellow-500/20 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/30",
  },
  [DeliveryStatus.assigned]: {
    label: "Atribuído",
    className:
      "bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30",
  },
  [DeliveryStatus.inTransit]: {
    label: "Em Trânsito",
    className:
      "bg-orange-500/20 text-orange-300 border-orange-500/30 hover:bg-orange-500/30",
  },
  [DeliveryStatus.delivered]: {
    label: "Entregue",
    className:
      "bg-green-500/20 text-green-300 border-green-500/30 hover:bg-green-500/30",
  },
  [DeliveryStatus.cancelled]: {
    label: "Cancelado",
    className:
      "bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30",
  },
};

export function StatusBadge({ status }: { status: DeliveryStatus }) {
  const cfg = statusConfig[status];
  return (
    <Badge variant="outline" className={cfg.className}>
      {cfg.label}
    </Badge>
  );
}
