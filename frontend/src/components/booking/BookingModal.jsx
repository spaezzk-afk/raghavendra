import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@clerk/react";
import { ArrowUpRight, Check, X } from "lucide-react";
import { BookingFields } from "@/components/booking/BookingFields";
import { formatDate, publicGet, useApi, useMe } from "@/lib/api";

const EMPTY = { event: "Wedding dinner", date: "", time: "", guests: "", setup: "Long table", catering: "Aura signature", name: "", phone: "", request: "" };

export function BookingModal({ hall, halls, onClose }) {
  const { isSignedIn } = useAuth();
  const api = useApi();
  const me = useMe();
  const [hallId, setHallId] = useState(hall?.id);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY);
  const [taken, setTaken] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);
  const current = halls.find((h) => h.id === hallId) || hall;

  const loadTaken = (id) => publicGet(`/halls/${id}/unavailable`).then((d) => setTaken(Array.isArray(d?.dates) ? d.dates : [])).catch(() => setTaken([]));
  useEffect(() => { if (hallId) loadTaken(hallId); return undefined; }, [hallId]);
  useEffect(() => { if (me?.name) setForm((f) => (f.name ? f : { ...f, name: me.name })); return undefined; }, [me]);

  const dateTaken = form.date && taken.includes(form.date);
  const step1Ok = form.date && form.time && Number(form.guests) > 0 && !dateTaken;

  const submit = async () => {
    setSaving(true); setError("");
    try {
      const b = await api("/bookings", { method: "POST", body: { ...form, hall_id: hallId, guests: Number(form.guests) } });
      setDone(b);
    } catch (e) {
      setError(e.message);
      if (e.status === 409) { setStep(1); loadTaken(hallId); }
    } finally { setSaving(false); }
  };

  if (!current) return null;
  return (
    <div className="modal-backdrop" data-testid="booking-modal">
      <motion.div className="booking-modal" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }}>
        <button className="modal-close" onClick={onClose} data-testid="booking-close-button"><X /></button>
        {!isSignedIn ? (
          <div className="confirmation" data-testid="booking-signin-required">
            <p className="eyebrow">Book your hall</p>
            <h2>Sign in to<br /><em>reserve a date.</em></h2>
            <p>We’ll email you a one-time code — no password to remember or forget. Your bookings are then saved to your account.</p>
            <Link to="/sign-in" className="terracotta-button" data-testid="booking-signin-button">Sign in with email code <ArrowUpRight size={16} /></Link>
          </div>
        ) : done ? (
          <div className="confirmation" data-testid="booking-confirmation">
            <div className="success-mark"><Check /></div>
            <p className="eyebrow">Your hall booking request is received</p>
            <h2>Let’s make this<br /><em>beautiful.</em></h2>
            <p>{done.hall_name} is held for you on {formatDate(done.date)}. A confirmation email is on its way to {done.user_email}; our host team will confirm within one business day.</p>
            <span className="confirmation-ref" data-testid="booking-reference">{done.ref}</span>
            <div className="confirm-actions"><Link to="/my-bookings" className="terracotta-button" data-testid="booking-view-mine-button">View my bookings <ArrowUpRight size={16} /></Link><button className="under-link" onClick={onClose} data-testid="booking-done-button">Back to Aura</button></div>
          </div>
        ) : (
          <>
            <div className="booking-head"><div><p className="eyebrow">Book your hall</p><h2>{current.name}</h2></div><span>Step 0{step} / 02</span></div>
            <div className="step-line"><i className={step === 1 ? "active" : "done"} /><i className={step === 2 ? "active" : ""} /></div>
            {error && <p className="form-error" data-testid="booking-error">{error}</p>}
            <BookingFields step={step} form={form} setForm={setForm} halls={halls} hallId={hallId} setHallId={setHallId} hall={current} taken={taken} dateTaken={dateTaken} email={me?.email} />
            {step === 1 ? (
              <button className="terracotta-button booking-next" disabled={!step1Ok} onClick={() => { setError(""); setStep(2); }} data-testid="booking-next-button">Continue to your details <ArrowUpRight size={16} /></button>
            ) : (
              <div className="booking-summary">
                <span><b>{current.name}</b>{formatDate(form.date)} · {form.guests} guests</span>
                <div className="summary-actions"><button className="under-link" onClick={() => setStep(1)} data-testid="booking-back-button">Back</button><button className="terracotta-button" disabled={saving || form.name.trim().length < 2} onClick={submit} data-testid="booking-submit-button">{saving ? "Sending…" : "Send booking request"} <ArrowUpRight size={16} /></button></div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
