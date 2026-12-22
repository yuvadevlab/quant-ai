-- Idempotent reference data for QuantAI PostgreSQL database.
-- Run manually via psql when initializing a fresh environment:
--   psql "$DATABASE_URL" -f packages/database/prisma/sql/init-reference-data.sql
-- Uses ON CONFLICT DO NOTHING so existing rows are never overwritten or deleted.

INSERT INTO instruments (id, exchange, symbol, name, segment, sector, lot_size, tick_size, is_active)
VALUES
  (gen_random_uuid()::text, 'NSE', 'NIFTY', 'NIFTY 50', 'INDEX', 'INDEX', 1, 0.05, true),
  (gen_random_uuid()::text, 'NSE', 'BANKNIFTY', 'NIFTY BANK', 'INDEX', 'BANKING', 1, 0.05, true),
  (gen_random_uuid()::text, 'BSE', 'SENSEX', 'BSE SENSEX', 'INDEX', 'INDEX', 1, 0.05, true),
  (gen_random_uuid()::text, 'NSE', 'INDIAVIX', 'INDIA VIX', 'INDEX', 'VOLATILITY', 1, 0.05, true)
ON CONFLICT (exchange, symbol) DO NOTHING;

INSERT INTO strategy_definitions (id, slug, name, horizon, description, created_at)
VALUES
  (
    gen_random_uuid()::text,
    'bos-pullback',
    'BOS Structure Pullback',
    'INTRADAY',
    'Break-of-structure pullback setup with ATR stops and conservative fill rules.',
    NOW()
  ),
  (
    gen_random_uuid()::text,
    'ema-trend-pullback',
    'EMA 20 Trend Pullback',
    'SWING',
    'Deterministic EMA trend alignment pullback setup for swing research.',
    NOW()
  )
ON CONFLICT (slug) DO NOTHING;
