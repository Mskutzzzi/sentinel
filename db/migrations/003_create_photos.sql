-- Migration 003: report_photos
CREATE TABLE report_photos (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id   UUID        NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  s3_url      TEXT        NOT NULL,
  filename    VARCHAR(255),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_photos_report_id ON report_photos(report_id);
