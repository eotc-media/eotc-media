-- Show the Anaphora of the Lord to readers. The owner asked for it to go
-- public as it stands (2026-12-19) and will refine it from the admin pages.
-- Runs once through Prisma; the guard keeps a second run harmless.
UPDATE "lt_sections"
SET "is_hidden" = false, "updated_at" = CURRENT_TIMESTAMP
WHERE "id" = 9 AND "is_hidden" = true;
