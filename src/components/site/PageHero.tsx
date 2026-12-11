'use client';
export function PageHero({ eyebrow, title, sub, image, testid }: { eyebrow?: string; title: string; sub?: string; image?: string | null; testid?: string }) {
  return (
    <section className="grain relative isolate overflow-hidden bg-forest text-ivory">
      {image && <img src={image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" />}
      <div className="container relative z-10 py-20 md:py-28">
        {eyebrow && <span className="eyebrow !text-gold">{eyebrow}</span>}
        <h1 data-testid={testid} className="mt-5 max-w-4xl text-5xl leading-[1.05] md:text-6xl">{title}</h1>
        {sub && <p className="mt-5 max-w-2xl text-lg text-ivory/70">{sub}</p>}
      </div>
    </section>
  );
}
