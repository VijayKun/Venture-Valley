ALTER TABLE payments ADD COLUMN checkout_url TEXT;
ALTER TABLE payments ADD COLUMN listing_revision INTEGER;
ALTER TABLE payments ADD COLUMN expires_at INTEGER;
CREATE UNIQUE INDEX one_active_checkout ON payments(product_id) WHERE payment_status IN ('paid','pending');
CREATE TRIGGER lock_checkout BEFORE UPDATE OF configuration_json ON products
WHEN OLD.status='pending' AND EXISTS(SELECT 1 FROM payments WHERE product_id=OLD.id AND payment_status IN ('pending','paid'))
BEGIN SELECT RAISE(ABORT,'checkout locked'); END;
CREATE TRIGGER validate_checkout BEFORE INSERT ON payments WHEN NEW.payment_status='pending'
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM products p JOIN founders f ON f.id=p.founder_id WHERE p.id=NEW.product_id AND f.user_id=NEW.user_id AND p.status='pending' AND p.revision=NEW.listing_revision) THEN RAISE(ABORT,'listing changed') END;
END;
CREATE TRIGGER listing_fee BEFORE UPDATE OF status ON products WHEN NEW.status='published'
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM payments WHERE product_id=NEW.id AND provider='dodo' AND currency='USD' AND amount_minor_units=1900 AND payment_status='paid' AND refunded_at IS NULL) THEN RAISE(ABORT,'unpaid') END;
END;