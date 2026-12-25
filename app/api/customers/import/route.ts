import { NextRequest } from "next/server";
import { supabaseRest } from "@/lib/supabase/server";

type CustomerRecord = {
  customer_code: string;
  customer_name: string;
  branch: string | null;
  customer_name_arabic: string | null;
  email: string | null;
  contact_person: string | null;
  telephone: string | null;
  address: string | null;
  vat_no: string | null;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { rows?: CustomerRecord[] };
    const rows = Array.isArray(body.rows) ? body.rows : [];
    if (!rows.length) return Response.json({ error: "No customer rows were provided." }, { status: 400 });
    await supabaseRest(
      "customers",
      { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) },
      "?on_conflict=customer_code",
    );
    return Response.json({ imported: rows.length });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to import customers." }, { status: 502 });
  }
}
