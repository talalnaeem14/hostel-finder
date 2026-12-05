import Button from "@/components/Button";

interface HeroProps {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
}

export default function Hero({ title, subtitle, ctaLabel, ctaHref }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white">
      <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-indigo-100 sm:text-lg">{subtitle}</p>
        <div className="mt-8">
          <Button href={ctaHref} variant="light" className="px-7 py-3 text-base">
            {ctaLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}