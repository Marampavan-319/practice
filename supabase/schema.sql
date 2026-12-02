-- Run this script in Supabase Dashboard > SQL Editor.
-- This is an intentionally open learning demo, NOT production security.

CREATE TABLE IF NOT EXISTS public.cart_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- Remove existing demo policies first so this script can be rerun.
DROP POLICY IF EXISTS "Demo: read cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Demo: add cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Demo: delete cart items" ON public.cart_items;

-- Public demo access: anyone with the publishable key can read/insert/delete.
-- Replace with authenticated, user-specific policies before real use.
CREATE POLICY "Demo: read cart items"
ON public.cart_items FOR SELECT TO anon USING (true);

CREATE POLICY "Demo: add cart items"
ON public.cart_items FOR INSERT TO anon
WITH CHECK (quantity > 0 AND price >= 0);

CREATE POLICY "Demo: delete cart items"
ON public.cart_items FOR DELETE TO anon USING (true);