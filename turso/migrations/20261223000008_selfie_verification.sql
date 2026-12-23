-- Manual selfie verification enhancements (non-destructive)
ALTER TABLE verification_requests ADD COLUMN rejection_reason TEXT;
CREATE INDEX IF NOT EXISTS verification_requests_user_status_idx ON verification_requests(user_id, status, created_at DESC);
