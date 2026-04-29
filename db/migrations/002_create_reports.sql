-- Migration 002: reports
CREATE TYPE report_status AS ENUM ('submitted', 'in_review', 'resolved', 'dismissed');
CREATE TYPE report_category AS ENUM ('lighting', 'hazard', 'suspicious_activity', 'maintenance', 'other');

CREATE TABLE reports (
  id            UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  submitted_by  UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category      report_category NOT NULL,
  description   TEXT            NOT NULL,
  location      VARCHAR(500)    NOT NULL,
  status        report_status   NOT NULL DEFAULT 'submitted',
  assigned_to   UUID            REFERENCES users(id) ON DELETE SET NULL,
  admin_note    TEXT,
  created_at    TIMESTAMPTZ     NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ     NOT NULL DEFAULT now()
);

CREATE INDEX idx_reports_submitted_by ON reports(submitted_by);
CREATE INDEX idx_reports_status       ON reports(status);
CREATE INDEX idx_reports_category     ON reports(category);
CREATE INDEX idx_reports_created_at   ON reports(created_at DESC);

CREATE TRIGGER reports_updated_at
  BEFORE UPDATE ON reports
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
