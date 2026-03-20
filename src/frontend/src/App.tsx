import { Toaster } from "@/components/ui/sonner";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { CenasRole, type DriverProfile, type UserProfile } from "./backend";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AdminDashboard from "./pages/AdminDashboard";
import ClienteDashboard from "./pages/ClienteDashboard";
import LandingPage from "./pages/LandingPage";
import MotoristaDashboard from "./pages/MotoristaDashboard";
import RegisterPage from "./pages/RegisterPage";

export type AppPage =
  | "landing"
  | "register-client"
  | "register-driver"
  | "client"
  | "driver"
  | "admin";

export type AppContextType = {
  userProfile: UserProfile | null;
  driverProfile: DriverProfile | null;
  isAdmin: boolean;
  onLogout: () => void;
  onRegisterSuccess: () => void;
  refetchProfile: () => void;
};

import { createContext, useContext } from "react";
export const AppContext = createContext<AppContextType>({
  userProfile: null,
  driverProfile: null,
  isAdmin: false,
  onLogout: () => {},
  onRegisterSuccess: () => {},
  refetchProfile: () => {},
});
export const useAppContext = () => useContext(AppContext);

export default function App() {
  const { identity, clear, isInitializing } = useInternetIdentity();
  const { actor, isFetching: isActorFetching } = useActor();
  const [page, setPage] = useState<AppPage>("landing");
  const [pendingRegisterType, setPendingRegisterType] = useState<
    "client" | "driver"
  >("client");

  const {
    data: userProfile,
    refetch: refetchProfile,
    isLoading: isProfileLoading,
  } = useQuery({
    queryKey: ["userProfile", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isActorFetching && !!identity,
  });

  const { data: isAdmin } = useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isActorFetching && !!identity,
  });

  const { data: driverProfile } = useQuery({
    queryKey: ["driverProfile", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      return actor.getDriverProfile(identity.getPrincipal());
    },
    enabled:
      !!actor &&
      !isActorFetching &&
      !!identity &&
      userProfile?.role === CenasRole.driver,
  });

  useEffect(() => {
    if (!identity) {
      setPage("landing");
      return;
    }
    if (isProfileLoading || isActorFetching) return;
    if (isAdmin) {
      setPage("admin");
      return;
    }
    if (!userProfile) {
      setPage(`register-${pendingRegisterType}`);
      return;
    }
    if (userProfile.role === CenasRole.client) {
      setPage("client");
      return;
    }
    if (userProfile.role === CenasRole.driver) {
      setPage("driver");
      return;
    }
    if (userProfile.role === CenasRole.admin) {
      setPage("admin");
      return;
    }
  }, [
    identity,
    userProfile,
    isAdmin,
    isProfileLoading,
    isActorFetching,
    pendingRegisterType,
  ]);

  const handleLogout = () => {
    clear();
    setPage("landing");
  };

  const handleRegisterSuccess = () => {
    refetchProfile();
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-body">A inicializar...</p>
        </div>
      </div>
    );
  }

  if (identity && (isActorFetching || isProfileLoading) && !userProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground font-body">
            A carregar perfil...
          </p>
        </div>
      </div>
    );
  }

  const ctxValue: AppContextType = {
    userProfile: userProfile ?? null,
    driverProfile: driverProfile ?? null,
    isAdmin: isAdmin ?? false,
    onLogout: handleLogout,
    onRegisterSuccess: handleRegisterSuccess,
    refetchProfile,
  };

  return (
    <AppContext.Provider value={ctxValue}>
      <Toaster richColors position="top-right" />
      {page === "landing" && (
        <LandingPage
          onSelectRegisterType={(type) => setPendingRegisterType(type)}
        />
      )}
      {(page === "register-client" || page === "register-driver") && (
        <RegisterPage
          type={page === "register-driver" ? "driver" : "client"}
          onSwitchType={(t) => setPage(`register-${t}`)}
        />
      )}
      {page === "client" && <ClienteDashboard />}
      {page === "driver" && <MotoristaDashboard />}
      {page === "admin" && <AdminDashboard />}
    </AppContext.Provider>
  );
}
