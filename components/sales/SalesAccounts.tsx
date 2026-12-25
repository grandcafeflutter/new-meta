"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, Upload, WalletCards } from "lucide-react";
import * as XLSX from "xlsx";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type SalesAccount = { account_no: string; sales_type: string | null; branch: string | null };
const PAGE_SIZE = 1000;
const normalizeKey = (key: string) => key.toLowerCase().replace(/[._-]+/g, " ").replace(/\s+/g, " ").trim();
const getValue = (row: Record<string, unknown>, ...names: string[]) => {
  const wanted = names.map(normalizeKey);
  const entry = Object.entries(row).find(([key]) => wanted.includes(normalizeKey(key)));
  return entry?.[1] === null || entry?.[1] === undefined ? "" : String(entry[1]).trim();
};

export default function SalesAccounts() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [accounts, setAccounts] = useState<SalesAccount[]>([]);
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("all");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAccounts = async () => {
    setLoading(true); setError("");
    const allRows: SalesAccount[] = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error: readError } = await supabase.from("sales_accounts").select("account_no, sales_type, branch").order("account_no").range(from, from + PAGE_SIZE - 1);
      if (readError) { setError(readError.message); break; }
      allRows.push(...((data ?? []) as SalesAccount[]));
      if (!data || data.length < PAGE_SIZE) break;
    }
    setAccounts(allRows); setLoading(false);
  };
  useEffect(() => { void loadAccounts(); }, []);

  const branches = useMemo(() => Array.from(new Set(accounts.map((account) => account.branch).filter((value): value is string => Boolean(value)))).sort(), [accounts]);
  const filteredAccounts = accounts.filter((account) => (branch === "all" || account.branch === branch) && `${account.account_no} ${account.sales_type ?? ""} ${account.branch ?? ""}`.toLowerCase().includes(search.toLowerCase().trim()));

  const uploadAccounts = async (file?: File) => {
    if (!file) return;
    setUploading(true); setError(""); setNotice("");
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { cellDates: true });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!worksheet) throw new Error("The selected workbook has no readable worksheet.");
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: "" });
      const byAccount = new Map<string, SalesAccount>();
      raw.forEach((row) => {
        const accountNo = getValue(row, "acc no", "account no", "account number", "account_no", "account");
        if (!accountNo) return;
        byAccount.set(accountNo, { account_no: accountNo, sales_type: getValue(row, "sales type", "type") || null, branch: getValue(row, "branch") || null });
      });
      const imported = Array.from(byAccount.values());
      if (!imported.length) throw new Error("No account rows found. Include an Acc No or Account No column.");
      for (let index = 0; index < imported.length; index += 500) {
        const response = await fetch("/api/sales-accounts/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rows: imported.slice(index, index + 500) }) });
        const payload = await response.json() as { error?: string };
        if (!response.ok) throw new Error(payload.error || "Unable to import Sales Accounts.");
      }
      setNotice(`Imported ${imported.length.toLocaleString()} Sales Accounts successfully.`); await loadAccounts();
    } catch (uploadError) { setError(uploadError instanceof Error ? uploadError.message : "Unable to import Sales Accounts."); }
    finally { setUploading(false); }
  };

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Sales Account</h2><p className="mt-2 text-sm text-slate-500">Manage sales account numbers, types, and branches.</p></div><div className="flex flex-wrap justify-end gap-2"><div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search accounts..." className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-500/40 sm:w-64" /></div><select value={branch} onChange={(event) => setBranch(event.target.value)} className="rounded-xl border border-white/10 bg-[#101c18] px-3 py-2.5 text-sm text-slate-300 outline-none focus:border-emerald-500/40"><option value="all">All branches</option>{branches.map((item) => <option key={item} value={item}>{item}</option>)}</select><label className={`flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2.5 text-sm font-medium text-emerald-300 transition hover:bg-emerald-400/20 ${uploading ? "pointer-events-none opacity-60" : ""}`}><Upload size={16} />{uploading ? "Uploading..." : "Upload Excel"}<input type="file" accept=".xlsx,.xls" className="hidden" disabled={uploading} onChange={(event) => { void uploadAccounts(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label><button onClick={() => void loadAccounts()} className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-slate-400 transition hover:bg-white/10 hover:text-white" aria-label="Refresh Sales Accounts"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /></button></div></div>
    {error && <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">{error}</div>}{notice && <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-200">{notice}</div>}
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]"><div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4"><div className="flex items-center gap-3"><div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400"><WalletCards size={18} /></div><div><p className="font-semibold text-white">Sales Account directory</p><p className="text-xs text-slate-500">{filteredAccounts.length.toLocaleString()} accounts</p></div></div></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-white/[0.025] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4 font-medium">Account No</th><th className="px-5 py-4 font-medium">Sales Type</th><th className="px-5 py-4 font-medium">Branch</th></tr></thead><tbody className="divide-y divide-white/[0.05]">{loading ? <tr><td colSpan={3} className="px-5 py-16 text-center text-sm text-slate-500">Loading Sales Accounts...</td></tr> : filteredAccounts.map((account) => <tr key={account.account_no} className="transition hover:bg-emerald-500/[0.08]"><td className="whitespace-nowrap px-5 py-4 text-slate-300">{account.account_no}</td><td dir="auto" className="px-5 py-4 font-medium text-slate-200">{account.sales_type || "Unspecified"}</td><td className="px-5 py-4 text-slate-400">{account.branch || "Unspecified"}</td></tr>)}{!loading && !filteredAccounts.length && <tr><td colSpan={3} className="px-5 py-16 text-center"><WalletCards size={25} className="mx-auto mb-3 text-slate-600" /><p className="text-sm text-slate-400">No Sales Account data available</p><p className="mt-1 text-xs text-slate-600">Upload the Sales account Excel workbook to create this directory.</p></td></tr>}</tbody></table></div></div>
  </div>;
}
