-- Lord's anaphora, pages the earlier text copy could not read (owner's
-- request, 2026-12-20). Pages 136-137 hold a hymn to St Mary in Amharic, read
-- straight from the PDF's font; pages 100 and 109 are only icons with no
-- text, so their "[Missing: ...]" placeholders are removed. The Lord's Prayer
-- hymn on page 135 keeps its printed line breaks. Each step checks the row
-- still holds what this migration expects, so a second run changes nothing.
DO $do$
BEGIN
  UPDATE lt_liturgical_texts
     SET kind = 'melody', role_id = 4,
         text_geez = '', text_english_transliteration = '', text_english_translation = '',
         text_amharic = $h$እመቤቴ ማርያም ሆይ (2X)
በመልአኩ ገብርኤል ሰላምታ እንደነገረሽ
ሰላም እንላለን እኛም ልጆችሽ (2X)

በሐሳብሽ ድንግል ነሽ (2X)
በሥጋም ድንግል ነሽ

የልዑል እናቱ ደግሞም የአሸናፊ
ማኅበራችንን በእውነት ደግፊ (2X)

ከሴቶች ሁሉ ተለይተሽ (2X)
የተባረክሽ ነሽ

ብሩክ ከሚባለው የማኅፀንሽ ፍሬ
ጸጋን እንዲያድለን ለምኝልን ዛሬ (2X)

ጸጋና ክብርን የተሞላሽ ሆይ (2X)
ደስ ይበልሽ

ያወርድ የነበረው ለእሥራኤል መና
ቸሩ ፈጣሪያችን ከአንቺ ጋር ነውና (2X)

ለምኝ ኢየሱስን ይቅር እንዲለን (2X)
በደላችንን

የኃጢአት ባርነት ከእኛ እንዲጠፋ
ተማጽነንብሻል እንድትሆኝን ተስፋ (2X)
አሜን ....$h$,
         remark = 'Hymn in Amharic; the source gives no English.',
         updated_at = CURRENT_TIMESTAMP
   WHERE id = 379 AND text_english_translation LIKE '[Missing:%';

  UPDATE lt_liturgical_texts
     SET text_amharic = $h$አባታችን ሆይ የምትኖር በሰማይ (2X)
መንግሥትህ ትምጣልን ክብርህን እንድናይ (2X)
ፈቃድህ በሰማይ ሕይወት እንደሆነ (2X)
እንዲሁም በምድር ሰላምን ስጠነ (2X)
ስጠነ ለዛሬ የዕለት ምግባችንን (2X)
በደላችንንም ይቅር እንድትለን (2X)
ጌታ ሆይ አታግባን ከክፉ ፈተና (2X)
አንተ ካልረዳኸን ኃይል የለንምና (2X)
ኃይልና ምስጋና መንግሥትም ያንተው ናት (2X)
አሜን ለዘለዓለም ይሁንልን ሕይወት (2X)$h$, updated_at = CURRENT_TIMESTAMP
   WHERE id = 378 AND text_amharic = $h$አባታችን ሆይ የምትኖር በሰማይ (2X) መንግሥትህ ትምጣልን ክብርህን እንድናይ (2X) ፈቃድህ በሰማይ ሕይወት እንደሆነ (2X) እንዲሁም በምድር ሰላምን ስጠነ (2X) ስጠነ ለዛሬ የዕለት ምግባችንን (2X) በደላችንንም ይቅር እንድትለን (2X) ጌታ ሆይ አታግባን ከክፉ ፈተና (2X) አንተ ካልረዳኸን ኃይል የለንምና (2X) ኃይልና ምስጋና መንግሥትም ያንተው ናት (2X) አሜን ለዘለዓለም ይሁንልን ሕይወት (2X)$h$;

  -- Placements go with their texts (ON DELETE CASCADE).
  DELETE FROM lt_liturgical_texts
   WHERE id IN (358, 367) AND text_english_translation LIKE '[Missing:%'
     AND text_geez = '' AND text_amharic = '';
END $do$;
