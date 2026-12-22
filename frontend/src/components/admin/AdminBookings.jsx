import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { BookingCard } from "@/components/booking/BookingCard";
import { useApi } from "@/lib/api";

const FILTERS = ["pending", "confirmed", "rejected", "cancelled", "all"];

export function AdminBookings() {
  const api = useApi();
  const [filter, setFilter] = useState("pending");
  const [items, setItems] = useState(null);
  const [stats, setStats] = useState(null);
  const load = useCallback(() => {
    api(`/admin/bookings${filter === "all" ? "" : `?status=${filter}`}`).then((d) => setItems(Array.isArray(d) ? d : [])).catch(() => setItems([]));
    api("/admin/stats").then(setStats).catch(() => {});
  }, [api, filter]);
  useEffect(() => { load(); return undefined; }, [load]);

  const setStatus = async (b, status) => {
    try { await api(`/admin/bookings/${b.id}/status`, { method: "PATCH", body: { status } }); toast.success(`${b.ref} ${status}`); load(); } catch (e) { toast.error(e.message); }
  };

  return (
    <div data-testid="admin-bookings">
      <div className="stat-row">{[["Pending", stats?.pending], ["Upcoming confirmed", stats?.upcoming], ["Rejected", stats?.rejected], ["Cancelled", stats?.cancelled], ["Halls", stats?.halls]].map(([k, v]) => (
        <div className="stat" key={k} data-testid={`stat-${k.toLowerCase().replace(/ /g, "-")}`}><strong>{v ?? "—"}</strong><span>{k}</span></div>
      ))}</div>
      <div className="filter-row">{FILTERS.map((f) => <button key={f} className={f === filter ? "chip active" : "chip"} onClick={() => setFilter(f)} data-testid={`admin-filter-${f}`}>{f}</button>)}</div>
      {items?.length === 0 && <p className="soft-note" data-testid="admin-bookings-empty">No {filter === "all" ? "" : filter} bookings.</p>}
      <div className="booking-list">{items?.map((b) => (
        <BookingCard b={b} key={b.id}>
          {b.status === "pending" && <button className="mini-btn ok" onClick={() => setStatus(b, "confirmed")} data-testid={`approve-${b.ref}`}>Confirm</button>}
          {["pending", "confirmed"].includes(b.status) && <button className="mini-btn" onClick={() => setStatus(b, "rejected")} data-testid={`reject-${b.ref}`}>Reject</button>}
        </BookingCard>
      ))}</div>
    </div>
  );
}
