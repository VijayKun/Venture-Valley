CREATE TABLE browser_activity(token TEXT PRIMARY KEY,expires INTEGER NOT NULL) WITHOUT ROWID;
CREATE INDEX activity_expiry ON browser_activity(expires);
