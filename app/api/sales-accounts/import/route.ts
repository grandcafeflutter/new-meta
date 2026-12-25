import { NextRequest } from "next/server";
import { supabaseRest } from "@/lib/supabase/server";

type SalesAccountRecord = { account_no: string; sales_type: string | null; branch: string | null };

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { rows?: SalesAccountRecord[] };
    const rows = Array.isArray(body.rows) ? body.rows.filter((row) => row?.account_no) : [];
    if (!rows.length) return Response.json({ error: "No Sales Account rows were provided." }, { status: 400 });
    await supabaseRest("sales_accounts", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) }, "?on_conflict=account_no");
    return Response.json({ imported: rows.length });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unable to import Sales Accounts." }, { status: 502 }); }
}
