"use client";

import type { ReactNode } from "react";
import { track } from "@vercel/analytics";
import { whatsappUrl } from "@/constants";

type WhatsAppLinkProps = {
  ubicacion: string;
  sourceLabel?: string;
  message?: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
};

/**
 * Enlace a WhatsApp que registra el clic en Vercel Analytics.
 */
export function WhatsAppLink({
  ubicacion,
  sourceLabel,
  message,
  className,
  ariaLabel,
  children,
}: WhatsAppLinkProps) {
  return (
    <a
      href={whatsappUrl(message, sourceLabel ?? ubicacion)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={() => track("whatsapp_click", { ubicacion })}
      className={className}
    >
      {children}
    </a>
  );
}
