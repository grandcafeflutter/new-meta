"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  CircleGauge,
  ChevronDown,
  LayoutGrid,
  Search,
  Settings,
  User,
  LogOut,
} from "lucide-react";

export default function MainHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { label: "Modules", href: "/modules", icon: LayoutGrid },
    { label: "Overview", href: "/modules/overview", icon: CircleGauge },
    { label: "Activity", href: "/modules/activity", icon: Activity },
    { label: "Settings", href: "/modules/settings", icon: Settings },
  ];

  return (
    <header className="launcher-header">
      <div className="launcher-header-inner">
        <button onClick={() => router.push("/modules")} className="launcher-brand" aria-label="Go to modules">
          <img src="/logo-metal.png" alt="Metal Work Co." className="launcher-brand-logo" />
        </button>

        <nav className="launcher-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return <button key={item.label} onClick={() => item.label === "Modules" && router.push("/modules")} className={`launcher-nav-item ${active ? "active" : ""}`}><Icon size={17} />{item.label}</button>;
          })}
        </nav>

        <div className="launcher-search"><Search size={19} /><input placeholder="Search workspace..." /></div>

        <button className="launcher-notification" aria-label="Notifications"><Bell size={20} /><span /></button>

        <div className="launcher-profile-wrap">
          <button onClick={() => setMenuOpen(!menuOpen)} className="launcher-profile">
            <div className="launcher-avatar">AM</div>
            <div className="launcher-profile-info"><strong>Administrator</strong><span>Super Admin</span></div>
            <ChevronDown size={15} />
          </button>

          {menuOpen && <div className="launcher-dropdown">
            <button onClick={() => setMenuOpen(false)}><User size={16} /> My Profile</button>
            <button onClick={() => setMenuOpen(false)}><Settings size={16} /> Account Settings</button>
            <button className="logout-item" onClick={() => { sessionStorage.removeItem("factoryos-demo-session"); sessionStorage.removeItem("factoryos-user"); setMenuOpen(false); router.push("/login"); }}><LogOut size={16} /> Logout</button>
          </div>}
        </div>
      </div>
    </header>
  );
}
