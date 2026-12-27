-- Update default publishing validity policy to match Terms of Service:
-- Published invitations remain live for at most 60 days from purchase OR 7 days after
-- the last scheduled event date, whichever comes first.
-- Does not retroactively alter expires_at on existing published invitations.

INSERT INTO "platform_settings" ("key", "value_json", "description", "updated_at")
VALUES
  (
    'publishing.validity_days',
    '60'::jsonb,
    'Maximum published invitation live duration in days from purchase before requiring renewal',
    CURRENT_TIMESTAMP
  ),
  (
    'publishing.post_event_live_days',
    '7'::jsonb,
    'Maximum days after the last scheduled event date that a published invitation stays live (whichever comes first with validity_days)',
    CURRENT_TIMESTAMP
  )
ON CONFLICT ("key") DO UPDATE SET
  "value_json" = EXCLUDED."value_json",
  "description" = EXCLUDED."description",
  "updated_at" = CURRENT_TIMESTAMP;

