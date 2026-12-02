import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { About } from "@/components/About";
import { Gallery } from "@/components/Gallery";
import { Reviews } from "@/components/Reviews";
import { Visit } from "@/components/Visit";
import { Footer } from "@/components/Footer";
import { MobileCTA } from "@/components/MobileCTA";
import { ScrollTracker } from "@/components/ScrollTracker";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1 pb-24 md:pb-0">
        <Hero />
        <Services />
        <About />
        <Gallery />
        <Reviews />
        <Visit />
      </main>
      <Footer />
      <ScrollTracker />
      <MobileCTA />
    </>
  );
}
