"use client";

import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { TextField, type TextFieldProps } from "./TextField";

export interface PasswordFieldProps extends Omit<TextFieldProps, "type"> {
  /** Rendered under the field (strength meter). */
  strength?: ReactNode;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ strength, inputClassName, ...rest }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="w-full">
        <div className="relative">
          <TextField
            ref={ref}
            {...rest}
            inputClassName={cn("pr-12", inputClassName)}
            type={visible ? "text" : "password"}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? t("ui.hidePassword") : t("ui.showPassword")}
            aria-pressed={visible}
            className="absolute bottom-1.5 right-0 flex size-11 items-center justify-center rounded-field text-text-2 focus-visible:outline-2 focus-visible:outline-accent"
          >
            {visible ? (
              <EyeOff aria-hidden className="size-5" />
            ) : (
              <Eye aria-hidden className="size-5" />
            )}
          </button>
        </div>
        {strength}
      </div>
    );
  },
);
