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
import { Loader2, Package2, Truck, Upload, User } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useAppContext } from "../App";
import { ExternalBlob } from "../backend";
import { useActor } from "../hooks/useActor";

interface RegisterPageProps {
  type: "client" | "driver";
  onSwitchType: (type: "client" | "driver") => void;
}

async function fileToExternalBlob(file: File): Promise<ExternalBlob> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  return ExternalBlob.fromBytes(bytes);
}

function FileInput({
  label,
  accept,
  onChange,
  preview,
  "data-ocid": dataOcid,
}: {
  label: string;
  accept?: string;
  onChange: (file: File) => void;
  preview?: string;
  "data-ocid"?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };
  return (
    <div className="space-y-2">
      <Label className="text-foreground">{label}</Label>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        className="w-full border-2 border-dashed border-border rounded-lg p-4 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all text-center"
        data-ocid={dataOcid}
      >
        {preview ? (
          <img
            src={preview}
            alt="preview"
            className="h-24 w-auto mx-auto rounded object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Upload className="h-8 w-8" />
            <span className="text-sm">Clique para seleccionar</span>
          </div>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept || "image/*"}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onChange(f);
        }}
      />
    </div>
  );
}

export default function RegisterPage({
  type,
  onSwitchType,
}: RegisterPageProps) {
  const { actor } = useActor();
  const { onRegisterSuccess } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [biNumber, setBiNumber] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");

  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseFront, setLicenseFront] = useState<File | null>(null);
  const [licenseFrontPreview, setLicenseFrontPreview] = useState("");
  const [licenseBack, setLicenseBack] = useState<File | null>(null);
  const [licenseBackPreview, setLicenseBackPreview] = useState("");

  const handleFileChange = (
    file: File,
    setter: (f: File) => void,
    previewSetter: (s: string) => void,
  ) => {
    setter(file);
    previewSetter(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!actor) {
      toast.error("Sem ligação ao servidor");
      return;
    }
    if (!name || !email || !phone || !biNumber || !profilePhoto) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    if (
      type === "driver" &&
      (!licenseNumber || !licenseFront || !licenseBack)
    ) {
      toast.error("Preencha todos os campos da carta de condução");
      return;
    }

    setIsLoading(true);
    try {
      const photoBlob = await fileToExternalBlob(profilePhoto);
      if (type === "client") {
        await actor.registerClient(name, email, phone, biNumber, photoBlob);
      } else {
        const [frontBlob, backBlob] = await Promise.all([
          fileToExternalBlob(licenseFront!),
          fileToExternalBlob(licenseBack!),
        ]);
        await actor.registerDriver(
          name,
          email,
          phone,
          biNumber,
          photoBlob,
          licenseNumber,
          frontBlob,
          backBlob,
        );
      }
      toast.success("Registo concluído com sucesso!");
      onRegisterSuccess();
    } catch (err) {
      console.error(err);
      toast.error("Erro ao registar. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
            <Package2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-lg text-foreground">
            Cenas no Kubico
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl"
        >
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  {type === "client" ? (
                    <User className="h-5 w-5 text-primary" />
                  ) : (
                    <Truck className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div>
                  <CardTitle className="font-display text-xl text-foreground">
                    {type === "client"
                      ? "Registo de Cliente"
                      : "Registo de Motorista"}
                  </CardTitle>
                  <CardDescription>
                    {type === "client"
                      ? "Crie a sua conta de cliente"
                      : "Junte-se à nossa rede de motoristas"}
                  </CardDescription>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onSwitchType("client")}
                  className={`flex-1 py-1.5 text-sm rounded-md border transition-all ${
                    type === "client"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid="register.tab"
                >
                  Sou Cliente
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchType("driver")}
                  className={`flex-1 py-1.5 text-sm rounded-md border transition-all ${
                    type === "driver"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid="register.tab"
                >
                  Sou Motorista
                </button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Nome completo *</Label>
                  <Input
                    placeholder="João Silva"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-input border-border"
                    data-ocid="register.input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Email *</Label>
                  <Input
                    type="email"
                    placeholder="joao@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-input border-border"
                    data-ocid="register.input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Telefone *</Label>
                  <Input
                    placeholder="+244 9xx xxx xxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-input border-border"
                    data-ocid="register.input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Número do BI *</Label>
                  <Input
                    placeholder="00XXXXXXXXXXXX"
                    value={biNumber}
                    onChange={(e) => setBiNumber(e.target.value)}
                    className="bg-input border-border"
                    data-ocid="register.input"
                  />
                </div>
              </div>

              <FileInput
                label="Foto de perfil *"
                accept="image/*"
                onChange={(f) =>
                  handleFileChange(f, setProfilePhoto, setProfilePhotoPreview)
                }
                preview={profilePhotoPreview}
                data-ocid="register.upload_button"
              />

              {type === "driver" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4 pt-2 border-t border-border"
                >
                  <p className="text-sm font-medium text-foreground">
                    Carta de condução
                  </p>
                  <div className="space-y-2">
                    <Label className="text-foreground">Número da carta *</Label>
                    <Input
                      placeholder="AO-XXXXXXXX"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      className="bg-input border-border"
                      data-ocid="register.input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FileInput
                      label="Carta - Frente *"
                      accept="image/*"
                      onChange={(f) =>
                        handleFileChange(
                          f,
                          setLicenseFront,
                          setLicenseFrontPreview,
                        )
                      }
                      preview={licenseFrontPreview}
                      data-ocid="register.upload_button"
                    />
                    <FileInput
                      label="Carta - Verso *"
                      accept="image/*"
                      onChange={(f) =>
                        handleFileChange(
                          f,
                          setLicenseBack,
                          setLicenseBackPreview,
                        )
                      }
                      preview={licenseBackPreview}
                      data-ocid="register.upload_button"
                    />
                  </div>
                </motion.div>
              )}

              <Button
                className="w-full bg-primary text-primary-foreground font-semibold"
                onClick={handleSubmit}
                disabled={isLoading}
                data-ocid="register.submit_button"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />A
                    registar...
                  </>
                ) : (
                  "Criar conta"
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
