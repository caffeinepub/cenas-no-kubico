import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, Package2, Shield, Truck } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface LandingPageProps {
  onSelectRegisterType: (type: "client" | "driver") => void;
}

export default function LandingPage({
  onSelectRegisterType,
}: LandingPageProps) {
  const { login, isLoggingIn } = useInternetIdentity();
  const [email, setEmail] = useState("");
  const [showRegister, setShowRegister] = useState(false);

  const handleLogin = () => {
    login();
  };

  const handleRegisterAs = (type: "client" | "driver") => {
    onSelectRegisterType(type);
    login();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left: Branding */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:flex-1 flex flex-col justify-center px-8 py-16 lg:px-16 bg-gradient-to-br from-card to-background"
        >
          <div className="max-w-md">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <Package2 className="h-7 w-7 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl text-foreground">
                  Cenas no Kubico
                </h1>
                <p className="text-muted-foreground text-sm">Huambo, Angola</p>
              </div>
            </div>

            <h2 className="font-display font-bold text-4xl lg:text-5xl text-foreground leading-tight mb-6">
              Entregas rápidas no <span className="text-primary">Huambo</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-10">
              A plataforma de entregas mais confiável do Huambo. Ligue clientes
              e motoristas de forma simples e eficiente.
            </p>

            <div className="grid grid-cols-1 gap-4">
              {[
                {
                  icon: Truck,
                  title: "Motoristas verificados",
                  desc: "Todos os motoristas são aprovados pela nossa equipa",
                },
                {
                  icon: MapPin,
                  title: "Cobertura local",
                  desc: "Cobrimos todos os bairros do Huambo",
                },
                {
                  icon: Shield,
                  title: "Seguro e confiável",
                  desc: "Rastreamento em tempo real das suas encomendas",
                },
              ].map((feat, i) => (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <feat.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">
                      {feat.title}
                    </p>
                    <p className="text-muted-foreground text-xs">{feat.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right: Auth Card */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex items-center justify-center px-6 py-12 lg:w-[480px] bg-card border-l border-border"
        >
          <div className="w-full max-w-sm">
            {!showRegister ? (
              <Card className="bg-transparent border-none shadow-none">
                <CardHeader className="px-0">
                  <CardTitle className="font-display text-2xl text-foreground">
                    Bem-vindo de volta
                  </CardTitle>
                  <CardDescription>
                    Entre na sua conta para continuar
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                      data-ocid="login.input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-foreground">
                      Senha
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <Button
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                    onClick={handleLogin}
                    disabled={isLoggingIn}
                    data-ocid="login.primary_button"
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />A
                        entrar...
                      </>
                    ) : (
                      "Entrar"
                    )}
                  </Button>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setShowRegister(true)}
                      className="text-sm text-primary hover:underline"
                      data-ocid="landing.link"
                    >
                      Não tem conta? Registar
                    </button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-transparent border-none shadow-none">
                <CardHeader className="px-0">
                  <CardTitle className="font-display text-2xl text-foreground">
                    Criar conta
                  </CardTitle>
                  <CardDescription>
                    Como pretende usar a plataforma?
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0 space-y-4">
                  <button
                    type="button"
                    onClick={() => handleRegisterAs("client")}
                    disabled={isLoggingIn}
                    className="w-full p-4 border border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all text-left group"
                    data-ocid="landing.primary_button"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20">
                        <Package2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          Sou Cliente
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Quero enviar/receber encomendas
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRegisterAs("driver")}
                    disabled={isLoggingIn}
                    className="w-full p-4 border border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all text-left group"
                    data-ocid="landing.secondary_button"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20">
                        <Truck className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          Sou Motorista
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Quero fazer entregas
                        </p>
                      </div>
                    </div>
                  </button>

                  {isLoggingIn && (
                    <div
                      className="flex items-center justify-center gap-2 text-muted-foreground"
                      data-ocid="landing.loading_state"
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">A autenticar...</span>
                    </div>
                  )}

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setShowRegister(false)}
                      className="text-sm text-muted-foreground hover:text-foreground"
                      data-ocid="landing.link"
                    >
                      ← Voltar ao login
                    </button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-4 text-center bg-card">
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
