-- Run this once in Supabase → SQL Editor

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id         TEXT        PRIMARY KEY,
  order_num  INTEGER     NOT NULL DEFAULT 1,
  customer   TEXT        NOT NULL DEFAULT 'Walk-in',
  items      JSONB       NOT NULL DEFAULT '[]',
  total      INTEGER     NOT NULL DEFAULT 0,
  note       TEXT        NOT NULL DEFAULT '',
  status     TEXT        NOT NULL DEFAULT 'new',
  created_at BIGINT      NOT NULL
);

-- Daily order counter
CREATE TABLE IF NOT EXISTS order_counter (
  date   TEXT    PRIMARY KEY,
  count  INTEGER NOT NULL DEFAULT 0
);

-- Atomic per-day increment function
CREATE OR REPLACE FUNCTION next_order_number(p_date TEXT)
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  INSERT INTO order_counter (date, count) VALUES (p_date, 1)
  ON CONFLICT (date) DO UPDATE
    SET count = order_counter.count + 1
  RETURNING count INTO v_count;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- Row Level Security (allow anonymous customers to insert + read)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_counter ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone can insert orders"
  ON orders FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "anyone can read orders"
  ON orders FOR SELECT TO anon USING (true);

CREATE POLICY "anyone can update order status"
  ON orders FOR UPDATE TO anon USING (true);

CREATE POLICY "counter insert"
  ON order_counter FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "counter update"
  ON order_counter FOR UPDATE TO anon USING (true);

-- Enable Realtime for the orders table
-- (Also do this in Supabase → Database → Replication → enable orders table)
