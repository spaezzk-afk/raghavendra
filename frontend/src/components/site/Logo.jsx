import { Link } from "react-router-dom";

export const images = {
  hero: "https://images.unsplash.com/photo-1795021415050-170ae17da313?auto=format&fit=crop&w=2200&q=90",
  banquet: "https://images.unsplash.com/photo-1768508951405-10e83c4a2872?auto=format&fit=crop&w=1200&q=85",
  food: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85",
};

export function Logo({ light = false }) {
  return <Link to="/" className={`brand ${light ? "brand-light" : ""}`} data-testid="brand-logo"><span className="brand-mark"><span>A</span></span><span><b>Aura</b><small>hall & pavilion</small></span></Link>;
}
