-- ================================================================
--  GAS STATION MANAGEMENT SYSTEM — Database Schema
--  Run this file in PostgreSQL BEFORE starting the backend.
--  Database: gas_station_db
-- ================================================================

-- TABLE 1: transactions
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id   SERIAL PRIMARY KEY,
    transaction_type VARCHAR(10)    NOT NULL CHECK (transaction_type IN ('Purchase','Sale')),
    date             DATE           NOT NULL,
    time             TIME           NOT NULL,
    party_name       VARCHAR(255),
    quantity_kg      NUMERIC(10,3)  NOT NULL CHECK (quantity_kg > 0),
    rate_per_kg      NUMERIC(10,2)  NOT NULL CHECK (rate_per_kg > 0),
    total_amount     NUMERIC(15,2)  NOT NULL,
    payment_status   VARCHAR(10)    NOT NULL DEFAULT 'Paid'
                                    CHECK (payment_status IN ('Paid','Pending','Partial')),
    invoice_number   VARCHAR(100),
    notes            TEXT,
    created_at       TIMESTAMP      DEFAULT NOW()
);

-- TABLE 2: inventory_stock (always 1 row, id = 1)
CREATE TABLE IF NOT EXISTS inventory_stock (
    stock_id           INTEGER PRIMARY KEY DEFAULT 1,
    current_stock_kg   NUMERIC(10,3)  NOT NULL DEFAULT 0,
    avg_purchase_rate  NUMERIC(10,2)  NOT NULL DEFAULT 0,
    low_stock_alert_kg NUMERIC(10,3)  NOT NULL DEFAULT 50,
    last_updated       TIMESTAMP      DEFAULT NOW()
);

-- Seed the single inventory row
INSERT INTO inventory_stock (stock_id, current_stock_kg, avg_purchase_rate, low_stock_alert_kg)
VALUES (1, 0, 0, 50)
ON CONFLICT (stock_id) DO NOTHING;

-- TABLE 3: monthly_summary (one row per month)
CREATE TABLE IF NOT EXISTS monthly_summary (
    summary_id             SERIAL PRIMARY KEY,
    month_year             VARCHAR(20)    NOT NULL UNIQUE,
    opening_stock_kg       NUMERIC(10,3)  DEFAULT 0,
    closing_stock_kg       NUMERIC(10,3)  DEFAULT 0,
    total_purchased_kg     NUMERIC(10,3)  DEFAULT 0,
    total_purchase_amount  NUMERIC(15,2)  DEFAULT 0,
    total_sold_kg          NUMERIC(10,3)  DEFAULT 0,
    total_sale_amount      NUMERIC(15,2)  DEFAULT 0,
    gross_profit_loss      NUMERIC(15,2)  DEFAULT 0,
    total_pending_payments NUMERIC(15,2)  DEFAULT 0,
    no_of_purchases        INTEGER        DEFAULT 0,
    no_of_sales            INTEGER        DEFAULT 0,
    generated_at           TIMESTAMP      DEFAULT NOW()
);

-- TABLE 4: settings (key-value store)
CREATE TABLE IF NOT EXISTS settings (
    setting_key   VARCHAR(100) PRIMARY KEY,
    setting_value TEXT         NOT NULL
);

-- Seed default settings
INSERT INTO settings (setting_key, setting_value) VALUES
    ('business_name',    'Gas Station'),
    ('currency_symbol',  'Rs.'),
    ('low_stock_limit',  '50')
ON CONFLICT (setting_key) DO NOTHING;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(transaction_type);
-- Note: DATE_TRUNC index removed — not IMMUTABLE in PostgreSQL 15+
