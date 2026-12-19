-- Join readings that were stored one entry per source page back into one
-- entry per prayer (owner's request, 2026-12-19). Each group's first text
-- keeps its place and receives the joined text in every language; the other
-- pages are removed with their placements. Every group is skipped unless all
-- of its texts still exist as readings and none is placed outside the
-- expected sections, so a second run, or a text edited in the meantime into
-- something else, is left alone.

CREATE OR REPLACE FUNCTION pg_temp.lt_join(ids int[], allowed int[]) RETURNS void AS $$
DECLARE
  i int;
  rec record;
  geez text := ''; amh text := ''; tr text := ''; en text := '';
BEGIN
  IF (SELECT count(*) FROM lt_liturgical_texts WHERE id = ANY(ids) AND kind = 'reading') <> array_length(ids, 1) THEN
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM lt_text_placements WHERE text_id = ANY(ids) AND NOT (section_id = ANY(allowed))) THEN
    RETURN;
  END IF;
  FOREACH i IN ARRAY ids LOOP
    SELECT * INTO rec FROM lt_liturgical_texts WHERE id = i;
    geez := pg_temp.lt_cat(geez, rec.text_geez);
    amh  := pg_temp.lt_cat(amh,  rec.text_amharic);
    tr   := pg_temp.lt_cat(tr,   rec.text_english_transliteration);
    en   := pg_temp.lt_cat(en,   rec.text_english_translation);
  END LOOP;
  UPDATE lt_liturgical_texts
     SET text_geez = geez, text_amharic = amh,
         text_english_transliteration = tr, text_english_translation = en,
         updated_at = CURRENT_TIMESTAMP
   WHERE id = ids[1];
  -- Placements go with their texts (ON DELETE CASCADE).
  DELETE FROM lt_liturgical_texts WHERE id = ANY(ids[2:]);
END;
$$ LANGUAGE plpgsql;

-- A page that ends a sentence starts a new paragraph; a page that stops
-- mid-sentence runs straight on into the next.
CREATE OR REPLACE FUNCTION pg_temp.lt_cat(acc text, part text) RETURNS text AS $$
DECLARE
  p text := btrim(coalesce(part, ''));
  a text := btrim(acc);
BEGIN
  IF p = '' THEN RETURN a; END IF;
  IF a = '' THEN RETURN p; END IF;
  IF a ~ '[.!?።"”]$' THEN
    RETURN a || E'\n\n' || p;
  END IF;
  RETURN a || ' ' || p;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  -- Part 2
  PERFORM pg_temp.lt_join(ARRAY[238,239], ARRAY[2]);
  PERFORM pg_temp.lt_join(ARRAY[240,241,242,243], ARRAY[2]);
  PERFORM pg_temp.lt_join(ARRAY[254,255,256,257,258,259,260,261,262,263,264,265,266,
                                267,268,269,270,271,272,273,274,275,276,277,278,279], ARRAY[2]);
  -- Part 7: the Creed
  PERFORM pg_temp.lt_join(ARRAY[282,283,284,285,286], ARRAY[7]);
  -- Anaphora of the Lord
  PERFORM pg_temp.lt_join(ARRAY[307,308,309,310,311], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[314,315,316], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[321,322,323], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[325,326], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[329,330,331], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[332,333,334,335,336,337,338,339,340,341,342,343], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[344,345], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[347,348,349], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[350,351,352], ARRAY[9]);
  PERFORM pg_temp.lt_join(ARRAY[353,354,355,356], ARRAY[9]);
  -- Prayer of Penitence: also stands in the common list (section 22).
  PERFORM pg_temp.lt_join(ARRAY[359,360,361,362,363,364,365,366], ARRAY[9,22]);
  PERFORM pg_temp.lt_join(ARRAY[382,383,384,385], ARRAY[9]);
  UPDATE lt_liturgical_texts SET remark = 'The source gives no English for this prayer.'
   WHERE id = 382 AND remark = 'The source gives no English for this page.';

  -- Three missing pages in a row become one placeholder.
  IF (SELECT count(*) FROM lt_liturgical_texts WHERE id IN (379,380,381) AND kind = 'reading'
        AND text_english_translation LIKE '[Missing:%') = 3 THEN
    UPDATE lt_liturgical_texts
       SET text_english_translation = '[Missing: pages 136 to 138 of the source file are pictures. Please fill in.]',
           remark = 'Gap: source pages 136 to 138 had no text',
           updated_at = CURRENT_TIMESTAMP
     WHERE id = 379;
    DELETE FROM lt_liturgical_texts WHERE id IN (380,381);
  END IF;

  -- Absolution of the Son: the source prints the prayer twice over pages
  -- 245-253, once short and once in full. Keep one clean copy: the prayer,
  -- its doxology, then the full absolution.
  IF (SELECT count(*) FROM lt_liturgical_texts WHERE id BETWEEN 244 AND 253 AND kind = 'reading') = 10
     AND NOT EXISTS (SELECT 1 FROM lt_text_placements WHERE text_id BETWEEN 244 AND 253 AND section_id <> 2) THEN
    UPDATE lt_liturgical_texts t
       SET text_english_translation =
             (SELECT text_english_translation FROM lt_liturgical_texts WHERE id = 244) || ' ' ||
             (SELECT text_english_translation FROM lt_liturgical_texts WHERE id = 245) || ' ' ||
             (SELECT text_english_translation FROM lt_liturgical_texts WHERE id = 246) || ' ' ||
             'O Good, for Thou art our Lord and our God and our Savior Jesus Christ, to Thee we send glory and honor with Thy good heavenly Father, and Holy Spirit, the life giver, who is co-equal with Thee, both now and ever and world without end. Amen.' ||
             E'\n\n' ||
             (SELECT text_english_translation FROM lt_liturgical_texts WHERE id = 251) || ' ' ||
             (SELECT text_english_translation FROM lt_liturgical_texts WHERE id = 252) || ' ' ||
             (SELECT text_english_translation FROM lt_liturgical_texts WHERE id = 253),
           updated_at = CURRENT_TIMESTAMP
     WHERE t.id = 244;
    DELETE FROM lt_liturgical_texts WHERE id BETWEEN 245 AND 253;
  END IF;
END $$;
