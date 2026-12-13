CREATE VIEW listing AS
SELECT p.id,p.name,p.website_url url,p.short_description description,p.full_description details,p.category,p.launch_date date,p.status state,p.revision,p.configuration_json config,
 f.user_id owner,f.founder_name founder,f.biography intro,f.social_links social,
 m.monthly_recurring_revenue mrr,m.monthly_active_users users,m.monthly_visitors visitors,m.registered,m.growth,m.verification_status status,
 b.building_template_id modelId,b.building_tier_id assigned,b.plot_id plotId,
 w.slot,w.chunk_id chunk,w.position_x x,w.position_z z,w.rotation yaw
FROM products p JOIN founders f ON f.id=p.founder_id JOIN product_metrics m ON m.product_id=p.id
LEFT JOIN product_buildings b ON b.product_id=p.id LEFT JOIN world_plots w ON w.id=b.plot_id;
CREATE VIEW visible AS SELECT * FROM listing WHERE state IN ('demo','published') AND plotId IS NOT NULL;
CREATE TABLE publication_guard(ok INTEGER NOT NULL CHECK(ok=1));
CREATE TRIGGER clear_guard AFTER INSERT ON publication_guard BEGIN DELETE FROM publication_guard; END;
CREATE INDEX by_chunk ON world_plots(chunk_id,slot);
CREATE INDEX by_building ON product_buildings(plot_id,product_id);
CREATE INDEX active_directory ON products(name COLLATE NOCASE,id) WHERE status IN ('demo','published');
CREATE TABLE search_terms(term TEXT COLLATE NOCASE,product_id TEXT REFERENCES products(id),PRIMARY KEY(term,product_id)) WITHOUT ROWID;
CREATE INDEX by_term_product ON search_terms(product_id);
INSERT OR IGNORE INTO search_terms SELECT name,id FROM visible;
INSERT OR IGNORE INTO search_terms SELECT founder,id FROM visible;
INSERT OR IGNORE INTO search_terms SELECT category,id FROM visible;
CREATE TABLE proposals(product_id TEXT PRIMARY KEY REFERENCES products(id),details TEXT NOT NULL CHECK(json_valid(details)),created_at TEXT DEFAULT CURRENT_TIMESTAMP);
