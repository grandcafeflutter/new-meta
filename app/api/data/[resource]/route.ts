import { NextRequest } from "next/server";
import { getDatabaseTable } from "@/lib/supabase/tables";
import { supabaseRest } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ resource: string }> };

function tableOrThrow(resource: string) {
  const table = getDatabaseTable(resource);
  if (!table) throw new Error(`Unsupported database resource: ${resource}`);
  return table;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { resource } = await params;
    const table = tableOrThrow(resource);
    const searchParams = new URLSearchParams(request.nextUrl.searchParams);
    const requestedLimit = Number(searchParams.get("limit") || "0");
    const requestedOffset = Number(searchParams.get("offset") || "0");
    searchParams.delete("limit");
    searchParams.delete("offset");
    if (!searchParams.has("select")) searchParams.set("select", "*");
    const pageSize = 1000;
    const allRows: unknown[] = [];
    let offset = Math.max(0, requestedOffset);
    const maximum = requestedLimit > 0 ? requestedLimit : Number.MAX_SAFE_INTEGER;
    while (allRows.length < maximum) {
      const pageParams = new URLSearchParams(searchParams);
      pageParams.set("limit", String(Math.min(pageSize, maximum - allRows.length)));
      pageParams.set("offset", String(offset));
      const page = await supabaseRest(table, undefined, `?${pageParams.toString()}`);
      if (!Array.isArray(page) || page.length === 0) break;
      allRows.push(...page);
      if (page.length < pageSize) break;
      offset += page.length;
    }
    return Response.json({ resource, data: allRows, total: allRows.length });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to load database records." }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const { resource } = await params;
    const table = tableOrThrow(resource);
    const payload = await request.json();
    const data = await supabaseRest(table, { method: "POST", body: JSON.stringify(payload), headers: { Prefer: "return=representation" } });
    return Response.json({ data }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to save database records." }, { status: 500 });
  }
}
