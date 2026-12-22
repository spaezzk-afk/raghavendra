import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import { Hero } from "@/components/site/Hero";
import { Spaces } from "@/components/site/Spaces";
import { FeatureBand, Footer, Intro, Journal, Marquee } from "@/components/site/Sections";
import { BookingModal } from "@/components/booking/BookingModal";
import { useHalls } from "@/lib/api";

function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let frame;
    const raf = (time) => { lenis.raf(time); frame = requestAnimationFrame(raf); };
    frame = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(frame); lenis.destroy(); };
  }, []);
}

export default function Home() {
  useSmoothScroll();
  const { halls, status } = useHalls();
  const [selected, setSelected] = useState(null);
  const openBooking = (hall) => setSelected(hall || halls[0] || null);
  return (
    <div className="site-shell">
      <Hero onBook={() => openBooking()} />
      <Marquee />
      <Intro />
      <Spaces halls={halls} status={status} onSelect={openBooking} />
      <FeatureBand />
      <Journal />
      <Footer />
      <AnimatePresence>{selected && <BookingModal key={selected.id} hall={selected} halls={halls} onClose={() => setSelected(null)} />}</AnimatePresence>
    </div>
  );
}
