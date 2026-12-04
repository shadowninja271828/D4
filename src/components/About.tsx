import Image from "next/image";
import { HeartHandshake, ShieldCheck, Sparkles, Users } from "lucide-react";
import { images, salon } from "@/data/salon";
import { Reveal } from "@/components/motion";

const values = [
  {
    icon: Users,
    title: "For the whole family",
    body: "Grandparents, parents and kids all welcome. One chair for everyone, and no fuss.",
  },
  {
    icon: ShieldCheck,
    title: "Clean & hygienic",
    body: "Tools are sanitised after every client, with fresh towels and capes every time.",
  },
  {
    icon: Sparkles,
    title: "Trusted products",
    body: "Branded colours and skincare, used the right way for your hair and skin type.",
  },
  {
    icon: HeartHandshake,
    title: "Honest advice",
    body: "We tell you what will actually suit you, with no upselling.",
  },
];

export function About() {
  return (
    <section id="about" className="relative bg-sand/70 py-10 sm:py-24">
      <div className="container-x grid gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <div className="relative">
            <div className="relative h-40 overflow-hidden rounded-[1.5rem] shadow-lift sm:h-auto sm:aspect-[16/10] lg:aspect-[4/5] lg:rounded-[2rem]">
              <Image
                src={images.interior.src}
                alt={images.interior.alt}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="card absolute -right-2 -bottom-6 hidden max-w-[14rem] p-5 sm:block lg:-right-6">
              <p className="font-display text-4xl leading-none text-ink">
                {salon.rating.toFixed(1)}<span className="text-gold">★</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed">Rated by our neighbours on Google Maps.</p>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-7 lg:pt-6">
          <Reveal>
            <p className="eyebrow">Our story</p>
            <h2 className="mt-3 text-3xl font-medium sm:mt-4 sm:text-5xl">
              A neighbourhood salon, <span className="italic text-gold">done with care.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed sm:mt-6 sm:text-[1.02rem]">
              {salon.name} is a friendly, no-rush space on {salon.address.street} in {salon.address.locality},
              where you get a great cut, a proper conversation and a price you can trust.
            </p>
          </Reveal>

          <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 0.06} className="card p-3.5 sm:p-6">
                <v.icon className="h-4 w-4 text-gold sm:h-5 sm:w-5" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-2.5 text-base font-semibold leading-tight sm:mt-4 sm:text-xl">{v.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed sm:mt-2 sm:text-sm">{v.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
