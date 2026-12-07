import { FAQS } from "@/constants";
import { PlusIcon } from "@/components/icons";
import { WhatsAppLink } from "@/components/whatsapp-link";

export function Faq() {
  return (
    <section id="faq" className="border-t border-line/70 bg-cream-deep/40">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-clay">
            <span className="h-px w-8 bg-clay/50" aria-hidden />
            Preguntas frecuentes
          </p>
          <h2 className="mt-5 text-balance text-3xl leading-[1.08] text-ink sm:text-4xl lg:text-[2.9rem]">
            Lo que suelen
            <span className="italic text-clay"> preguntarnos.</span>
          </h2>
          <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-ink-soft">
            Si tu duda no aparece aquí, escríbenos por WhatsApp. Preferimos
            responder con claridad antes que dejar cosas en el aire.
          </p>
          <WhatsAppLink
            ubicacion="preguntas_frecuentes"
            sourceLabel="preguntas frecuentes"
            className="mt-7 inline-flex items-center justify-center rounded-full border border-clay/40 bg-cream px-6 py-3.5 text-sm font-semibold text-clay transition hover:border-clay hover:bg-clay hover:text-cream"
          >
            Hacer una pregunta
          </WhatsAppLink>
        </div>

        <div className="divide-y divide-line border-t border-line">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <h3 className="max-w-xl text-lg font-medium leading-snug text-ink sm:text-xl">
                  {faq.question}
                </h3>
                <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-clay/30 text-clay transition group-open:rotate-45 group-open:bg-clay group-open:text-cream">
                  <PlusIcon className="h-4 w-4" />
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
