import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-32 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(201,154,91,0.18),transparent_65%)]"
      />
      <div className="relative mx-auto max-w-2xl px-5 text-center sm:px-8">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-clay">
          Página no encontrada
        </p>
        <h1 className="mt-4 text-balance text-4xl leading-[1.06] text-ink sm:text-5xl">
          Esta dirección no existe
          <span className="italic text-clay"> en nuestra casa.</span>
        </h1>
        <p className="mt-5 text-pretty text-base leading-relaxed text-ink-soft">
          Es posible que el enlace haya cambiado o esté incompleto. Puedes volver
          al inicio o ir directo al formulario para cotizar tu fachada en
          Valencia.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-clay px-7 py-3.5 text-sm font-semibold tracking-wide text-cream shadow-soft transition hover:bg-clay-dark"
          >
            Volver al inicio
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/#cotizar"
            className="inline-flex items-center justify-center rounded-full border border-line bg-cream/70 px-7 py-3.5 text-sm font-semibold tracking-wide text-ink transition hover:border-clay hover:text-clay"
          >
            Cotizar mi fachada
          </Link>
        </div>
      </div>
    </section>
  );
}
