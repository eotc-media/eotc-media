-- Feedback with its context: the page it was sent from (link and title),
-- the member who sent it if signed in, their language and device. Added:
-- five empty, optional columns on contact_us; existing messages are left as
-- they are. Safe to run twice.

ALTER TABLE "contact_us" ADD COLUMN IF NOT EXISTS "page_url" TEXT;
ALTER TABLE "contact_us" ADD COLUMN IF NOT EXISTS "page_title" TEXT;
ALTER TABLE "contact_us" ADD COLUMN IF NOT EXISTS "user_id" INTEGER;
ALTER TABLE "contact_us" ADD COLUMN IF NOT EXISTS "locale" TEXT;
ALTER TABLE "contact_us" ADD COLUMN IF NOT EXISTS "device" TEXT;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'contact_us_user_id_fkey') THEN
    ALTER TABLE "contact_us" ADD CONSTRAINT "contact_us_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
