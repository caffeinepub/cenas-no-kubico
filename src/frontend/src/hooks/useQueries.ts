import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Delivery, DeliveryStatus } from "../backend";
import { useActor } from "./useActor";

export function useGetBairros() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["bairros"],
    queryFn: async () => {
      if (!actor) return [] as string[];
      return actor.getBairros();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyDeliveries() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myDeliveries"],
    queryFn: async () => {
      if (!actor) return [] as Delivery[];
      return actor.listMyDeliveries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAvailableDeliveries() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["availableDeliveries"],
    queryFn: async () => {
      if (!actor) return [] as Delivery[];
      return actor.listAvailableDeliveries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllDeliveries() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allDeliveries"],
    queryFn: async () => {
      if (!actor) return [] as Delivery[];
      return actor.listAllDeliveries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePendingDrivers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["pendingDrivers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPendingDrivers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApprovedDrivers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["approvedDrivers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listApprovedDrivers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateDelivery() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      origin,
      destination,
      description,
      price,
    }: {
      origin: string;
      destination: string;
      description: string;
      price: bigint;
    }) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.createDelivery(origin, destination, description, price);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myDeliveries"] }),
  });
}

export function useUpdateDeliveryStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      notes,
    }: {
      id: bigint;
      status: DeliveryStatus;
      notes: string;
    }) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.updateDeliveryStatus(id, status, notes);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myDeliveries"] });
      qc.invalidateQueries({ queryKey: ["availableDeliveries"] });
      qc.invalidateQueries({ queryKey: ["allDeliveries"] });
    },
  });
}

export function useCancelDelivery() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.cancelDelivery(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["myDeliveries"] }),
  });
}

export function useApproveDriver() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.approveDriver(principal);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pendingDrivers"] });
      qc.invalidateQueries({ queryKey: ["approvedDrivers"] });
    },
  });
}

export function useRejectDriver() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.rejectDriver(principal);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pendingDrivers"] }),
  });
}

export function useAssignDelivery() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      deliveryId,
      driverPrincipal,
    }: {
      deliveryId: bigint;
      driverPrincipal: Principal;
    }) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.assignDeliveryToDriver(deliveryId, driverPrincipal);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allDeliveries"] }),
  });
}

export function useAddBairro() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      province,
    }: { name: string; province: string }) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.addBairro(name, province);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bairros"] }),
  });
}

export function useRemoveBairro() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Sem ligação ao servidor");
      return actor.removeBairro(name);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bairros"] }),
  });
}
