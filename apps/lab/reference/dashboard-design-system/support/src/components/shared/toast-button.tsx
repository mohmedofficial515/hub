/**
 * @file Button that shows a sonner toast of the chosen variant, message and action when clicked
 *
 */

import React from "react";
import { toast, type ExternalToast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";

export interface ToastButtonProps extends Omit<ButtonProps, "onClick"> {
  /** Maps to the matching sonner method (`toast.success`, `toast.error`, ...). */
  toastVariant?: "success" | "error" | "info" | "warning" | "default";
  toastMessage?: string;
  toastDescription?: string;
  toastIcon?: React.ReactNode;
  toastClassName?: string;
  toastAction?: {
    label: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  };
}

export function ToastButton({
  toastVariant = "default",
  toastMessage = "",
  toastDescription,
  toastIcon,
  toastClassName,
  toastAction,
  children,
  ...props
}: ToastButtonProps) {
  const handleClick = () => {
    const options: ExternalToast = {};
    if (toastDescription) options.description = toastDescription;
    if (toastIcon) options.icon = toastIcon;
    if (toastClassName) options.className = toastClassName;
    if (toastAction) options.action = toastAction;

    switch (toastVariant) {
      case "success":
        toast.success(toastMessage, options);
        break;
      case "error":
        toast.error(toastMessage, options);
        break;
      case "info":
        toast.info(toastMessage, options);
        break;
      case "warning":
        toast.warning(toastMessage, options);
        break;
      default:
        toast(toastMessage, options);
        break;
    }
  };

  return (
    <Button onClick={handleClick} {...props}>
      {children}
    </Button>
  );
}
