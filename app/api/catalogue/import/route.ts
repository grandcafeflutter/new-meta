import { NextRequest } from "next/server";
import { supabaseRest } from "@/lib/supabase/server";

const allowedTables = new Set(["products", "spare_parts"]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { table?: string; rows?: Record<string, unknown>[] };
    const table = body.table ?? "";
    const rows = Array.isArray(body.rows) ? body.rows : [];

    if (!allowedTables.has(table)) {
      return Response.json({ error: "Invalid product catalogue table." }, { status: 400 });
    }
    if (!rows.length) {
      return Response.json({ error: "No product rows were provided." }, { status: 400 });
    }

    await supabaseRest(
      table,
      {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify(rows),
      },
      "?on_conflict=product_code",
    );

    return Response.json({ imported: rows.length });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unable to import products." },
      { status: 502 },
    );
  }
}
