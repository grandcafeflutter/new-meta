"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SalesInvoices from "../../../components/sales/SalesInvoices";
import ProformaInvoices from "../../../components/sales/ProformaInvoices";
import Customers from "../../../components/sales/Customers";
import SalesAccounts from "../../../components/sales/SalesAccounts";
import { Orders, Products } from "../../../components/sales/SalesDirectories";
import SalesTeamTabbed from "../../../components/sales/SalesTeamTabbed";
import SparePartsSales from "../../../components/sales/SparePartsSales";
import SalesReturns from "../../../components/sales/SalesReturns";
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  FileText,
  FileCheck,
  Users,
  WalletCards,
  Wallet,
  ChartNoAxesCombined,
  Search,
  Bell,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Menu,
  X,
  Download,
  Bot,
  Factory,
  Mail,
  MessageSquare,
} from "lucide-react";

const navigation = [
  { id: "overview", label: "Coming Soon", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "products", label: "Products", icon: Package },
  { id: "sales-team", label: "Sales Team", icon: Users },
  { id: "sales-invoice", label: "Product Sales Invoice", icon: FileText },
  { id: "spare-parts-sales", label: "Spare Parts Sales", icon: FileText },
  { id: "sales-return", label: "Spare Parts Sales Return", icon: FileText },
  { id: "proforma-invoice", label: "Proforma Invoice", icon: FileCheck },
  { id: "customers", label: "Customers", icon: Users },
  { id: "sales-account", label: "Sales Account", icon: WalletCards },
  { id: "payments", label: "Payments", icon: Wallet },
  { id: "sales-reports", label: "Sales Reports", icon: ChartNoAxesCombined },
];

const SALES_YEAR_OPTIONS = ["2022", "2023", "2024", "2025", "2026"];
const workspaceMenu = [
  { label: "Sales", icon: TrendingUp, href: "/modules/sales" },
  { label: "Production", icon: Factory },
  { label: "Reports", icon: ChartNoAxesCombined, href: "/modules/reports" },
  { label: "Emails", icon: Mail },
  { label: "Team", icon: Users },
  { label: "Chat GPT", icon: MessageSquare },
  { label: "Claude", icon: Bot },
];

