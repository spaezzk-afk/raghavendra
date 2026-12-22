import { formatDate } from "@/lib/api";

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const Select = ({ value, onChange, options, testId }) => <select value={value} onChange={onChange} data-testid={testId}>{options.map((o) => <option key={o}>{o}</option>)}</select>;

export function BookingFields({ step, form, setForm, halls, hallId, setHallId, hall, taken, dateTaken, email }) {
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const upcoming = taken.slice(0, 6);
  if (step === 2) {
    return (
      <div className="booking-grid">
        <label>Your name<input placeholder="Full name" value={form.name} onChange={update("name")} data-testid="booking-name-input" /></label>
        <label>Mobile number<input type="tel" placeholder="Optional" value={form.phone} onChange={update("phone")} data-testid="booking-phone-input" /></label>
        <label className="full">Confirmation email<input value={email || ""} readOnly className="readonly" data-testid="booking-email-display" /></label>
        <label className="full">Tell us anything else<textarea placeholder="The feeling you’re hoping to create…" value={form.request} onChange={update("request")} data-testid="booking-request-input" /></label>
      </div>
    );
  }
  return (
    <div className="booking-grid">
      <label>Hall<select value={hallId} onChange={(e) => setHallId(e.target.value)} data-testid="booking-hall-input">{halls.map((h) => <option key={h.id} value={h.id}>{h.name} · up to {h.capacity}</option>)}</select></label>
      <label>What are you gathering for?<Select value={form.event} onChange={update("event")} testId="booking-event-input" options={["Wedding dinner", "Private celebration", "Corporate gathering", "Birthday soirée", "Community event"]} /></label>
      <label>Event date<input type="date" min={today()} value={form.date} onChange={update("date")} className={dateTaken ? "invalid" : ""} data-testid="booking-date-input" />
        {dateTaken && <em className="field-error" data-testid="booking-date-unavailable">Already booked — please choose another date.</em>}
      </label>
      <label>Arrival time<Select value={form.time} onChange={update("time")} testId="booking-time-input" options={["", "10:00 AM", "12:00 PM", "4:00 PM", "6:00 PM", "7:00 PM", "8:00 PM"]} /></label>
      <label>Number of guests<input type="number" min="1" max={hall.capacity} placeholder={`Up to ${hall.capacity}`} value={form.guests} onChange={update("guests")} data-testid="booking-guests-input" />
        {Number(form.guests) > hall.capacity && <em className="field-error">This hall holds up to {hall.capacity} guests.</em>}
      </label>
      <label>Hall setup<Select value={form.setup} onChange={update("setup")} testId="booking-setup-input" options={["Long table", "Round tables", "Standing reception", "Theatre style"]} /></label>
      <label className="full">Catering preference<Select value={form.catering} onChange={update("catering")} testId="booking-catering-input" options={["Aura signature", "Seasonal tasting menu", "Canapés & cocktails", "I’ll bring my own"]} /></label>
      <div className="taken-dates full" data-testid="booking-taken-dates">
        <span>Unavailable dates</span>
        {upcoming.length ? upcoming.map((d) => <i key={d}>{formatDate(d)}</i>) : <i className="free">All upcoming dates are open</i>}
      </div>
    </div>
  );
}
