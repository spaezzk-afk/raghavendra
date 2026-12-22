import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

function HallCard({ hall, index, onSelect }) {
  return (
    <motion.button className={`hall-card hall-${index % 3}`} whileHover={{ y: -8 }} onClick={() => onSelect(hall)} data-testid={`hall-card-${index}`}>
      <div className="card-image"><img src={hall.image} alt={hall.name} /><span className="card-index">{String(index + 1).padStart(2, "0")}</span><span className="card-arrow"><ArrowUpRight size={19} /></span></div>
      <div className="card-info"><div><p>{hall.type}</p><h3>{hall.name}</h3></div><span className="card-capacity">{hall.capacity} guests<br />{hall.area}</span></div>
    </motion.button>
  );
}

export function Spaces({ halls, status, onSelect }) {
  return (
    <section className="spaces section-pad" id="spaces" data-testid="spaces-section">
      <div className="section-heading"><div><p className="eyebrow"><span /> The halls</p><h2>A hall to make<br /><em>your own.</em></h2></div><p className="section-note">{halls.length || "Our"} distinct halls.<br />One unforgettable address.</p></div>
      {status === "loading" && <p className="soft-note" data-testid="halls-loading">Loading halls…</p>}
      {status === "error" && <p className="soft-note" data-testid="halls-error">Halls could not be loaded right now. Please refresh in a moment.</p>}
      <div className="hall-grid">{halls.map((hall, index) => <HallCard hall={hall} index={index} onSelect={onSelect} key={hall.id} />)}</div>
      <div className="spaces-footer"><span>Pick a hall to check its available dates.</span>{halls[0] && <button className="under-link" onClick={() => onSelect(halls[0])} data-testid="spaces-enquire-button">Start a booking <ArrowUpRight size={16} /></button>}</div>
    </section>
  );
}
