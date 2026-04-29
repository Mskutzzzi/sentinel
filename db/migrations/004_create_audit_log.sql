-- Migration 004: audit_log
CREATE TABLE audit_log (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id   UUID        NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  changed_by  UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  old_status  VARCHAR(30),
  new_status  VARCHAR(30),
  note        TEXT,
  changed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_report_id ON audit_log(report_id);
CREATE INDEX idx_audit_changed_at ON audit_log(changed_at DESC);
