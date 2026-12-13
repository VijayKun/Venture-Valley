CREATE TABLE daily_sessions(day TEXT PRIMARY KEY, sessions INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID;
INSERT INTO daily_sessions(day) VALUES(date('now','+330 minutes'));
CREATE TRIGGER session_first AFTER INSERT ON browser_activity BEGIN
 INSERT INTO daily_sessions(day,sessions) VALUES(date(NEW.expires-300,'unixepoch','+330 minutes'),1)
 ON CONFLICT(day) DO UPDATE SET sessions=sessions+1;
END;
CREATE TRIGGER session_return AFTER UPDATE ON browser_activity WHEN OLD.expires<=NEW.expires-300 BEGIN
 INSERT INTO daily_sessions(day,sessions) VALUES(date(NEW.expires-300,'unixepoch','+330 minutes'),1)
 ON CONFLICT(day) DO UPDATE SET sessions=sessions+1;
END;
CREATE INDEX admin_recent ON products(updated_at DESC,id);
CREATE INDEX admin_payments ON payments(created_at DESC,id);
