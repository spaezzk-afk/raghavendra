import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { PageShell } from "@/components/site/Nav";
import { AdminBookings } from "@/components/admin/AdminBookings";
import { AdminHalls } from "@/components/admin/AdminHalls";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { useMe } from "@/lib/api";

const TABS = { bookings: ["Bookings", AdminBookings], halls: ["Halls", AdminHalls], users: ["People", AdminUsers] };

export default function Admin() {
  const { isSignedIn, isLoaded } = useAuth();
  const me = useMe();
  const [tab, setTab] = useState("bookings");
  const Panel = TABS[tab][1];
  let body;
  if (isLoaded && !isSignedIn) body = <p className="soft-note">Please <Link to="/sign-in" className="under-link">sign in</Link> with an admin email.</p>;
  else if (!me) body = <p className="soft-note">Loading…</p>;
  else if (me.role !== "admin") body = <p className="soft-note" data-testid="admin-forbidden">This page is for the Aura management team only.</p>;
  else body = (
    <>
      <div className="filter-row tabs">{Object.entries(TABS).map(([k, [label]]) => <button key={k} className={k === tab ? "chip active" : "chip"} onClick={() => setTab(k)} data-testid={`admin-tab-${k}`}>{label}</button>)}</div>
      <Panel />
    </>
  );
  return (
    <PageShell testId="admin-page">
      <section className="dashboard section-pad">
        <div className="dashboard-top"><div><p className="eyebrow">Management</p><h2>Hall <em>bookings.</em></h2></div></div>
        <div className="admin-body">{body}</div>
      </section>
    </PageShell>
  );
}
