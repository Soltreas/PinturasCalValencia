import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="hero-wash pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-2xl px-5 text-center sm:px-8">
        <p className="text-sm font-normal text-muted">Página no encontrada</p>
        <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-5xl">
          Esta dirección no existe en nuestra casa.
        </h1>
        <p className="mt-5 text-pretty text-lg leading-[1.38] text-muted">
          Es posible que el enlace haya cambiado o esté incompleto. Puedes volver
          al inicio o ir directo al formulario para cotizar tu fachada en
          Valencia.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary group px-5 py-2.5">
            Volver al inicio
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link href="/#cotizar" className="btn-ghost px-5 py-2.5">
            Cotizar mi fachada
          </Link>
        </div>
      </div>
    </section>
  );
}
