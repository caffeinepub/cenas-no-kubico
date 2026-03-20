import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Principal } from "@icp-sdk/core/principal";
import {
  BarChart3,
  CheckCircle2,
  Loader2,
  MapPin,
  Package2,
  Plus,
  Trash2,
  Truck,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { type Delivery, DeliveryStatus } from "../backend";
import { Layout } from "../components/Layout";
import { MapView } from "../components/MapView";
import { StatusBadge } from "../components/StatusBadge";
import {
  useAddBairro,
  useAllDeliveries,
  useApproveDriver,
  useApprovedDrivers,
  useAssignDelivery,
  useGetBairros,
  usePendingDrivers,
  useRejectDriver,
  useRemoveBairro,
} from "../hooks/useQueries";

const statusFilterOptions = [
  { value: "all", label: "Todos" },
  { value: DeliveryStatus.pending, label: "Pendentes" },
  { value: DeliveryStatus.assigned, label: "Atribuídos" },
  { value: DeliveryStatus.inTransit, label: "Em Trânsito" },
  { value: DeliveryStatus.delivered, label: "Entregues" },
  { value: DeliveryStatus.cancelled, label: "Cancelados" },
];

function StatsCards({ deliveries }: { deliveries: Delivery[] }) {
  const stats = [
    {
      label: "Total",
      value: deliveries.length,
      icon: Package2,
      color: "text-foreground",
    },
    {
      label: "Pendentes",
      value: deliveries.filter((d) => d.status === DeliveryStatus.pending)
        .length,
      icon: Package2,
      color: "text-yellow-400",
    },
    {
      label: "Em Trânsito",
      value: deliveries.filter((d) => d.status === DeliveryStatus.inTransit)
        .length,
      icon: Truck,
      color: "text-orange-400",
    },
    {
      label: "Entregues",
      value: deliveries.filter((d) => d.status === DeliveryStatus.delivered)
        .length,
      icon: CheckCircle2,
      color: "text-green-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
      {stats.map((s) => (
        <Card
          key={s.label}
          className="bg-card border-border"
          data-ocid="admin.card"
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const { data: allDeliveries = [], isLoading: deliveriesLoading } =
    useAllDeliveries();
  const { data: pendingDrivers = [], isLoading: pendingLoading } =
    usePendingDrivers();
  const { data: approvedDrivers = [] } = useApprovedDrivers();
  const { data: bairros = [], isLoading: bairrosLoading } = useGetBairros();

  const approveMutation = useApproveDriver();
  const rejectMutation = useRejectDriver();
  const assignMutation = useAssignDelivery();
  const addBairroMutation = useAddBairro();
  const removeBairroMutation = useRemoveBairro();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [assignDeliveryId, setAssignDeliveryId] = useState<string>("");
  const [assignDriverPrincipal, setAssignDriverPrincipal] =
    useState<string>("");
  const [newBairroName, setNewBairroName] = useState("");
  const [newBairroProvince, setNewBairroProvince] = useState("Huambo");

  const filteredDeliveries =
    statusFilter === "all"
      ? allDeliveries
      : allDeliveries.filter((d) => d.status === statusFilter);

  const handleApprove = async (principal: Principal) => {
    try {
      await approveMutation.mutateAsync(principal);
      toast.success("Motorista aprovado!");
    } catch {
      toast.error("Erro ao aprovar motorista");
    }
  };

  const handleReject = async (principal: Principal) => {
    try {
      await rejectMutation.mutateAsync(principal);
      toast.success("Motorista rejeitado");
    } catch {
      toast.error("Erro ao rejeitar motorista");
    }
  };

  const handleAssign = async () => {
    if (!assignDeliveryId || !assignDriverPrincipal) {
      toast.error("Seleccione uma entrega e um motorista");
      return;
    }
    try {
      const driver = approvedDrivers.find(
        ([p]) => p.toString() === assignDriverPrincipal,
      );
      if (!driver) {
        toast.error("Motorista não encontrado");
        return;
      }
      await assignMutation.mutateAsync({
        deliveryId: BigInt(assignDeliveryId),
        driverPrincipal: driver[0],
      });
      toast.success("Entrega atribuída com sucesso!");
      setAssignDeliveryId("");
      setAssignDriverPrincipal("");
    } catch {
      toast.error("Erro ao atribuir entrega");
    }
  };

  const handleAddBairro = async () => {
    if (!newBairroName.trim()) {
      toast.error("Nome do bairro é obrigatório");
      return;
    }
    try {
      await addBairroMutation.mutateAsync({
        name: newBairroName.trim(),
        province: newBairroProvince,
      });
      toast.success("Bairro adicionado!");
      setNewBairroName("");
    } catch {
      toast.error("Erro ao adicionar bairro");
    }
  };

  const handleRemoveBairro = async (name: string) => {
    try {
      await removeBairroMutation.mutateAsync(name);
      toast.success("Bairro removido");
    } catch {
      toast.error("Erro ao remover bairro");
    }
  };

  const mapDrivers = approvedDrivers.map(([principal, profile]) => ({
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
            Painel de Administração
          </h2>
          <p className="text-muted-foreground">Gestão completa do sistema</p>
        </motion.div>

        <StatsCards deliveries={allDeliveries} />

        <Tabs defaultValue="deliveries" className="space-y-6">
          <TabsList className="bg-muted border border-border">
            <TabsTrigger
              value="deliveries"
              className="data-[state=active]:bg-card"
              data-ocid="admin.tab"
            >
              <Package2 className="h-4 w-4 mr-2" />
              Entregas
            </TabsTrigger>
            <TabsTrigger
              value="drivers"
              className="data-[state=active]:bg-card"
              data-ocid="admin.tab"
            >
              <Truck className="h-4 w-4 mr-2" />
              Motoristas
              {pendingDrivers.length > 0 && (
                <Badge className="ml-2 bg-primary text-primary-foreground text-xs h-5 px-1.5">
                  {pendingDrivers.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="clients"
              className="data-[state=active]:bg-card"
              data-ocid="admin.tab"
            >
              <Users className="h-4 w-4 mr-2" />
              Mapa
            </TabsTrigger>
            <TabsTrigger
              value="bairros"
              className="data-[state=active]:bg-card"
              data-ocid="admin.tab"
            >
              <MapPin className="h-4 w-4 mr-2" />
              Bairros
            </TabsTrigger>
          </TabsList>

          {/* Entregas Tab */}
          <TabsContent value="deliveries" className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger
                    className="bg-input border-border"
                    data-ocid="admin.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {statusFilterOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Assign form */}
              <Card className="bg-card border-border sm:w-80">
                <CardContent className="p-3">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                    Atribuir entrega
                  </p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="ID entrega"
                      value={assignDeliveryId}
                      onChange={(e) => setAssignDeliveryId(e.target.value)}
                      className="bg-input border-border text-sm h-8"
                      data-ocid="admin.input"
                    />
                    <Select
                      value={assignDriverPrincipal}
                      onValueChange={setAssignDriverPrincipal}
                    >
                      <SelectTrigger
                        className="bg-input border-border h-8 text-sm"
                        data-ocid="admin.select"
                      >
                        <SelectValue placeholder="Motorista" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {approvedDrivers.map(([p, profile]) => (
                          <SelectItem key={p.toString()} value={p.toString()}>
                            {profile.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      className="bg-primary text-primary-foreground h-8 px-3"
                      onClick={handleAssign}
                      disabled={assignMutation.isPending}
                      data-ocid="admin.primary_button"
                    >
                      {assignMutation.isPending ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        "OK"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {deliveriesLoading ? (
              <div className="space-y-2" data-ocid="admin.loading_state">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 w-full bg-muted" />
                ))}
              </div>
            ) : filteredDeliveries.length === 0 ? (
              <Card
                className="bg-card border-border"
                data-ocid="admin.empty_state"
              >
                <CardContent className="py-10 text-center">
                  <p className="text-muted-foreground">
                    Nenhuma entrega encontrada
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-card border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-muted-foreground">
                        ID
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Rota
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Estado
                      </TableHead>
                      <TableHead className="text-muted-foreground text-right">
                        Preço
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDeliveries.map((d, i) => (
                      <TableRow
                        key={d.id.toString()}
                        className="border-border hover:bg-secondary/50"
                        data-ocid={`admin.row.${i + 1}`}
                      >
                        <TableCell className="text-muted-foreground text-sm">
                          #{d.id.toString()}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-foreground">
                            {d.origin} → {d.destination}
                          </span>
                          {d.description && (
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {d.description}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={d.status} />
                        </TableCell>
                        <TableCell className="text-right font-semibold text-primary">
                          {d.price.toString()} Kz
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
          </TabsContent>

          {/* Motoristas Tab */}
          <TabsContent value="drivers" className="space-y-6">
            {/* Pending */}
            <div>
              <h3 className="font-display font-semibold text-foreground mb-3">
                Aguardando aprovação
                {pendingDrivers.length > 0 && (
                  <Badge className="ml-2 bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                    {pendingDrivers.length}
                  </Badge>
                )}
              </h3>
              {pendingLoading ? (
                <div className="space-y-2" data-ocid="drivers.loading_state">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 w-full bg-muted" />
                  ))}
                </div>
              ) : pendingDrivers.length === 0 ? (
                <Card
                  className="bg-card border-border"
                  data-ocid="drivers.empty_state"
                >
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground text-sm">
                      Nenhum motorista pendente
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {pendingDrivers.map(([principal, driverProfile], i) => (
                    <Card
                      key={principal.toString()}
                      className="bg-card border-border"
                      data-ocid={`drivers.item.${i + 1}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-medium text-foreground text-sm truncate">
                              {principal.toString().slice(0, 20)}...
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Carta: {driverProfile.licenseNumber}
                            </p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Button
                              size="sm"
                              className="bg-green-500/20 text-green-300 hover:bg-green-500/30 border-green-500/30"
                              variant="outline"
                              onClick={() => handleApprove(principal)}
                              disabled={approveMutation.isPending}
                              data-ocid={`drivers.confirm_button.${i + 1}`}
                            >
                              {approveMutation.isPending ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Aprovar
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-500/30 text-red-300 hover:bg-red-500/10"
                              onClick={() => handleReject(principal)}
                              disabled={rejectMutation.isPending}
                              data-ocid={`drivers.delete_button.${i + 1}`}
                            >
                              {rejectMutation.isPending ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Rejeitar
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Approved */}
            <div>
              <h3 className="font-display font-semibold text-foreground mb-3">
                Motoristas aprovados
                <Badge className="ml-2 bg-green-500/20 text-green-300 border-green-500/30">
                  {approvedDrivers.length}
                </Badge>
              </h3>
              <div className="space-y-2">
                {approvedDrivers.map(([principal, profile], i) => (
                  <Card
                    key={principal.toString()}
                    className="bg-card border-border"
                    data-ocid={`approvedDrivers.item.${i + 1}`}
                  >
                    <CardContent className="p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Truck className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-foreground text-sm">
                          {profile.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {profile.phone}
                        </p>
                      </div>
                      <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                        Aprovado
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Map Tab */}
          <TabsContent value="clients" className="space-y-4">
            <h3 className="font-display font-semibold text-foreground">
              Mapa de motoristas - Huambo
            </h3>
            <MapView drivers={mapDrivers} height="500px" />
          </TabsContent>

          {/* Bairros Tab */}
          <TabsContent value="bairros" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="font-display text-foreground text-base">
                  Adicionar bairro
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Nome do bairro
                    </Label>
                    <Input
                      placeholder="ex: Bairro Tchivinguiro"
                      value={newBairroName}
                      onChange={(e) => setNewBairroName(e.target.value)}
                      className="bg-input border-border"
                      data-ocid="bairros.input"
                    />
                  </div>
                  <div className="w-36 space-y-1">
                    <Label className="text-xs text-muted-foreground">
                      Província
                    </Label>
                    <Input
                      value={newBairroProvince}
                      onChange={(e) => setNewBairroProvince(e.target.value)}
                      className="bg-input border-border"
                      data-ocid="bairros.input"
                    />
                  </div>
                  <div className="pt-5">
                    <Button
                      className="bg-primary text-primary-foreground"
                      onClick={handleAddBairro}
                      disabled={addBairroMutation.isPending}
                      data-ocid="bairros.primary_button"
                    >
                      {addBairroMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-1" />
                          Adicionar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {bairrosLoading ? (
              <div className="space-y-2" data-ocid="bairros.loading_state">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full bg-muted" />
                ))}
              </div>
            ) : bairros.length === 0 ? (
              <Card
                className="bg-card border-border"
                data-ocid="bairros.empty_state"
              >
                <CardContent className="py-8 text-center">
                  <MapPin className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">
                    Nenhum bairro registado
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {bairros.map((b, i) => (
                  <Card
                    key={b}
                    className="bg-card border-border"
                    data-ocid={`bairros.item.${i + 1}`}
                  >
                    <CardContent className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span className="text-sm text-foreground">{b}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10"
                        onClick={() => handleRemoveBairro(b)}
                        disabled={removeBairroMutation.isPending}
                        data-ocid={`bairros.delete_button.${i + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