export default function SalesModulePage() {
  const router = useRouter();
  const [activeMenu, setActiveMenu] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [yearFilter, setYearFilter] = useState("2026");
  const [monthFilter, setMonthFilter] = useState("all");
  const [years, setYears] = useState<string[]>([]);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const months = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];

  useEffect(() => { const handle = window.setTimeout(() => setYears(SALES_YEAR_OPTIONS), 0); return () => window.clearTimeout(handle); }, []);

  const navigate = (id: string) => {
    setActiveMenu(id);
    setSidebarOpen(false);
  };

  const activeItem = navigation.find((item) => item.id === activeMenu);

  return (
    <div className="min-h-screen bg-[#08130F] text-white">
      <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-white/[0.07] bg-[#0B1712]/95 px-4 backdrop-blur-xl md:px-7">
        <button onClick={() => setWorkspaceMenuOpen(true)} className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:border-emerald-400/30 hover:bg-emerald-500/[0.08] hover:text-white" aria-label="Open workspace menu">
          <Menu size={19} /> Menu
        </button>
        <div className="hidden max-w-sm flex-1 px-8 md:block"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input placeholder="Search sales records..." className="w-full rounded-xl border border-white/[0.08] bg-white/[0.035] py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-slate-600 focus:border-emerald-500/40" /></div></div>
        <div className="flex items-center gap-2"><div className="hidden items-center gap-2 xl:flex"><select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} aria-label="Filter by year" className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-xs text-slate-300 outline-none focus:border-emerald-500/40"><option value="all">All years</option>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select><select value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)} aria-label="Filter by month" className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2.5 text-xs text-slate-300 outline-none focus:border-emerald-500/40"><option value="all">All months</option>{months.map((month) => <option key={month} value={month}>{new Date(2000, Number(month) - 1, 1).toLocaleString("en", { month: "short" })}</option>)}</select></div><button className="relative rounded-xl border border-white/[0.08] bg-white/[0.035] p-2.5 text-slate-400 hover:text-white"><Bell size={18} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-400" /></button><div className="hidden items-center gap-3 border-l border-white/10 pl-4 sm:flex"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-sm font-semibold text-emerald-300">A</div><div><p className="text-sm font-medium">Administrator</p><p className="text-[11px] text-slate-500">System Admin</p></div></div></div>
      </header>

      {workspaceMenuOpen && <div className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm" onClick={() => setWorkspaceMenuOpen(false)}>
        <section className="absolute left-1/2 top-1/2 flex h-[420px] w-[min(700px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl border border-white/[0.1] bg-[#0b1913] p-6 shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Workspace menu">
          <div className="mb-3 flex items-center justify-between border-b border-white/[0.08] pb-3"><h2 className="text-sm font-semibold text-white">Menu</h2><button onClick={() => setWorkspaceMenuOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close menu"><X size={18} /></button></div>
          <nav className="grid min-h-0 flex-1 grid-cols-4 content-center gap-2 overflow-y-auto">{workspaceMenu.map((item) => { const Icon = item.icon; return <button key={item.label} onClick={() => { setWorkspaceMenuOpen(false); if (item.href) router.push(item.href); }} className="flex flex-col items-center justify-center gap-3 rounded-xl border border-transparent px-2 py-4 text-center text-base font-semibold text-slate-300 transition hover:border-emerald-400/20 hover:bg-emerald-500/[0.08] hover:text-white"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.05] text-emerald-300"><Icon size={24} /></span><span>{item.label}</span></button>; })}</nav>
        </section>
      </div>}

      <div className="flex min-h-[calc(100vh-72px)]">
        {sidebarOpen && <button aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/60 lg:hidden" />}
        <aside className={`fixed bottom-0 left-0 top-[72px] z-50 flex w-[260px] flex-col border-r border-white/[0.07] bg-[#0B1913] transition-all duration-300 lg:sticky lg:top-[72px] lg:z-20 lg:h-[calc(100vh-72px)] ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} ${collapsed ? "lg:w-[82px]" : "lg:w-[260px]"}`}>
          <div className="flex items-center justify-between px-5 pb-4 pt-7">{!collapsed && <h2 className="text-sm font-semibold text-white">Sales Module</h2>}<div className="ml-auto flex items-center"><button onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-white/5 lg:hidden"><X size={18} /></button><button onClick={() => setCollapsed(!collapsed)} className="hidden rounded-lg p-2 text-slate-500 hover:bg-white/5 lg:block">{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button></div></div>
          <div className="px-3"><nav className="space-y-1">{navigation.map((item) => { const Icon = item.icon; const active = activeMenu === item.id; return <button key={item.id} title={collapsed ? item.label : undefined} onClick={() => navigate(item.id)} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${active ? "border border-emerald-400/15 bg-emerald-500/[0.12] text-emerald-300 shadow-[inset_3px_0_0_#34D399]" : "border border-transparent text-slate-400 hover:bg-white/[0.045] hover:text-white"}`}><Icon size={19} className={`shrink-0 ${active ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300"}`} />{!collapsed && <><span className="flex-1 text-[13px] font-medium">{item.label}</span>{active && <ChevronRight size={15} className="text-emerald-400" />}</>}</button>; })}</nav></div>
          <div className="mt-auto border-t border-white/[0.06] p-4">{!collapsed && <div className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.05] p-3"><p className="text-xs font-medium text-emerald-300">FactoryOS</p><p className="mt-1 text-[10px] text-slate-500">Sales workspace</p></div>}</div>
        </aside>

        <main className="min-w-0 flex-1 p-3 md:p-4 lg:p-5">
          <div className="mb-7 flex items-center gap-2 text-xs text-slate-500"><span>Modules</span><ChevronRight size={13} /><span className="text-emerald-400">Sales</span>{activeMenu !== "overview" && <><ChevronRight size={13} /><span className="text-slate-300">{activeItem?.label}</span></>}</div>
          {activeMenu === "overview" && <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.025] px-6 text-center">
            <div className="mb-5 rounded-2xl bg-emerald-500/10 p-4 text-emerald-400"><LayoutDashboard size={32} /></div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Coming Soon</h2>
            <p className="mt-3 max-w-md text-sm text-slate-500">The Sales Overview dashboard is currently being prepared. Use the sales sections in the menu to manage your data.</p>
          </div>}
          {activeMenu === "sales-invoice" && <SalesInvoices yearFilter={yearFilter} monthFilter={monthFilter} />}
          {activeMenu === "spare-parts-sales" && <SparePartsSales yearFilter={yearFilter} monthFilter={monthFilter} />}{activeMenu === "sales-return" && <SalesReturns yearFilter={yearFilter} monthFilter={monthFilter} />}
          {activeMenu === "proforma-invoice" && <ProformaInvoices />}
          {activeMenu === "customers" && <Customers yearFilter={yearFilter} monthFilter={monthFilter} />}
          {activeMenu === "sales-account" && <SalesAccounts />}
          {activeMenu === "orders" && <Orders />}
          {activeMenu === "products" && <Products />}
          {activeMenu === "sales-team" && <SalesTeamTabbed />}
          {activeMenu !== "overview" && activeMenu !== "orders" && activeMenu !== "products" && activeMenu !== "sales-team" && activeMenu !== "sales-invoice" && activeMenu !== "spare-parts-sales" && activeMenu !== "sales-return" && activeMenu !== "proforma-invoice" && activeMenu !== "customers" && activeMenu !== "sales-account" && <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-semibold">{activeItem?.label}</h2><p className="mt-2 text-sm text-slate-500">Manage and monitor your {activeItem?.label.toLowerCase()}.</p></div><button className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10"><Download size={16} />Export</button></div><div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.025] text-center"><div className="mb-4 rounded-2xl bg-emerald-500/10 p-4 text-emerald-400">{activeItem && (() => { const Icon = activeItem.icon; return <Icon size={30} />; })()}</div><h3 className="text-lg font-semibold">{activeItem?.label}</h3><p className="mt-2 max-w-sm text-sm text-slate-500">This section is ready for development. Its data and management features will be connected in the next steps.</p></div></div>}
        </main>
      </div>
    </div>
  );
}
