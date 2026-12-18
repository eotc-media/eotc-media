-- Liturgy entries that can stand in more than one section, and a marker for
-- sung (melody) and read (reading) entries. Additive only: no existing row
-- is changed or removed. Safe to run twice.
--
-- 1. lt_liturgical_texts.kind: 'melody' (every existing entry) or 'reading'.
-- 2. lt_sections.is_hidden: a section kept for the admin pages only.
-- 3. lt_text_placements: which text stands in which section, at what
--    position. Filled from the current section_id and order_index, so every
--    section reads exactly as before.
-- 4. A hidden section listing the entries every anaphora shares after
--    Part 7, taken from the Anaphora of the Apostles.
-- 5. The opening dialogue of the Anaphora of the Apostles ("The Lord be with
--    you all" ... "We have lifted them up"), placed before its first prayer.

ALTER TABLE "lt_liturgical_texts" ADD COLUMN IF NOT EXISTS "kind" TEXT NOT NULL DEFAULT 'melody';
ALTER TABLE "lt_sections" ADD COLUMN IF NOT EXISTS "is_hidden" BOOLEAN NOT NULL DEFAULT false;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'lt_liturgical_texts_kind_check') THEN
    ALTER TABLE "lt_liturgical_texts" ADD CONSTRAINT "lt_liturgical_texts_kind_check" CHECK ("kind" IN ('melody', 'reading'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "lt_text_placements" (
    "id" SERIAL NOT NULL,
    "section_id" INTEGER NOT NULL,
    "text_id" INTEGER NOT NULL,
    "position" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "lt_text_placements_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "lt_text_placements_section_id_position_key" ON "lt_text_placements"("section_id", "position");
CREATE INDEX IF NOT EXISTS "lt_text_placements_text_id_idx" ON "lt_text_placements"("text_id");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'lt_text_placements_section_id_fkey') THEN
    ALTER TABLE "lt_text_placements" ADD CONSTRAINT "lt_text_placements_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "lt_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'lt_text_placements_text_id_fkey') THEN
    ALTER TABLE "lt_text_placements" ADD CONSTRAINT "lt_text_placements_text_id_fkey" FOREIGN KEY ("text_id") REFERENCES "lt_liturgical_texts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- 3. One placement per existing text, at its current order. Runs only while
-- the table is empty, so a second run adds nothing. If two texts in one
-- section share an order_index, the later id moves up by a small step so
-- both keep their place.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "lt_text_placements") THEN
    INSERT INTO "lt_text_placements" ("section_id", "text_id", "position")
    SELECT "section_id", "id",
           "order_index" + (ROW_NUMBER() OVER (PARTITION BY "section_id", "order_index" ORDER BY "id") - 1) * 0.001
    FROM "lt_liturgical_texts";
  END IF;
END $$;

-- 4 and 5 use the entries of the Anaphora of the Apostles by id, so they run
-- only on a database that holds them (the live one), and only once.
DO $$
DECLARE
  apostles_id INTEGER;
  common_id INTEGER;
  priest_id INTEGER;
  people_id INTEGER;
  thanks_id INTEGER;
  hearts_id INTEGER;
  lifted_id INTEGER;
  common_ids INTEGER[];
  i INTEGER;
BEGIN
  SELECT "section_id" INTO apostles_id FROM "lt_liturgical_texts" WHERE "id" = 159;
  IF apostles_id IS NULL
     OR NOT EXISTS (SELECT 1 FROM "lt_liturgical_texts" WHERE "id" = 232 AND "section_id" = apostles_id)
     OR EXISTS (SELECT 1 FROM "lt_sections" WHERE "name_english" = 'Common to all anaphoras') THEN
    RETURN;
  END IF;

  SELECT "id" INTO priest_id FROM "lt_roles" WHERE "role_key" = 'priest';
  SELECT "id" INTO people_id FROM "lt_roles" WHERE "role_key" = 'people';
  IF priest_id IS NULL OR people_id IS NULL THEN
    RETURN;
  END IF;

  -- 5. The three lines of the dialogue that are not stored yet. "The Lord be
  -- with you all" (200), "And with thy spirit" (201) and "It is right, it is
  -- just" (99) are reused as they stand.
  INSERT INTO "lt_liturgical_texts" ("section_id", "order_index", "role_id", "text_geez", "text_amharic", "text_english_transliteration", "text_english_translation", "kind", "created_at", "updated_at")
  VALUES (apostles_id, 158, priest_id, 'አእኵትዎ ለአምላክነ', 'አምላካችንን አመስግኑት', 'A''ikwitiwo le''amlakine', 'Give thanks unto our God', 'melody', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  RETURNING "id" INTO thanks_id;
  INSERT INTO "lt_liturgical_texts" ("section_id", "order_index", "role_id", "text_geez", "text_amharic", "text_english_transliteration", "text_english_translation", "kind", "created_at", "updated_at")
  VALUES (apostles_id, 158, priest_id, 'አልዕሉ አልባቢክሙ', 'ልቡናችሁን ወደ ላይ አንሡ', 'Al''ilu albabikimu', 'Lift up your hearts', 'melody', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  RETURNING "id" INTO hearts_id;
  INSERT INTO "lt_liturgical_texts" ("section_id", "order_index", "role_id", "text_geez", "text_amharic", "text_english_transliteration", "text_english_translation", "kind", "created_at", "updated_at")
  VALUES (apostles_id, 158, people_id, 'ብነ ኀበ እግዚአብሔር አምላክነ', 'ወደ አምላካችን ወደ እግዚአብሔር አንሥተናል', 'Bine habe Igzi''abher amlakine', 'We have lifted them up unto the Lord our God', 'melody', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  RETURNING "id" INTO lifted_id;

  INSERT INTO "lt_text_placements" ("section_id", "text_id", "position") VALUES
    (apostles_id, 200, 158.1),
    (apostles_id, 201, 158.2),
    (apostles_id, thanks_id, 158.3),
    (apostles_id, 99, 158.4),
    (apostles_id, hearts_id, 158.5),
    (apostles_id, lifted_id, 158.6)
  ON CONFLICT ("section_id", "position") DO NOTHING;

  -- 4. The shared entries, in the order of the Anaphora of the Apostles,
  -- spaced 10 apart. Left out as the Apostles' own: 159 (its thanksgiving),
  -- 163 (its preface to the Sanctus), 175 and 177-180.
  INSERT INTO "lt_sections" ("name_geez", "name_amharic", "name_english", "order_index", "is_hidden", "created_at", "updated_at")
  VALUES ('ዘኵሉ ቅዳሴያት', 'የሁሉም ቅዳሴያት የጋራ', 'Common to all anaphoras', 100, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  RETURNING "id" INTO common_id;

  common_ids := ARRAY[200, 201, thanks_id, 99, hearts_id, lifted_id, 160, 161, 162]
             || ARRAY(SELECT generate_series(164, 174))
             || ARRAY[176]
             || ARRAY(SELECT generate_series(181, 232));
  FOR i IN 1 .. array_length(common_ids, 1) LOOP
    INSERT INTO "lt_text_placements" ("section_id", "text_id", "position")
    VALUES (common_id, common_ids[i], i * 10)
    ON CONFLICT ("section_id", "position") DO NOTHING;
  END LOOP;
END $$;
