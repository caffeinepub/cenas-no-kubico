import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Package2,
  Truck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { useAppContext } from "../App";
import { DeliveryStatus, DriverApprovalStatus } from "../backend";
import type { Delivery } from "../backend";
import { Layout } from "../components/Layout";
import { StatusBadge } from "../components/StatusBadge";
import {
  useAvailableDeliveries,
  useMyDeliveries,
  useUpdateDeliveryStatus,
} from "../hooks/useQueries";

function AvailableDeliveryCard({
  delivery,
  index,
}: { delivery: Delivery; index: number }) {
  const updateMutation = useUpdateDeliveryStatus();

  const handleAccept = async () => {
    try {
      await updateMutation.mutateAsync({
        id: delivery.id,
        status: DeliveryStatus.inTransit,
        notes: "Motorista aceitou a entrega",
      });
      toast.success("Entrega aceite!");
    } catch {
      toast.error("Erro ao aceitar entrega");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      data-ocid={`available.item.${index + 1}`}
    >
      <Card className="bg-card border-border hover:border-primary/30 transition-colors">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status={delivery.status} />
                <span className="text-xs text-muted-foreground">
                  #{delivery.id.toString()}
                </span>
              </div>
              <div className="flex items-center gap-1 text-sm text-foreground mb-1">
                <MapPin className="h-3 w-3 text-primary flex-shrink-0" />
                <span>
                  {delivery.origin} → {delivery.destination}
                </span>
              </div>
              {delivery.description && (
                <p className="text-xs text-muted-foreground">
                  {delivery.description}
                </p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-primary text-lg">
                {delivery.price.toString()} Kz
              </p>
              <Button
                size="sm"
                className="mt-2 bg-primary text-primary-foreground"
                onClick={handleAccept}
                disabled={updateMutation.isPending}
                data-ocid={`available.primary_button.${index + 1}`}
              >
                {updateMutation.isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  "Aceitar"
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MyDeliveryCard({
  delivery,
  index,
}: { delivery: Delivery; index: number }) {
  const updateMutation = useUpdateDeliveryStatus();

  const handleMarkDelivered = async () => {
    try {
      await updateMutation.mutateAsync({
        id: delivery.id,
        status: DeliveryStatus.delivered,
        notes: "Entrega realizada com sucesso",
      });
      toast.success("Entrega marcada como entregue!");
    } catch {
      toast.error("Erro ao actualizar estado");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      data-ocid={`mydelivery.item.${index + 1}`}
    >
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status={delivery.status} />
              </div>
              <div className="flex items-center gap-1 text-sm text-foreground mb-1">
                <MapPin className="h-3 w-3 text-primary flex-shrink-0" />
                <span>
                  {delivery.origin} → {delivery.destination}
                </span>
              </div>
              {delivery.notes && (
                <p className="text-xs text-muted-foreground">
                  {delivery.notes}
                </p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-primary">
                {delivery.price.toString()} Kz
              </p>
              {delivery.status === DeliveryStatus.inTransit && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 border-green-500/30 text-green-300 hover:bg-green-500/10"
                  onClick={handleMarkDelivered}
                  disabled={updateMutation.isPending}
                  data-ocid={`mydelivery.save_button.${index + 1}`}
                >
                  {updateMutation.isPending ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Entregue
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function MotoristaDashboard() {
  const { userProfile, driverProfile } = useAppContext();
  const { data: availableDeliveries = [], isLoading: availableLoading } =
    useAvailableDeliveries();
  const { data: myDeliveries = [], isLoading: myLoading } = useMyDeliveries();

  const isApproved =
    driverProfile?.approvalStatus === DriverApprovalStatus.approved;
  const isPending =
    driverProfile?.approvalStatus === DriverApprovalStatus.pending ||
    !driverProfile;

  const myActiveDeliveries = myDeliveries.filter(
    (d) =>
      d.status === DeliveryStatus.assigned ||
      d.status === DeliveryStatus.inTransit,
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="font-display font-bold text-2xl text-foreground">
            Olá, {userProfile?.name?.split(" ")[0] ?? "Motorista"}! 🛵
          </h2>
          <p className="text-muted-foreground">Painel do motorista</p>
        </motion.div>

        {!isApproved && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`mb-6 p-4 rounded-lg border flex items-start gap-3 ${
              isPending
                ? "bg-yellow-500/10 border-yellow-500/30"
                : "bg-red-500/10 border-red-500/30"
            }`}
            data-ocid="driver.panel"
          >
            <AlertCircle
              className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                isPending ? "text-yellow-400" : "text-red-400"
              }`}
            />
            <div>
              <p
                className={`font-semibold ${
                  isPending ? "text-yellow-300" : "text-red-300"
                }`}
              >
                {isPending ? "Conta em análise" : "Conta rejeitada"}
              </p>
              <p className="text-sm text-muted-foreground">
                {isPending
                  ? "O seu registo está a ser verificado. Receberá uma notificação assim que for aprovado."
                  : "O seu pedido foi rejeitado. Entre em contacto com o suporte para mais informações."}
              </p>
            </div>
          </motion.div>
        )}

        {isApproved && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg text-foreground">
                  Entregas disponíveis
                </h3>
                <Badge
                  variant="outline"
                  className="border-primary/30 text-primary"
                >
                  {availableDeliveries.length}
                </Badge>
              </div>

              {availableLoading ? (
                <div className="space-y-3" data-ocid="available.loading_state">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-20 w-full bg-muted" />
                  ))}
                </div>
              ) : availableDeliveries.length === 0 ? (
                <Card
                  className="bg-card border-border"
                  data-ocid="available.empty_state"
                >
                  <CardContent className="py-10 text-center">
                    <Package2 className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground text-sm">
                      Nenhuma entrega disponível
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <AnimatePresence>
                  <div className="space-y-3">
                    {availableDeliveries.map((d, i) => (
                      <AvailableDeliveryCard
                        key={d.id.toString()}
                        delivery={d}
                        index={i}
                      />
                    ))}
                  </div>
                </AnimatePresence>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-lg text-foreground">
                  As minhas entregas
                </h3>
                <Badge
                  variant="outline"
                  className="border-primary/30 text-primary"
                >
                  {myActiveDeliveries.length}
                </Badge>
              </div>

              {myLoading ? (
                <div className="space-y-3" data-ocid="mydelivery.loading_state">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-20 w-full bg-muted" />
                  ))}
                </div>
              ) : myActiveDeliveries.length === 0 ? (
                <Card
                  className="bg-card border-border"
                  data-ocid="mydelivery.empty_state"
                >
                  <CardContent className="py-10 text-center">
                    <Truck className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground text-sm">
                      Sem entregas activas
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <AnimatePresence>
                  <div className="space-y-3">
                    {myActiveDeliveries.map((d, i) => (
                      <MyDeliveryCard
                        key={d.id.toString()}
                        delivery={d}
                        index={i}
                      />
                    ))}
                  </div>
                </AnimatePresence>
              )}
            </div>
          </div>
        )}

        {isApproved && (
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[
              { label: "Total", value: myDeliveries.length, icon: Package2 },
              {
                label: "Em Trânsito",
                value: myDeliveries.filter(
                  (d) => d.status === DeliveryStatus.inTransit,
                ).length,
                icon: Truck,
              },
              {
                label: "Entregues",
                value: myDeliveries.filter(
                  (d) => d.status === DeliveryStatus.delivered,
                ).length,
                icon: CheckCircle2,
              },
            ].map((stat) => (
              <Card key={stat.label} className="bg-card border-border">
                <CardContent className="p-4 text-center">
                  <stat.icon className="h-5 w-5 text-primary mx-auto mb-1" />
                  <p className="text-2xl font-bold text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
