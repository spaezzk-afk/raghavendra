import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, MapPin, Play } from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { images } from "@/components/site/Logo";

export function Hero({ onBook }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  return (
    <section className="hero" ref={ref} data-testid="hero-section">
      <motion.div className="hero-image" style={{ y }}><img src={images.hero} alt="Aura Grand Hall filled with warm evening light" /></motion.div>
      <div className="hero-shade" />
      <Nav onBook={onBook} />
      <div className="hero-content">
        <p className="eyebrow light"><span /> A place for the moment</p>
        <h1 data-testid="hero-title"><span>A hall</span><i>for wonder.</i></h1>
        <p className="hero-copy">A considered home for the celebrations you’ll remember forever. Halls with soul, service with intuition.</p>
        <button className="cream-button" onClick={onBook} data-testid="hero-explore-button">Book a hall <ArrowUpRight size={17} /></button>
      </div>
      <div className="hero-meta"><span>01 — 04</span><span>Scroll to wander <span className="line" /></span><span className="hero-location"><MapPin size={14} /> Brooklyn, New York</span></div>
      <div className="hero-orb"><Play size={13} fill="currentColor" /><span>Play our<br />little film</span></div>
    </section>
  );
}
