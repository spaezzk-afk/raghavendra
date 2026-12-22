import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { toast } from "sonner";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { PageShell } from "@/components/site/Nav";
import { BookingCard } from "@/components/booking/BookingCard";
import { useApi, useMe } from "@/lib/api";

export default function MyBookings() {
  const { isSignedIn, isLoaded } = useAuth();
  const api = useApi();
  const me = useMe();
  const [items, setItems] = useState(null);
  const load = useCallback(() => { api("/bookings/mine").then((d) => setItems(Array.isArray(d) ? d : [])).catch(() => setItems([])); }, [api]);
  useEffect(() => { if (isSignedIn) load(); return undefined; }, [isSignedIn, load]);

  const cancel = async (b) => {
    if (!window.confirm(`Cancel ${b.ref} on ${b.date}?`)) return;
    try { await api(`/bookings/${b.id}/cancel`, { method: "POST" }); toast.success("Booking cancelled"); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <PageShell testId="my-bookings-page">
      <section className="dashboard section-pad" data-testid="user-dashboard">
        <div className="dashboard-top">
          <div><p className="eyebrow">Your Aura</p><h2>{isSignedIn ? <>Hello, {me?.name || "there"}.</> : <>Your <em>bookings.</em></>}</h2></div>
          <Link to="/#spaces" className="terracotta-button" data-testid="dashboard-new-booking-button">Book a hall <ArrowUpRight size={17} /></Link>
        </div>
        {isLoaded && !isSignedIn && <div className="dashboard-empty"><CalendarDays size={21} /><span>Sign in with a one-time email code to see your hall bookings.</span><Link to="/sign-in" className="under-link" data-testid="dashboard-signin-link">Sign in <ArrowUpRight size={16} /></Link></div>}
        {isSignedIn && items === null && <p className="soft-note">Loading your bookings…</p>}
        {items?.length === 0 && <div className="dashboard-empty" data-testid="dashboard-empty"><CalendarDays size={21} /><span>No hall bookings yet. Your next beautiful idea starts here.</span></div>}
        <div className="booking-list">{items?.map((b) => (
          <BookingCard b={b} key={b.id}>{["pending", "confirmed"].includes(b.status) ? <button className="under-link" onClick={() => cancel(b)} data-testid={`cancel-booking-${b.ref}`}>Cancel</button> : null}</BookingCard>
        ))}</div>
      </section>
    </PageShell>
  );
}
