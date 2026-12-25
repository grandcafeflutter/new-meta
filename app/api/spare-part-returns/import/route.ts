import { NextRequest } from "next/server";
import { supabaseRest } from "@/lib/supabase/server";

type ReturnRecord = {
  transaction_date: string | null;
  return_invoice_id: string;
  customer_code: string | null;
  product_code: string | null;
  quantity: number | null;
  gross_amount: number | null;
  sales_account_no: string | null;
  branch: string | null;
};

const uniqueInvoiceIds = (values: unknown[]) => [...new Set(values.map((value) => String(value ?? "").trim()).filter(Boolean))];
const invoiceFilter = (ids: string[]) => "?select=return_invoice_id&return_invoice_id=in." + encodeURIComponent("(" + ids.join(",") + ")");
const deleteFilter = (ids: string[]) => "?return_invoice_id=in." + encodeURIComponent("(" + ids.join(",") + ")");
const invoiceBatches = (ids: string[], size = 50) => {
  const batches: string[][] = [];
  for (let offset = 0; offset < ids.length; offset += size) batches.push(ids.slice(offset, offset + size));
  return batches;
};

async function findDuplicateInvoices(invoiceIds: string[]) {
  if (!invoiceIds.length) return [];
  const duplicates: string[] = [];
  for (const batch of invoiceBatches(invoiceIds)) {
    const existing = await supabaseRest("sales_return_rows", { method: "GET" }, invoiceFilter(batch)) as Array<{ return_invoice_id?: unknown }>;
    duplicates.push(...uniqueInvoiceIds((existing ?? []).map((row) => row.return_invoice_id)));
  }
  return uniqueInvoiceIds(duplicates);
}

async function deleteInvoices(invoiceIds: string[]) {
  if (!invoiceIds.length) return;
  for (const batch of invoiceBatches(invoiceIds)) {
    await supabaseRest("sales_return_rows", { method: "DELETE" }, deleteFilter(batch));
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { action?: "check" | "import"; invoiceIds?: unknown[]; rows?: ReturnRecord[] };
    const action = body.action ?? "import";
    if (action === "check") {
      const duplicates = await findDuplicateInvoices(uniqueInvoiceIds(body.invoiceIds ?? []));
      return Response.json({ duplicates });
    }

    const rows = Array.isArray(body.rows)
      ? body.rows.filter((row) => row && String(row.return_invoice_id ?? "").trim() && row.transaction_date)
      : [];
    if (!rows.length) return Response.json({ error: "No valid spare-parts sales return rows were provided." }, { status: 400 });

    const rowsWithSource = rows.map((row, index) => ({
      ...row,
      source_file: String((row as Record<string, unknown>).source_file ?? "Spare Parts Sales Return.xlsx"),
      source_sheet: String((row as Record<string, unknown>).source_sheet ?? "Sheet1"),
      source_row: Number((row as Record<string, unknown>).source_row ?? index + 2),
    }));
    const invoiceIds = uniqueInvoiceIds(rowsWithSource.map((row) => row.return_invoice_id));
    const duplicates = await findDuplicateInvoices(invoiceIds);
    await deleteInvoices(duplicates);
    for (let offset = 0; offset < rowsWithSource.length; offset += 500) {
      await supabaseRest("sales_return_rows", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(rowsWithSource.slice(offset, offset + 500)),
      });
    }
    return Response.json({ imported: rowsWithSource.length, replaced: duplicates.length });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to import spare-parts sales returns." }, { status: 502 });
  }
}
