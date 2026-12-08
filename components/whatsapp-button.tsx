"use client";

import { WhatsAppIcon } from "@/components/icons";
import { WhatsAppLink } from "@/components/whatsapp-link";

export function WhatsAppButton() {
  return (
    <WhatsAppLink
      ubicacion="boton_flotante"
      sourceLabel="botón flotante"
      ariaLabel="Escríbenos por WhatsApp"
      className="group fixed bottom-5 right-4 z-[60] inline-flex items-center gap-2.5 rounded-full bg-ink p-1.5 pr-1.5 text-offwhite shadow-inset transition hover:opacity-92 active:opacity-80 sm:bottom-6 sm:right-6 sm:pr-4"
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-offwhite/10">
        <WhatsAppIcon className="h-5 w-5" />
      </span>
      <span className="hidden text-sm font-normal sm:inline">Escríbenos</span>
    </WhatsAppLink>
  );
}
