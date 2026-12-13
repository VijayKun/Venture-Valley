ALTER TABLE users ADD COLUMN session_hash TEXT;
ALTER TABLE users ADD COLUMN recovery_hash TEXT;
ALTER TABLE users ADD COLUMN recovery_until INTEGER;
CREATE UNIQUE INDEX founder_session ON users(session_hash) WHERE session_hash IS NOT NULL;
CREATE UNIQUE INDEX founder_recovery ON users(recovery_hash) WHERE recovery_hash IS NOT NULL;
CREATE INDEX latest_payment ON payments(product_id,created_at DESC);
