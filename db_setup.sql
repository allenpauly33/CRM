-- Run this snippet in your Supabase SQL Editor to create the CRM tables!

CREATE TABLE IF NOT EXISTS public.crm_customers (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    woo_customer_id text UNIQUE,
    name text NOT NULL,
    email text UNIQUE NOT NULL,
    total_ltv numeric DEFAULT 0,
    risk_score integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.crm_orders (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    woo_order_id text UNIQUE NOT NULL,
    customer_email text,
    customer_name text,
    status text NOT NULL,
    total text,
    items integer,
    tracking_number text DEFAULT 'Pending',
    date_created timestamp with time zone,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Realtime for the crm_orders table so the React UI can see updates instantly!
alter publication supabase_realtime add table public.crm_orders;
alter publication supabase_realtime add table public.crm_customers;
