export const DATABASE_TABLES = {
  customers: "customers",
  products: "products",
  productSales: "product_sales_invoice_rows",
  spareParts: "spare_parts",
  sparePartSales: "spare_parts_sales_invoice_rows",
  sparePartReturns: "sales_return_rows",
  salesAccounts: "sales_accounts",
  importBatches: "import_batches",
  dashboard: "dashboard",
} as const;

export type DatabaseResource = keyof typeof DATABASE_TABLES;

export function getDatabaseTable(resource: string) {
  return DATABASE_TABLES[resource as DatabaseResource] ?? null;
}
