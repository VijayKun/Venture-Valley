CREATE TABLE counted_browsers(token TEXT PRIMARY KEY) WITHOUT ROWID;
CREATE TABLE visitor_totals(id INTEGER PRIMARY KEY CHECK(id=1), total INTEGER NOT NULL DEFAULT 0);
INSERT INTO visitor_totals(id) VALUES(1);
CREATE TRIGGER visitor_once AFTER INSERT ON counted_browsers BEGIN
 UPDATE visitor_totals SET total=total+1 WHERE id=1;
END;
INSERT INTO counted_browsers(token) SELECT token FROM browser_activity WHERE expires>unixepoch();
CREATE TRIGGER count_browser AFTER INSERT ON browser_activity BEGIN
 INSERT INTO counted_browsers(token) VALUES(NEW.token) ON CONFLICT(token) DO NOTHING;
END;
CREATE TRIGGER count_return AFTER UPDATE ON browser_activity WHEN OLD.expires<=NEW.expires-300 BEGIN
 INSERT INTO counted_browsers(token) VALUES(NEW.token) ON CONFLICT(token) DO NOTHING;
END;
