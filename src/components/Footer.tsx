import Link from "next/link";
import { salon } from "@/data/salon";

export function Footer() {
  return (
    <footer className="border-t border-line pt-14 pb-28 md:pb-12">
      <div className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-display text-3xl text-ink">
            Devdas <span className="italic text-gold">Family Saloon</span>
          </p>
          <p className="mt-1 font-bengali text-sm">{salon.nameBn}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{salon.tagline}</p>
        </div>
        <div className="text-sm">
          <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">Contact</p>
          <a href={salon.phoneHref} className="mt-3 block text-ink hover:underline">
            {salon.phoneDisplay}
          </a>
          <p className="mt-2 leading-relaxed">
            {salon.address.line1}, {salon.address.line2}
          </p>
          {salon.instagram && (
            <a href={salon.instagram} target="_blank" rel="noopener noreferrer" className="mt-2 block text-ink hover:underline">
              Instagram
            </a>
          )}
        </div>
        <div className="text-sm">
          <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-gold uppercase">Explore</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/#services" className="hover:text-ink">Services &amp; prices</Link></li>
            <li><Link href="/#gallery" className="hover:text-ink">Lookbook</Link></li>
            <li><Link href="/#visit" className="hover:text-ink">Hours &amp; map</Link></li>
            <li><Link href="/book" className="font-semibold text-ink hover:underline">Book an appointment</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-x mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-stone/70 sm:flex-row sm:justify-between">
        <p>© {salon.name}. All rights reserved.</p>
        <p>Photography courtesy of Unsplash.</p>
      </div>
    </footer>
  );
}
