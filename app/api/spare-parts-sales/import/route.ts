import { NextRequest } from "next/server";
import { supabaseRest } from "@/lib/supabase/server";

const table = "spare_parts_sales_invoice_rows";
const uniqueIds = (values: unknown[]) => [...new Set(values.map((value) => String(value ?? "").trim()).filter(Boolean))];
const invoiceFilter = (ids: string[]) => `?select=invoice_id&invoice_id=in.${encodeURIComponent(`(${ids.join(",")})`)}`;
const deleteFilter = (ids: string[]) => `?invoice_id=in.${encodeURIComponent(`(${ids.join(",")})`)}`;
const filterBatches = (ids: string[], size = 50) => {
  const batches: string[][] = [];
  for (let offset = 0; offset < ids.length; offset += size) batches.push(ids.slice(offset, offset + size));
  return batches;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { action?: "check" | "import"; invoiceIds?: unknown[]; replaceInvoiceIds?: unknown[]; rows?: Record<string, unknown>[] };
    const action = body.action ?? "import";
    const invoiceIds = uniqueIds(body.invoiceIds ?? []);

    if (action === "check") {
      if (!invoiceIds.length) return Response.json({ duplicates: [] });
      const duplicates: string[] = [];
      for (const batch of filterBatches(invoiceIds)) {
        const existing = await supabaseRest(table, { method: "GET" }, invoiceFilter(batch)) as Array<{ invoice_id?: unknown }>;
        duplicates.push(...uniqueIds((existing ?? []).map((row) => row.invoice_id)));
      }
      return Response.json({ duplicates: uniqueIds(duplicates) });
    }

    const rows = Array.isArray(body.rows) ? body.rows.filter(Boolean) : [];
    if (!rows.length) return Response.json({ error: "No spare-parts sales rows were provided." }, { status: 400 });
    const replaceIds = uniqueIds(body.replaceInvoiceIds ?? []);
    for (const batch of filterBatches(replaceIds)) {
      await supabaseRest(table, { method: "DELETE" }, deleteFilter(batch));
    }
    for (let offset = 0; offset < rows.length; offset += 500) {
      await supabaseRest(table, {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(rows.slice(offset, offset + 500)),
      });
    }
    return Response.json({ imported: rows.length, replaced: replaceIds.length });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to import spare-parts sales." }, { status: 502 });
  }
}
