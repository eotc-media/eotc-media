-- One singer was listed twice: 190 "ዘማሪ ዲያቆን ማኅደረልዑል ፍሰሃ" (kept) and
-- 524 "ዘማሪ ዲያቆን ማኅደረልዑል ፍስሃ" (added 2026-06-02). Move 524's hymns to 190
-- and remove 524. Asked for by the owner. Safe to run twice.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM hm_singers WHERE id = 524) THEN
    DELETE FROM hm_hymn_singer a
     WHERE a.singer_id = 524
       AND EXISTS (SELECT 1 FROM hm_hymn_singer b
                    WHERE b.hymn_id = a.hymn_id AND b.singer_id = 190);
    UPDATE hm_hymn_singer SET singer_id = 190, updated_at = now()
     WHERE singer_id = 524;
    DELETE FROM hm_singers WHERE id = 524;
  END IF;
END $$;
