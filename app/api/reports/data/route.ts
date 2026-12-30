import { NextRequest } from "next/server";
import { supabaseRest } from "@/lib/supabase/server";
import { normalizeDatabaseRow } from "@/lib/supabase/normalize";

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("source") || "product";
  const tables = source === "spare"
    ? ["spare_parts_sales_invoice_rows"]
    : source === "product"
      ? ["product_sales_invoice_rows"]
      : ["product_sales_invoice_rows", "spare_parts_sales_invoice_rows"];
  const year = request.nextUrl.searchParams.get("year") || "all";
  const month = request.nextUrl.searchParams.get("month") || "all";
  const dateFilters = (() => {
    if (!/^\d{4}$/.test(year)) return "";
    const monthNumber = /^\d{2}$/.test(month) ? Number(month) : 1;
    const start = `${year}-${String(monthNumber).padStart(2, "0")}-01`;
    const endDate = monthNumber === 1 && month === "all"
      ? `${Number(year) + 1}-01-01`
      : month !== "all"
        ? new Date(Date.UTC(Number(year), monthNumber, 1)).toISOString().slice(0, 10)
        : `${Number(year) + 1}-01-01`;
    return `&transaction_date=gte.${start}&transaction_date=lt.${endDate}`;
  })();
  const readAll = async (table: string, select = "*", filters = "") => {
    const rows: Record<string, unknown>[] = [];
    const pageSize = 1000;
    const batchSize = 6;
    for (let offset = 0; ; offset += pageSize * batchSize) {
      const pages = await Promise.all(Array.from({ length: batchSize }, (_, index) => {
        const pageOffset = offset + (index * pageSize);
        return supabaseRest(table, undefined, `?select=${select}&limit=${pageSize}&offset=${pageOffset}${filters}`);
      }));
      let reachedEnd = false;
      for (const page of pages) {
        const pageRows = Array.isArray(page) ? page as Record<string, unknown>[] : [];
        rows.push(...pageRows);
        if (pageRows.length < pageSize) reachedEnd = true;
      }
      if (reachedEnd) break;
    }
    return rows;
  };
  try {
    const salesResults = await Promise.all(tables.map((table) => readAll(table, "*", dateFilters)));
    const returnRows = source === "spare" || source === "all" ? await readAll("sales_return_rows", "*", dateFilters) : [];
    const salesRows = salesResults.flat();
    if (!salesRows.length) return Response.json({ source, data: [], total: 0 });

    const safeReadAll = async (table: string, select: string) => {
      try { return await readAll(table, select); } catch { return []; }
    };
    const [customers, products, spareParts, accounts] = await Promise.all([
      safeReadAll("customers", "customer_code,customer_name,branch"),
      safeReadAll("products", "product_code,product_name,product_classification,classification_type,product_type,manufacturer"),
      source === "spare" || source === "all" ? safeReadAll("spare_parts", "product_code,product_name,product_classification,classification_type,product_type,manufacturer") : Promise.resolve([]),
      safeReadAll("sales_accounts", "account_no,sales_type,branch"),
    ]);
    const normalizeCode = (value: unknown) => String(value ?? "").trim().replace(/\.0$/, "");
    const customerMap = new Map((Array.isArray(customers) ? customers : []).map((row) => [normalizeCode(row.customer_code), row]));
    const catalogue = [...(Array.isArray(products) ? products : []), ...(Array.isArray(spareParts) ? spareParts : [])];
    const productMap = new Map(catalogue.map((row) => [String(row.product_code).toUpperCase(), row]));
    const accountMap = new Map((Array.isArray(accounts) ? accounts : []).map((row) => [String(row.account_no), row]));
    const data = salesResults.flatMap((rows, index) => (Array.isArray(rows) ? rows : []).map((row) => {
      const raw: Record<string, unknown> = { ...row };
      const customer = customerMap.get(normalizeCode(raw.customer_code));
      const product = productMap.get(String(raw.product_code ?? "").toUpperCase());
      const account = accountMap.get(String(raw.sales_account_no ?? ""));
      return normalizeDatabaseRow({
        ...raw,
        "INVOICE TYPE": raw.invoice_type ?? (index === 1 || source === "spare" ? "Spare Parts" : "Product"),
        CUSTOMER: customer?.customer_name || raw.customer_name || normalizeCode(raw.customer_code) || "",
        BRANCH: raw.branch ?? customer?.branch ?? account?.branch ?? "",
        PRODUCT: raw.product_name ?? product?.product_name ?? raw.product_code ?? "",
        "PRODUCT CLASSIFICATION": raw.product_classification ?? product?.product_classification ?? "",
        // Some imported catalogues store the business classification in
        // product_classification and leave classification_type empty. The
        // report filter uses one canonical value, so fall back to the former.
        "CLASSIFICATION TYPE": raw.classification_type ?? product?.classification_type ?? raw.product_classification ?? product?.product_classification ?? "",
        "PRODUCT TYPE": raw.product_type ?? product?.product_type ?? "",
        MANUFACTURER: raw.manufacturer ?? product?.manufacturer ?? "",
        "SALES ACCOUNT": raw.sales_account_no ?? "",
      });
    }));
    const returnData = returnRows.map((row) => normalizeDatabaseRow({
      ...row,
      "INVOICE TYPE": "Spare Parts Return",
      "NET AMOUNT": row.gross_amount ?? 0,
      QTY: row.quantity ?? 0,
      invoice_id: row.return_invoice_id,
      CUSTOMER: customerMap.get(normalizeCode(row.customer_code))?.customer_name || normalizeCode(row.customer_code) || "",
      PRODUCT: productMap.get(String(row.product_code ?? "").toUpperCase())?.product_name || row.product_code || "",
      BRANCH: row.branch ?? customerMap.get(normalizeCode(row.customer_code))?.branch ?? accountMap.get(String(row.sales_account_no ?? ""))?.branch ?? "",
      "PRODUCT CLASSIFICATION": productMap.get(String(row.product_code ?? "").toUpperCase())?.product_classification ?? "",
      "CLASSIFICATION TYPE": productMap.get(String(row.product_code ?? "").toUpperCase())?.classification_type ?? productMap.get(String(row.product_code ?? "").toUpperCase())?.product_classification ?? "",
      MANUFACTURER: productMap.get(String(row.product_code ?? "").toUpperCase())?.manufacturer ?? "",
      "SALES ACCOUNT": row.sales_account_no ?? "",
    }));
    return Response.json({ source, data, returnData, total: data.length });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to load report data." }, { status: 502 });
  }
}
