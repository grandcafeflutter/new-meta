type DatabaseRow = Record<string, unknown>;

const aliases: Record<string, string[]> = {
  "SALES INVOICE": ["SALES INVOICE", "sales_invoice", "invoice_number", "invoice_no", "invoice_id", "return_invoice_id"],
  "INVOICE TYPE": ["INVOICE TYPE", "invoice_type"],
  DATE: ["DATE", "date", "invoice_date", "sales_date", "transaction_date"],
  CUSTOMER: ["CUSTOMER", "customer", "customer_name"],
  "CUSTOMER CODE": ["CUSTOMER CODE", "customer_code"],
  "PRODUCT CODE": ["PRODUCT CODE", "product_code"],
  PRODUCT: ["PRODUCT", "product", "product_name"],
  QTY: ["QTY", "qty", "quantity"],
  "NET AMOUNT": ["NET AMOUNT", "net_amount", "net_sales", "amount"],
  "ADV AMOUNT": ["ADV AMOUNT", "advance_amount", "advance_received"],
  "SALES PERSON": ["SALES PERSON", "sales_person", "salesperson"],
  SALESPERSON: ["SALESPERSON", "salesperson", "sales_person"],
  BRANCH: ["BRANCH", "branch"],
  "SALES ACCOUNT": ["SALES ACCOUNT", "sales_account", "sales_account_no"],
  "PROFORMA INVOICE": ["PROFORMA INVOICE", "proforma_invoice"],
  "CLASSIFICATION TYPE": ["CLASSIFICATION TYPE", "classification_type"],
};

export function normalizeDatabaseRow(row: DatabaseRow): DatabaseRow {
  const normalized = { ...row };
  for (const [canonical, candidates] of Object.entries(aliases)) {
    const value = candidates.map((key) => row[key]).find((candidate) => candidate !== undefined && candidate !== null && candidate !== "");
    if (value !== undefined) normalized[canonical] = value;
  }
  return normalized;
}

const value = (row: DatabaseRow, ...keys: string[]) => keys.map((key) => row[key]).find((item) => item !== undefined && item !== null && item !== "") ?? null;
const numberValue = (row: DatabaseRow, ...keys: string[]) => {
  const item = value(row, ...keys);
  return item === null ? null : Number(item) || 0;
};

export function toProductSaleRecord(row: DatabaseRow) {
  return {
    source_file: value(row, "source_file", "SOURCE FILE") || "Product Sales.xlsx",
    source_sheet: value(row, "source_sheet", "SOURCE SHEET") || "Sheet1",
    source_row: numberValue(row, "source_row", "SOURCE ROW") ?? 0,
    transaction_date: value(row, "transaction_date", "DATE", "Date"),
    invoice_id: value(row, "invoice_id", "SALES INVOICE", "Sales Invoice"),
    invoice_type: "Product",
    proforma_invoice: value(row, "proforma_invoice", "PROFORMA INVOICE"),
    customer_code: value(row, "customer_code", "CUSTOMER CODE"),
    product_code: value(row, "product_code", "PRODUCT CODE"),
    quantity: numberValue(row, "quantity", "QTY"),
    rate: numberValue(row, "rate", "RATE"),
    gross_amount: numberValue(row, "gross_amount", "GROSS AMOUNT"),
    total_discount: numberValue(row, "total_discount", "TOTAL DISCOUNT"),
    net_amount: numberValue(row, "net_amount", "NET AMOUNT"),
    advance_amount: numberValue(row, "advance_amount", "ADV AMOUNT"),
    branch: value(row, "branch", "BRANCH"),
    salesperson: value(row, "salesperson", "SALESPERSON", "SALES PERSON"),
    manufacturer: value(row, "manufacturer", "MANUFACTURER"),
  };
}

export function toSparePartSaleRecord(row: DatabaseRow) {
  return {
    source_file: value(row, "source_file", "SOURCE FILE") || "Spare Parts Sales.xlsx",
    source_sheet: value(row, "source_sheet", "SOURCE SHEET") || "Sheet1",
    source_row: numberValue(row, "source_row", "SOURCE ROW") ?? 0,
    transaction_date: value(row, "transaction_date", "DATE", "Date"),
    invoice_id: value(row, "invoice_id", "SALES INVOICE", "Sales Invoice"),
    customer_code: value(row, "customer_code", "CUSTOMER CODE"),
    product_code: value(row, "product_code", "PRODUCT CODE"),
    quantity: numberValue(row, "quantity", "QTY"),
    net_amount: numberValue(row, "net_amount", "NET AMOUNT"),
    sales_account_no: value(row, "sales_account_no", "SALES ACCOUNT", "Sales Account"),
    branch: value(row, "branch", "BRANCH"),
  };
}

export function toSparePartReturnRecord(row: DatabaseRow) {
  return {
    source_file: value(row, "source_file", "SOURCE FILE") || "Spare Parts Sales Return.xlsx",
    source_sheet: value(row, "source_sheet", "SOURCE SHEET") || "Sheet1",
    source_row: numberValue(row, "source_row", "SOURCE ROW") ?? 0,
    transaction_date: value(row, "transaction_date", "DATE", "Date"),
    return_invoice_id: value(row, "return_invoice_id", "invoice_id", "SALES INVOICE", "Sales Invoice"),
    customer_code: value(row, "customer_code", "CUSTOMER CODE"),
    product_code: value(row, "product_code", "PRODUCT CODE"),
    quantity: numberValue(row, "quantity", "QTY"),
    gross_amount: numberValue(row, "gross_amount", "GROSS AMOUNT", "GROSS", "Net Sales", "NET SALES"),
    sales_account_no: value(row, "sales_account_no", "SALES ACCOUNT", "Sales Account", "SALES ACC", "Sales Acc", "ACC NO", "Acc No"),
    branch: value(row, "branch", "BRANCH"),
  };
}
