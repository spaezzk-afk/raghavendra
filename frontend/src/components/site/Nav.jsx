import { useState } from "react";
import { Link } from "react-router-dom";
import { Show, SignInButton, UserButton } from "@clerk/react";
import { ArrowUpRight, Menu, MoveUpRight, X } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { useMe } from "@/lib/api";

export function Nav({ onBook }) {
  const [open, setOpen] = useState(false);
  const me = useMe();
  return (
    <header className="nav" data-testid="site-navigation">
      <Logo light />
      <nav className={open ? "nav-links nav-open" : "nav-links"}>
        <a href="/#spaces" data-testid="nav-spaces-link">Halls</a>
        <a href="/#story" data-testid="nav-story-link">Our story</a>
        <Link to="/my-bookings" className="nav-dashboard" data-testid="nav-dashboard-button">My bookings <ArrowUpRight size={14} /></Link>
        {me?.role === "admin" && <Link to="/admin" className="nav-dashboard nav-admin" data-testid="nav-admin-link">Admin <ArrowUpRight size={14} /></Link>}
      </nav>
      <div className="nav-actions">
        <Show when="signed-out"><SignInButton mode="redirect"><button className="text-button" data-testid="nav-sign-in-button">Sign in</button></SignInButton></Show>
        <Show when="signed-in"><UserButton /></Show>
        <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Open menu" data-testid="mobile-menu-button">{open ? <X /> : <Menu />}</button>
        {onBook && <button className="outline-button small" onClick={onBook} data-testid="nav-book-button">Book a hall <MoveUpRight size={15} /></button>}
      </div>
    </header>
  );
}

export function PageShell({ children, testId }) {
  return (
    <div className="page-shell" data-testid={testId}>
      <div className="page-top"><Nav /></div>
      {children}
    </div>
  );
}
