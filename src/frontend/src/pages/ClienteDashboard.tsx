import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MapPin, Package2, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useAppContext } from "../App";
import { type Delivery, DeliveryStatus } from "../backend";
import { Layout } from "../components/Layout";
import { MapView } from "../components/MapView";
import { StatusBadge } from "../components/StatusBadge";
import {
  useApprovedDrivers,
  useCancelDelivery,
  useCreateDelivery,
  useGetBairros,
  useMyDeliveries,
} from "../hooks/useQueries";

function DeliveryCard({
  delivery,
  index,
}: { delivery: Delivery; index: number }) {
  const cancelMutation = useCancelDelivery();

  const handleCancel = async () => {
    try {
      await cancelMutation.mutateAsync(delivery.id);
      toast.success("Entrega cancelada");
    } catch {
      toast.error("Erro ao cancelar entrega");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      data-ocid={`delivery.item.${index + 1}`}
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
                <span className="truncate">
                  {delivery.origin} → {delivery.destination}
                </span>
              </div>
              {delivery.description && (
                <p className="text-xs text-muted-foreground truncate">
                  {delivery.description}
                </p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-primary">
                {delivery.price.toString()} Kz
              </p>
              {delivery.status === DeliveryStatus.pending && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  disabled={cancelMutation.isPending}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 mt-1 h-7 px-2"
                  data-ocid={`delivery.delete_button.${index + 1}`}
                >
                  {cancelMutation.isPending ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <X className="h-3 w-3" />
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

export default function ClienteDashboard() {
  const { userProfile } = useAppContext();
  const { data: bairros = [], isLoading: bairrosLoading } = useGetBairros();
  const { data: myDeliveries = [], isLoading: deliveriesLoading } =
    useMyDeliveries();
  const { data: approvedDrivers = [] } = useApprovedDrivers();
  const createMutation = useCreateDelivery();

  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");

  const handleCreate = async () => {
    if (!origin || !destination || !price) {
      toast.error("Preencha origem, destino e preço");
      return;
    }
    const priceNum = Number.parseInt(price);
    if (Number.isNaN(priceNum) || priceNum <= 0) {
      toast.error("Preço inválido");
      return;
    }
    try {
      await createMutation.mutateAsync({
        origin,
        destination,
        description,
        price: BigInt(priceNum),
      });
      toast.success("Entrega criada com sucesso!");
      setOpen(false);
      setOrigin("");
      setDestination("");
      setDescription("");
      setPrice("");
    } catch {
      toast.error("Erro ao criar entrega");
    }
  };

  const drivers = approvedDrivers.map(([principal, profile]) => ({
    principal,
    profile,
  }));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="font-display font-bold text-2xl text-foreground">
            Olá, {userProfile?.name?.split(" ")[0] ?? "Cliente"}! 👋
          </h2>
          <p className="text-muted-foreground">Gerencie as suas entregas</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-lg text-foreground">
                As minhas entregas
              </h3>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="bg-primary text-primary-foreground"
                    data-ocid="delivery.primary_button"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nova entrega
                  </Button>
                </DialogTrigger>
                <DialogContent
                  className="bg-card border-border"
                  data-ocid="delivery.dialog"
                >
                  <DialogHeader>
                    <DialogTitle className="font-display text-foreground">
                      Criar nova entrega
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-foreground">
                        Bairro de origem *
                      </Label>
                      <Select value={origin} onValueChange={setOrigin}>
                        <SelectTrigger
                          className="bg-input border-border"
                          data-ocid="delivery.select"
                        >
                          <SelectValue placeholder="Seleccionar bairro" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {bairrosLoading ? (
                            <SelectItem value="loading" disabled>
                              A carregar...
                            </SelectItem>
                          ) : bairros.length === 0 ? (
                            <SelectItem value="empty" disabled>
                              Nenhum bairro disponível
                            </SelectItem>
                          ) : (
                            bairros.map((b) => (
                              <SelectItem key={b} value={b}>
                                {b}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-foreground">
                        Bairro de destino *
                      </Label>
                      <Select
                        value={destination}
                        onValueChange={setDestination}
                      >
                        <SelectTrigger
                          className="bg-input border-border"
                          data-ocid="delivery.select"
                        >
                          <SelectValue placeholder="Seleccionar bairro" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {bairros.map((b) => (
                            <SelectItem key={b} value={b}>
                              {b}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-foreground">Descrição</Label>
                      <Textarea
                        placeholder="Descreva o que está a enviar..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="bg-input border-border resize-none"
                        data-ocid="delivery.textarea"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-foreground">Preço (Kz) *</Label>
                      <div className="relative">
                        <Input
                          type="number"
                          placeholder="1500"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          className="bg-input border-border pr-10"
                          data-ocid="delivery.input"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                          Kz
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 border-border"
                        onClick={() => setOpen(false)}
                        data-ocid="delivery.cancel_button"
                      >
                        Cancelar
                      </Button>
                      <Button
                        className="flex-1 bg-primary text-primary-foreground"
                        onClick={handleCreate}
                        disabled={createMutation.isPending}
                        data-ocid="delivery.submit_button"
                      >
                        {createMutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />A
                            criar...
                          </>
                        ) : (
                          "Criar entrega"
                        )}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {deliveriesLoading ? (
              <div className="space-y-3" data-ocid="delivery.loading_state">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full bg-muted" />
                ))}
              </div>
            ) : myDeliveries.length === 0 ? (
              <Card
                className="bg-card border-border"
                data-ocid="delivery.empty_state"
              >
                <CardContent className="py-12 text-center">
                  <Package2 className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    Ainda não tem entregas.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Crie a sua primeira entrega!
                  </p>
                </CardContent>
              </Card>
            ) : (
              <AnimatePresence>
                <div className="space-y-3">
                  {myDeliveries.map((d, i) => (
                    <DeliveryCard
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
            <h3 className="font-display font-semibold text-lg text-foreground">
              Motoristas disponíveis
            </h3>
            <MapView drivers={drivers} height="350px" />
            <Card className="bg-card border-border">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground text-center">
                  <span className="text-primary font-semibold">
                    {drivers.length}
                  </span>{" "}
                  motorista(s) aprovado(s) online
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
