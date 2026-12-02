import Image from "next/image";
import { HeartHandshake, ShieldCheck, Sparkles, Users } from "lucide-react";
import { images } from "@/data/salon";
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
    <section id="about" className="relative bg-sand/70 py-20 sm:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-lift">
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
                4.5<span className="text-gold">★</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed">Rated by our neighbours on Google Maps.</p>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-7 lg:pt-6">
          <Reveal>
            <p className="eyebrow">Our story</p>
            <h2 className="mt-4 text-4xl font-medium sm:text-5xl">
              A neighbourhood saloon, <span className="italic text-gold">done with care.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[1.02rem] leading-relaxed">
              Devdas Family Saloon is a friendly, no-rush space on Champadanga Road in Moktarpur,
              where you get a great cut, a proper conversation and a price you can trust. Come
              in for a quick trim before work, a relaxing facial, or a full groom or bridal look
              for the big day.
            </p>
          </Reveal>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 0.08} className="card p-6">
                <v.icon className="h-5 w-5 text-gold" strokeWidth={1.75} aria-hidden />
                <h3 className="mt-4 text-xl font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{v.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
