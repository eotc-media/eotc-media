-- Book audio that picks up where a member stopped on any device: one new
-- table, the part and second each member last reached in each work's
-- recording. Nothing existing changes. Safe to run twice.

CREATE TABLE IF NOT EXISTS "cf_audio_progress" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "work_id" INTEGER NOT NULL,
    "part" INTEGER NOT NULL,
    "seconds" INTEGER NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "cf_audio_progress_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "cf_audio_progress_user_id_work_id_key" ON "cf_audio_progress"("user_id", "work_id");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'cf_audio_progress_user_id_fkey') THEN
    ALTER TABLE "cf_audio_progress" ADD CONSTRAINT "cf_audio_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'cf_audio_progress_work_id_fkey') THEN
    ALTER TABLE "cf_audio_progress" ADD CONSTRAINT "cf_audio_progress_work_id_fkey" FOREIGN KEY ("work_id") REFERENCES "cf_works"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
