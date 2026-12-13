CREATE INDEX IF NOT EXISTS verified_revenue ON product_metrics(monthly_recurring_revenue DESC,product_id) WHERE verification_status='Verified' AND monthly_recurring_revenue>0;
