import { FAQS } from "@/constants";
import { PlusIcon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { WhatsAppLink } from "@/components/whatsapp-link";

export function Faq() {
  return (
    <section id="faq" className="relative">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-28">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SectionHeading
            eyebrow="Preguntas frecuentes"
            title="Lo que suelen preguntarnos."
            description="Si tu duda no aparece aquí, escríbenos por WhatsApp. Preferimos responder con claridad antes que dejar cosas en el aire."
          />
          <WhatsAppLink
            ubicacion="preguntas_frecuentes"
            sourceLabel="preguntas frecuentes"
            className="btn-ghost mt-7 px-5 py-2.5"
          >
            Hacer una pregunta
          </WhatsAppLink>
        </div>

        <div className="reveal divide-y divide-line border-t border-line">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <h3 className="max-w-xl text-[1.0625rem] font-medium leading-[1.4] text-ink sm:text-lg">
                  {faq.question}
                </h3>
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition group-open:rotate-45 group-open:bg-deep group-open:text-on-deep">
                  <PlusIcon className="h-4 w-4" />
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-pretty text-base font-normal leading-[1.5] text-muted">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
