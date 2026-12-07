"use client";

import { WhatsAppIcon } from "@/components/icons";
import { WhatsAppLink } from "@/components/whatsapp-link";

export function WhatsAppButton() {
  return (
    <WhatsAppLink
      ubicacion="boton_flotante"
      sourceLabel="botón flotante"
      ariaLabel="Escríbenos por WhatsApp"
      className="group fixed bottom-5 right-4 z-[60] inline-flex items-center gap-3 rounded-full bg-whatsapp p-2 pr-2 text-cream shadow-lift ring-1 ring-black/5 transition hover:bg-whatsapp-dark sm:bottom-6 sm:right-6 sm:pr-5"
    >
      <span className="grid h-12 w-12 place-items-center rounded-full bg-cream/15">
        <WhatsAppIcon className="h-7 w-7" />
      </span>
      <span className="hidden text-sm font-semibold tracking-wide sm:inline">
        Escríbenos
      </span>
    </WhatsAppLink>
  );
}
