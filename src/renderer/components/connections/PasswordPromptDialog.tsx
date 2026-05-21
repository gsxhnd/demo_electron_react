import { useState } from "react";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface PasswordPromptDialogProps {
  open: boolean;
  hostLabel: string;
  onCancel: () => void;
  onSubmit: (password: string) => void;
}

export function PasswordPromptDialog({
  open,
  hostLabel,
  onCancel,
  onSubmit,
}: PasswordPromptDialogProps) {
  const { t } = useTranslation();
  const [password, setPassword] = useState("");

  const handleSubmit = () => {
    onSubmit(password);
    setPassword("");
  };

  const handleCancel = () => {
    setPassword("");
    onCancel();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open: boolean) => {
        if (!open) handleCancel();
      }}
    >
      <DialogContent showCloseButton className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("settings.passwordPromptTitle")}</DialogTitle>
          <DialogDescription>
            {t("settings.passwordPromptDesc", { host: hostLabel })}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prompt-password">{t("settings.password")}</Label>
            <Input
              id="prompt-password"
              type="password"
              placeholder={t("settings.password")}
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key === "Enter") handleSubmit();
              }}
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={handleCancel}>
              {t("ui.cancel")}
            </Button>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!password.trim()}
            >
              {t("welcome.connect")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
