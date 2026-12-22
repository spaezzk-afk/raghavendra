import { ArrowUpRight, Compass, Crown, Gem, Instagram, Sparkles } from "lucide-react";
import { Logo, images } from "@/components/site/Logo";

export function Marquee() {
  return <div className="marquee" data-testid="editorial-marquee"><div><span>Gather beautifully</span><b>✦</b><span>Stay a little longer</span><b>✦</b><span>A hall for every story</span><b>✦</b><span>Gather beautifully</span><b>✦</b></div></div>;
}

export function Intro() {
  return (
    <section className="intro section-pad" id="story" data-testid="story-section">
      <div className="intro-kicker"><span>02</span><div className="vertical-rule" /><p>Not just a venue.<br />A feeling to return to.</p></div>
      <div className="intro-main">
        <p className="eyebrow">The Aura approach</p>
        <h2>Every gathering deserves <em>its own atmosphere.</em></h2>
        <p className="intro-body">We designed Aura as a pause from the expected — an old-world soul with a distinctly new rhythm. Come for the architecture. Stay for how it makes you feel.</p>
        <a href="#spaces" className="under-link" data-testid="story-discover-link">Discover our halls <ArrowUpRight size={16} /></a>
      </div>
      <div className="intro-stamp"><Crown size={18} /><span>Est.<br /><b>2018</b></span></div>
    </section>
  );
}

export function FeatureBand() {
  return (
    <section className="feature-band" data-testid="experience-section">
      <div className="feature-photo"><img src={images.food} alt="Candlelit table setting prepared for a celebration" /></div>
      <div className="feature-copy">
        <p className="eyebrow light"><span /> The Aura experience</p>
        <h2>Thoughtful<br /><em>by nature.</em></h2>
        <p>From the first glass poured to the last song played, every detail is considered — and quietly taken care of.</p>
        <div className="feature-list"><span><Gem size={17} /> Flexible menus</span><span><Sparkles size={17} /> In-house styling</span><span><Compass size={17} /> A dedicated host</span></div>
      </div>
      <div className="feature-number">03</div>
    </section>
  );
}

export function Journal() {
  return (
    <section className="journal section-pad" id="journal">
      <div className="journal-copy"><p className="eyebrow">From the journal</p><h2>Notes on<br /><em>gathering well.</em></h2><p>Stories, recipes and little rituals from the people who make Aura feel like home.</p></div>
      <div className="journal-image"><img src={images.banquet} alt="A refined banquet table at dusk" /><span>01 / 03</span></div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <Logo light />
      <div><p>Come find us</p><span>28 Kent Avenue<br />Brooklyn, NY 11249</span></div>
      <div><p>Say hello</p><span>hello@aurahall.com<br />+1 718 555 0188</span></div>
      <div className="footer-social"><Instagram size={18} /><span>Instagram</span></div>
      <small>© 2026 Aura Hall & Event Pavilion</small>
    </footer>
  );
}
