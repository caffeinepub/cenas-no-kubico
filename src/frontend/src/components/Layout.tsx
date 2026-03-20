import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, Package2 } from "lucide-react";
import type { ReactNode } from "react";
import { useAppContext } from "../App";
import { CenasRole } from "../backend";

const roleLabel: Record<string, string> = {
  [CenasRole.client]: "Cliente",
  [CenasRole.driver]: "Motorista",
  [CenasRole.admin]: "Administrador",
};

export function Layout({ children }: { children: ReactNode }) {
  const { userProfile, isAdmin, onLogout } = useAppContext();

  const displayRole = isAdmin
    ? "Administrador"
    : userProfile?.role
      ? roleLabel[userProfile.role]
      : "";
  const initials = userProfile?.name
    ? userProfile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <Package2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <span className="font-display font-bold text-foreground text-lg leading-none">
                Cenas no Kubico
              </span>
              <div className="text-xs text-muted-foreground">
                Huambo, Angola
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {userProfile && (
              <div className="hidden sm:flex items-center gap-2">
                <Avatar className="h-8 w-8 border border-border">
                  <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground leading-none">
                    {userProfile.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{displayRole}</p>
                </div>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              data-ocid="nav.button"
              className="border-border hover:bg-secondary"
            >
              <LogOut className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border py-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Construído com ❤️ usando{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
