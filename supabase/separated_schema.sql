-- FactoryOS separated sales schema
--
-- Run this script in the NEW Supabase project's SQL Editor.
-- It creates tables only; it does not import spreadsheet data.
--
-- Security: RLS is enabled and access is granted to authenticated users only.
-- Server-side imports should use the new project's server/service key. Do not
-- add public/anon write policies for production data.

create extension if not exists pgcrypto;

create table if not exists public.customers (
  customer_code text primary key,
  customer_name text,
  branch text,
  customer_name_arabic text,
  email text,
  contact_person text,
  telephone text,
  address text,
  vat_no text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  product_code text primary key,
  product_id text,
  product_name text,
  category text,
  category_type text,
  product_classification text,
  classification_type text,
  product_type text,
  model_part_number text,
  manufacturer text,
  description text,
  unit_price numeric(18, 2),
  installation_price numeric(18, 2),
  classification text,
  sales_count numeric(18, 3),
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.spare_parts (
  product_code text primary key,
  product_id text,
  product_name text,
  category text,
  category_type text,
  product_classification text,
  classification_type text,
  product_type text,
  model_part_number text,
  manufacturer text,
  description text,
  unit_price numeric(18, 2),
  installation_price numeric(18, 2),
  classification text,
  sales_count numeric(18, 3),
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sales_accounts (
  account_no text primary key,
  sales_type text,
  branch text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_sales_invoice_rows (
  id uuid primary key default gen_random_uuid(),
  transaction_date date,
  invoice_id text,
  invoice_type text not null default 'Product',
  proforma_invoice text,
  customer_code text,
  product_code text,
  quantity numeric(18, 3),
  rate numeric(18, 2),
  gross_amount numeric(18, 2),
  total_discount numeric(18, 2),
  net_amount numeric(18, 2),
  advance_amount numeric(18, 2),
  branch text,
  salesperson text,
  manufacturer text,
  source_file text not null,
  source_sheet text not null,
  source_row integer not null,
  created_at timestamptz not null default now(),
  unique (source_file, source_sheet, source_row)
);

create table if not exists public.spare_parts_sales_invoice_rows (
  id uuid primary key default gen_random_uuid(),
  transaction_date date,
  invoice_id text,
  customer_code text,
  product_code text,
  quantity numeric(18, 3),
  net_amount numeric(18, 2),
  sales_account_no text,
  branch text,
  source_file text not null,
  source_sheet text not null,
  source_row integer not null,
  created_at timestamptz not null default now(),
  unique (source_file, source_sheet, source_row)
);

create table if not exists public.sales_return_rows (
  id uuid primary key default gen_random_uuid(),
  transaction_date date,
  return_invoice_id text,
  customer_code text,
  product_code text,
  quantity numeric(18, 3),
  gross_amount numeric(18, 2),
  sales_account_no text,
  branch text,
  source_file text not null,
  source_sheet text not null,
  source_row integer not null,
  created_at timestamptz not null default now(),
  unique (source_file, source_sheet, source_row)
);

create index if not exists customers_branch_idx
  on public.customers (branch);

create index if not exists products_category_idx
  on public.products (category, category_type);
create index if not exists products_classification_idx
  on public.products (product_classification, classification_type);
create index if not exists products_manufacturer_idx
  on public.products (manufacturer);

create index if not exists spare_parts_category_idx
  on public.spare_parts (category, category_type);
create index if not exists spare_parts_classification_idx
  on public.spare_parts (product_classification, classification_type);
create index if not exists spare_parts_manufacturer_idx
  on public.spare_parts (manufacturer);

create index if not exists product_sales_date_idx
  on public.product_sales_invoice_rows (transaction_date);
create index if not exists product_sales_invoice_idx
  on public.product_sales_invoice_rows (invoice_id);
create index if not exists product_sales_customer_idx
  on public.product_sales_invoice_rows (customer_code);
create index if not exists product_sales_product_idx
  on public.product_sales_invoice_rows (product_code);
create index if not exists product_sales_source_idx
  on public.product_sales_invoice_rows (source_file, source_sheet, source_row);

create index if not exists spare_sales_date_idx
  on public.spare_parts_sales_invoice_rows (transaction_date);
create index if not exists spare_sales_invoice_idx
  on public.spare_parts_sales_invoice_rows (invoice_id);
create index if not exists spare_sales_customer_idx
  on public.spare_parts_sales_invoice_rows (customer_code);
create index if not exists spare_sales_product_idx
  on public.spare_parts_sales_invoice_rows (product_code);
create index if not exists spare_sales_account_idx
  on public.spare_parts_sales_invoice_rows (sales_account_no);
create index if not exists spare_sales_source_idx
  on public.spare_parts_sales_invoice_rows (source_file, source_sheet, source_row);

create index if not exists sales_returns_date_idx
  on public.sales_return_rows (transaction_date);
create index if not exists sales_returns_invoice_idx
  on public.sales_return_rows (return_invoice_id);
create index if not exists sales_returns_customer_idx
  on public.sales_return_rows (customer_code);
create index if not exists sales_returns_product_idx
  on public.sales_return_rows (product_code);
create index if not exists sales_returns_source_idx
  on public.sales_return_rows (source_file, source_sheet, source_row);

-- Keep modified timestamps consistent for catalogue/account updates.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
before update on public.customers
for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists spare_parts_set_updated_at on public.spare_parts;
create trigger spare_parts_set_updated_at
before update on public.spare_parts
for each row execute function public.set_updated_at();

drop trigger if exists sales_accounts_set_updated_at on public.sales_accounts;
create trigger sales_accounts_set_updated_at
before update on public.sales_accounts
for each row execute function public.set_updated_at();

alter table public.customers enable row level security;
alter table public.products enable row level security;
alter table public.spare_parts enable row level security;
alter table public.sales_accounts enable row level security;
alter table public.product_sales_invoice_rows enable row level security;
alter table public.spare_parts_sales_invoice_rows enable row level security;
alter table public.sales_return_rows enable row level security;

grant select, insert, update, delete on
  public.customers,
  public.products,
  public.spare_parts,
  public.sales_accounts,
  public.product_sales_invoice_rows,
  public.spare_parts_sales_invoice_rows,
  public.sales_return_rows
to authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'customers',
    'products',
    'spare_parts',
    'sales_accounts',
    'product_sales_invoice_rows',
    'spare_parts_sales_invoice_rows',
    'sales_return_rows'
  ] loop
    execute format('drop policy if exists "Authenticated users can manage %1$s" on public.%1$I', table_name);
    execute format('create policy "Authenticated users can manage %1$s" on public.%1$I for all to authenticated using (true) with check (true)', table_name);
  end loop;
end;
$$;
